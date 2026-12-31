import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import {
  getLocalStore,
  saveLocalStore,
  isPostgresConfigured,
  hasPostgresStore,
  getPostgresStore,
  getPostgresCollection,
  savePostgresStore,
  savePostgresCollection,
} from './db.js';
import { getSeedData } from './seed.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const ALLOWED_ORIGINS = [
  'https://bothrabuildtech-mxx9-ten.vercel.app',
  'https://bothrabuildtech.com',
  'https://www.bothrabuildtech.com',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000',
  ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
  ...(process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean) : []),
];

// Middlewares
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();
  return (req, res, next) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const now = Date.now();
    const record = hits.get(ip);
    if (!record || now > record.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }
    record.count += 1;
    if (record.count > max) {
      return res.status(429).json({ success: false, message });
    }
    return next();
  };
}

const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many login attempts. Please try again in 15 minutes.',
});

const inquiryRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many inquiry submissions. Please try again later.',
});
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(['/api/v1/public', '/api/v1/admin'], (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  next();
});

const RESOLVED_JWT_SECRET = process.env.JWT_SECRET || process.env.SUPABASE_JWT_SECRET;
if ((process.env.NODE_ENV === 'production' || process.env.VERCEL) && !RESOLVED_JWT_SECRET) {
  throw new Error('FATAL: JWT_SECRET environment variable must be set in production.');
}
const JWT_SECRET = RESOLVED_JWT_SECRET || 'dev-local-jwt-secret-change-me';

// Legacy data-layer gateway. The project now runs on Supabase Postgres (or the
// local JSON fallback); the old MongoDB/Mongoose path has been removed, so this
// always returns null and every handler falls through to the Postgres/local code.
async function getCollection() {
  return null;
}

// Memory / Local Store Cache
let localData = null;

async function initData() {
  // Primary: Supabase Postgres Store. Falls back to the local JSON store below.
  if (isPostgresConfigured()) {
    try {
      const ready = await hasPostgresStore();
      if (ready) {
        // Lightweight cold start: public & admin endpoints read only their needed
        // collection via getPostgresCollection(key) instead of pulling the entire blob.
        localData = localData || {};
        return;
      }
      const pgData = await getPostgresStore();
      if (!pgData) {
        console.log('Initializing fresh Postgres data store...');
        localData = await getSeedData();
        await savePostgresStore(localData);
      } else {
        localData = pgData;
      }
    } catch (err) {
      console.error('Postgres initData error (skipping seed to preserve data):', err.message);
    }
    return;
  }

  localData = getLocalStore();
  if (!localData || !localData.users || localData.users.length === 0) {
    console.log('Initializing local data store...');
    localData = await getSeedData();
    saveLocalStore(localData);
  }
}

// Ensure database initialization
let initPromise = null;
app.use(async (req, res, next) => {
  if (!initPromise) {
    initPromise = initData().catch((err) => {
      console.error('Data init error:', err);
      initPromise = null;
    });
  }
  await initPromise;
  next();
});

// Fetch only the requested collection from Postgres (instead of the whole cms_store blob)
// so admin reads and writes never download unrelated multi-MB collections.
async function refreshLocalCollection(key) {
  if (isPostgresConfigured()) {
    const col = await getPostgresCollection(key);
    if (col !== null && col !== undefined) {
      if (!localData) localData = {};
      localData[key] = col;
    }
  }
  return getLocalItems(key) || [];
}

// Strip heavy inline base64 payloads from version snapshots so cms_store stays small & fast.
function stripHeavySnapshotData(val, depth = 0) {
  if (!val || depth > 8) return val;
  if (typeof val === 'string') {
    return val.startsWith('data:') && val.length > 2000 ? '[omitted-base64]' : val;
  }
  if (Array.isArray(val)) {
    return val.map((item) => stripHeavySnapshotData(item, depth + 1));
  }
  if (typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = stripHeavySnapshotData(v, depth + 1);
    }
    return out;
  }
  return val;
}

// Helper for local data operations
function getLocalItems(key) {
  if (!localData) localData = getLocalStore() || {};
  return localData[key] || [];
}

async function setLocalItems(key, items) {
  if (!localData) localData = getLocalStore() || {};
  localData[key] = items;
  if (isPostgresConfigured()) {
    const ok = await savePostgresCollection(key, items);
    if (!ok) {
      throw new Error(`Failed to persist '${key}' to Postgres database.`);
    }
  } else {
    saveLocalStore(localData);
  }
}

// Read a collection for PUBLIC proxy endpoints (image / brochure serving).
// Postgres-first so it works on a freshly deployed, cold serverless instance:
// lightweight cold-start init leaves the in-memory store empty, so reading only
// getLocalItems() there returns [] and every base64-backed image 404s until an
// admin request happens to warm the instance. Falls back to the in-memory/local
// store when Postgres isn't configured. getPostgresCollection caches per key for
// a few seconds, so a page full of image requests shares one DB read.
async function getPublicCollection(key) {
  if (isPostgresConfigured()) {
    const fromPg = await getPostgresCollection(key);
    if (fromPg != null) return fromPg;
  }
  return getLocalItems(key);
}

// System Health & Database Status Endpoint
app.get(['/api/health', '/health'], async (req, res) => {
  const pgConfigured = isPostgresConfigured();
  let dbConnected = false;
  let activeStore = 'local-json-ephemeral';
  let dbDetail = 'WARNING: Ephemeral local store (data resets on Vercel redeploy). Set POSTGRES_URL.';

  if (pgConfigured) {
    try {
      const data = await getPostgresStore();
      dbConnected = true;
      activeStore = 'postgres';
      dbDetail = data ? 'Supabase Postgres connected (cms_store row found)' : 'Supabase Postgres connected (empty cms_store)';
    } catch (err) {
      dbConnected = false;
      activeStore = 'postgres-error';
      dbDetail = `Postgres error: ${err.message}`;
    }
  }

  res.status(dbConnected || !process.env.VERCEL ? 200 : 503).json({
    success: dbConnected || !process.env.VERCEL,
    status: dbConnected ? 'healthy' : 'degraded',
    activeStore,
    database: dbDetail,
    mongoConfigured: false,
    postgresConfigured: pgConfigured,
    runtime: `Node.js ${process.version}`,
    framework: 'Express.js 5.x REST API',
    serverless: Boolean(process.env.VERCEL),
  });
});

// ==========================================
// AUTH MIDDLEWARE
// ==========================================
function authenticateAdmin(req, res, next) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    if (!isProd && process.env.ALLOW_DEV_AUTH_BYPASS === 'true') {
      req.user = { id: 'admin_local', role: 'super_admin', email: 'admin@bothrabuildtech.com' };
      return next();
    }
    return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
  }

  if (token.startsWith('offline-admin-session-token') || token === 'dev-token') {
    if (!isProd && process.env.ALLOW_DEV_AUTH_BYPASS === 'true') {
      req.user = { id: 'admin_local', role: 'super_admin', email: 'admin@bothrabuildtech.com' };
      return next();
    }
    return res.status(401).json({ success: false, message: 'Invalid or expired token. Please log in again.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token. Please log in again.' });
  }
}

// ==========================================
// 1. AUTHENTICATION ROUTES
// ==========================================
app.post(['/api/v1/auth/login', '/api/v1/admin/auth/login'], loginRateLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(422).json({ success: false, message: 'Email and password are required' });
    }

    let user = null;
    const UserMod = await getCollection('users');
    if (UserMod) {
      user = await UserMod.findOne({ email: email.toLowerCase().trim() });
    } else {
      const rawUsers = isPostgresConfigured()
        ? (await getPostgresCollection('users')) || getLocalItems('users')
        : getLocalItems('users');
      user = (Array.isArray(rawUsers) ? rawUsers : []).find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials provided.' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash || user.password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials provided.' });
    }

    const token = jwt.sign(
      {
        id: user._id || user.id,
        email: user.email,
        name: user.name,
        role: user.role || 'super_admin',
        permissions: user.permissions || ['*'],
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const safeUser = {
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'super_admin',
      permissions: user.permissions || ['*'],
    };

    return res.json({
      success: true,
      token,
      user: safeUser,
      database: isPostgresConfigured() ? 'Supabase Postgres' : 'Local Fallback Store',
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.get(['/api/v1/auth/me', '/api/v1/admin/auth/me'], authenticateAdmin, (req, res) => {
  res.json({
    success: true,
    user: req.user,
    database: isPostgresConfigured() ? 'Supabase Postgres' : 'Local Fallback Store',
  });
});

app.post(['/api/v1/auth/logout', '/api/v1/admin/auth/logout'], (req, res) => {
  res.json({ success: true, message: 'Successfully logged out' });
});

app.put('/api/v1/admin/profile', authenticateAdmin, async (req, res) => {
  try {
    const { name, email, phone, designation, currentPassword, newPassword } = req.body || {};
    const UserMod = await getCollection('users');

    if (UserMod) {
      const user = await UserMod.findById(req.user.id);
      if (!user) return res.status(404).json({ success: false, message: 'Admin user not found' });

      if (newPassword) {
        if (!currentPassword) {
          return res.status(400).json({ success: false, message: 'Current password is required to set a new password.' });
        }
        const valid = await bcrypt.compare(currentPassword, user.passwordHash || user.password);
        if (!valid) {
          return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
        }
        user.passwordHash = await bcrypt.hash(newPassword, 10);
      }

      if (name) user.name = String(name).trim();
      if (email) user.email = String(email).toLowerCase().trim();
      if (phone !== undefined) user.phone = String(phone).trim();
      if (designation) user.role_name = String(designation).trim();
      await user.save();

      return res.json({
        success: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          role_name: user.role_name,
        },
      });
    }

    const users = getLocalItems('users');
    const idx = users.findIndex((u) => String(u.id || u._id) === String(req.user.id) || u.email === req.user.email);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Admin user not found' });

    const user = users[idx];
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, message: 'Current password is required to set a new password.' });
      }
      const valid = await bcrypt.compare(currentPassword, user.passwordHash || user.password);
      if (!valid) {
        return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      }
      user.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    if (name) user.name = String(name).trim();
    if (email) user.email = String(email).toLowerCase().trim();
    if (phone !== undefined) user.phone = String(phone).trim();
    if (designation) user.role_name = String(designation).trim();
    users[idx] = user;
    await setLocalItems('users', users);

    return res.json({
      success: true,
      user: {
        id: user.id || user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        role_name: user.role_name,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// 2. PUBLIC API (Website Endpoints)
// ==========================================

// Projects
const isProjectPublished = (p) => {
  if (!p) return false;
  if (p.publicationStatus) return p.publicationStatus === 'published';
  return p.published === true;
};

const normalizeProjectRecord = (p) => {
  if (!p) return p;
  const obj = typeof p.toObject === 'function' ? p.toObject() : { ...p };
  const image = obj.image || obj.featured_image || obj.featuredImage || obj.coverImage || '';
  return { ...obj, image, featured_image: image, featuredImage: image, coverImage: image };
};

const isHeavyDataUri = (val) => typeof val === 'string' && val.startsWith('data:image/') && val.length > 4096;
const isHeavyDataUriAny = (val) => typeof val === 'string' && val.startsWith('data:') && val.length > 4096;

const stripHeavyBase64ForList = (p) => {
  const norm = normalizeProjectRecord(p);
  const key = encodeURIComponent(norm.id || norm._id || norm.slug || '');
  if (!key) return norm;
  const result = { ...norm };
  for (const [field, val] of Object.entries(result)) {
    if (isHeavyDataUri(val)) {
      result[field] = ['image', 'featured_image', 'featuredImage', 'coverImage'].includes(field)
        ? `/api/v1/public/projects/${key}/image`
        : `/api/v1/public/projects/${key}/image?field=${encodeURIComponent(field)}`;
    }
  }
  if (Array.isArray(result.gallery)) {
    result.gallery = result.gallery.map((g, idx) =>
      isHeavyDataUri(g) ? `/api/v1/public/projects/${key}/image?g=${idx}` : g
    );
  }
  if (Array.isArray(result.brochurePages)) {
    result.brochurePages = result.brochurePages.map((pg, idx) =>
      isHeavyDataUri(pg) ? `/api/v1/public/projects/${key}/image?b=${idx}` : pg
    );
  }
  if (isHeavyDataUriAny(result.brochureFile)) {
    result.brochureFile = `/api/v1/public/projects/${key}/brochure-file`;
  }
  return result;
};

// Keep raw project fields but serve heavy base64 brochure pages/document through a
// proxy so the detail JSON stays small; other fields are returned unchanged.
const proxyBrochureForDetail = (p) => {
  const norm = normalizeProjectRecord(p);
  if (!norm) return norm;
  const key = encodeURIComponent(norm.id || norm._id || norm.slug || '');
  if (!key) return norm;
  const result = { ...norm };
  if (Array.isArray(result.brochurePages)) {
    result.brochurePages = result.brochurePages.map((pg, idx) =>
      isHeavyDataUri(pg) ? `/api/v1/public/projects/${key}/image?b=${idx}` : pg
    );
  }
  if (isHeavyDataUriAny(result.brochureFile)) {
    result.brochureFile = `/api/v1/public/projects/${key}/brochure-file`;
  }
  return result;
};

// When the admin edits a project, image/brochure fields it did not change arrive
// as the lightweight proxy URLs that stripHeavyBase64ForList produced (because the
// admin now loads the lightweight list, not the full base64). Before persisting,
// swap any such proxy URL back to the heavy base64 already stored on the record so
// nothing is lost. Freshly uploaded files arrive as real data: URIs and pass through.
const PROJECT_PROXY_PREFIX = '/api/v1/public/projects/';
const isProjectProxyUrl = (v) => typeof v === 'string' && v.startsWith(PROJECT_PROXY_PREFIX);
const restoreProxiedProjectFields = (payload, existingDoc) => {
  if (!existingDoc) return payload;
  const ex = typeof existingDoc.toObject === 'function' ? existingDoc.toObject() : existingDoc;
  const out = { ...payload };
  // Scalar fields (image, aboutImage, infrastructureImage, brochureFile, ...).
  // Resolve each proxy URL to the field it stands for so cover-image aliases and
  // ?field= proxies all map back to the right stored value.
  for (const [k, v] of Object.entries(out)) {
    if (!isProjectProxyUrl(v)) continue;
    const path = v.split('?')[0];
    const fieldMatch = /[?&]field=([^&]+)/.exec(v);
    if (fieldMatch) {
      const f = decodeURIComponent(fieldMatch[1]);
      if (ex[f] !== undefined && ex[f] !== null) out[k] = ex[f];
    } else if (/\/brochure-file$/.test(path)) {
      if (ex.brochureFile !== undefined && ex.brochureFile !== null) out[k] = ex.brochureFile;
    } else if (/\/image$/.test(path)) {
      // Cover-image proxy (image / featured_image / featuredImage / coverImage).
      if (ex.image !== undefined && ex.image !== null) out[k] = ex.image;
    } else if (ex[k] !== undefined && ex[k] !== null) {
      out[k] = ex[k];
    }
  }
  // Gallery array: proxy URLs carry ?g=<index> back to the stored entry.
  if (Array.isArray(out.gallery) && Array.isArray(ex.gallery)) {
    out.gallery = out.gallery.map((g) => {
      if (isProjectProxyUrl(g)) {
        const m = /[?&]g=(\d+)/.exec(g);
        if (m && ex.gallery[Number(m[1])] != null) return ex.gallery[Number(m[1])];
      }
      return g;
    });
  }
  // Brochure page images: proxy URLs carry ?b=<index>.
  if (Array.isArray(out.brochurePages) && Array.isArray(ex.brochurePages)) {
    out.brochurePages = out.brochurePages.map((p) => {
      if (isProjectProxyUrl(p)) {
        const m = /[?&]b=(\d+)/.exec(p);
        if (m && ex.brochurePages[Number(m[1])] != null) return ex.brochurePages[Number(m[1])];
      }
      return p;
    });
  }
  return out;
};

// ---------------------------------------------------------------------------
// Generic lightweight-list support for media & assets (and any CMS record with
// heavy base64 nested at arbitrary depth, e.g. asset.data.*). The admin list is
// stripped: every heavy data: URI is replaced with a proxy URL that encodes the
// JSON path to the value, so the admin loads fast and thumbnails resolve on
// demand. On save, proxy URLs are swapped back to the stored base64 by reading
// the unchanged record at the encoded path — correct even after reordering,
// because the proxy travels with its value and always points at the original
// location in the stored record. Freshly uploaded data: URIs pass through.
// ---------------------------------------------------------------------------
const getByPath = (obj, segs) => segs.reduce((o, s) => (o == null ? undefined : o[s]), obj);

const buildCmsProxyUrl = (collection, id, segs) =>
  `/api/v1/public/cms/${collection}/${encodeURIComponent(String(id))}/raw?p=${encodeURIComponent(segs.join('.'))}`;

const deepStripBase64ToProxy = (value, collection, id, segs = []) => {
  if (typeof value === 'string') {
    return isHeavyDataUriAny(value) ? buildCmsProxyUrl(collection, id, segs) : value;
  }
  if (Array.isArray(value)) {
    return value.map((v, i) => deepStripBase64ToProxy(v, collection, id, [...segs, i]));
  }
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = deepStripBase64ToProxy(v, collection, id, [...segs, k]);
    return out;
  }
  return value;
};

const stripCmsRecordForList = (collection) => (record) => {
  if (!record) return record;
  const obj = typeof record.toObject === 'function' ? record.toObject() : record;
  const id = obj.id || obj._id;
  if (!id) return obj;
  return deepStripBase64ToProxy(obj, collection, id);
};

const deepRestoreProxyBase64 = (value, existing, prefix) => {
  if (typeof value === 'string') {
    if (value.startsWith(prefix)) {
      const q = value.indexOf('?p=');
      if (q !== -1) {
        const raw = decodeURIComponent(value.slice(q + 3).split('&')[0]);
        const segs = raw.split('.').map((s) => (/^\d+$/.test(s) ? Number(s) : s));
        const orig = getByPath(existing, segs);
        if (typeof orig === 'string') return orig;
      }
    }
    return value;
  }
  if (Array.isArray(value)) return value.map((v) => deepRestoreProxyBase64(v, existing, prefix));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = deepRestoreProxyBase64(v, existing, prefix);
    return out;
  }
  return value;
};

// Restore stripped proxy URLs in `payload` against the stored `existing` record.
const restoreCmsRecord = (payload, existingDoc, collection, id) => {
  if (!existingDoc || !id) return payload;
  const ex = typeof existingDoc.toObject === 'function' ? existingDoc.toObject() : existingDoc;
  const prefix = `/api/v1/public/cms/${collection}/${encodeURIComponent(String(id))}/raw`;
  return deepRestoreProxyBase64(payload, ex, prefix);
};

const CMS_RAW_COLLECTIONS = { media: 'media', assets: 'assets' };

// Serve a single heavy base64 value (image) referenced by a stripped proxy URL.
app.get('/api/v1/public/cms/:collection/:id/raw', async (req, res) => {
  try {
    const { collection, id } = req.params;
    const modelKey = CMS_RAW_COLLECTIONS[collection];
    if (!modelKey) return res.status(404).send('Not found');
    const p = typeof req.query.p === 'string' ? req.query.p : '';
    const segs = p ? p.split('.').map((s) => (/^\d+$/.test(s) ? Number(s) : s)) : [];
    let record = null;
    const Mod = await getCollection(modelKey);
    if (Mod) {
      const orQuery = [{ id }];
      if (/^[0-9a-fA-F]{24}$/.test(id)) orQuery.push({ _id: id });
      record = await Mod.findOne({ $or: orQuery }).lean();
    } else {
      let items = getLocalItems(modelKey) || [];
      record = items.find((r) => r.id === id || r._id === id);
      if (!record && isPostgresConfigured()) {
        const freshItems = await getPostgresCollection(modelKey);
        if (Array.isArray(freshItems)) {
          localData = localData || {};
          localData[modelKey] = freshItems;
          record = freshItems.find((r) => r.id === id || r._id === id);
        }
      }
    }
    if (!record) return res.status(404).send('Not found');
    const raw = getByPath(record, segs);
    if (typeof raw !== 'string' || !raw.startsWith('data:')) return res.status(404).send('Not found');
    const match = raw.match(/^data:([a-zA-Z0-9.+/-]+);base64,(.+)$/);
    if (!match) return res.status(400).send('Invalid data');
    const buf = Buffer.from(match[2], 'base64');
    res.set('Content-Type', match[1]);
    res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
    return res.send(buf);
  } catch (err) {
    return res.status(500).send(err.message);
  }
});

app.get(['/api/v1/public/projects/:id/image', '/api/v1/projects/:id/image'], async (req, res) => {
  try {
    const { id } = req.params;
    const galleryIdx = req.query.g !== undefined ? Number(req.query.g) : null;
    const brochureIdx = req.query.b !== undefined ? Number(req.query.b) : null;
    const fieldName = typeof req.query.field === 'string' ? req.query.field : null;
    let project = null;
    const ProjectMod = await getCollection('projects');
    if (ProjectMod) {
      const orQuery = [{ id }, { slug: id }];
      if (/^[0-9a-fA-F]{24}$/.test(id)) orQuery.push({ _id: id });
      project = await ProjectMod.findOne({ $or: orQuery });
    } else {
      const rawProjects = await getPublicCollection('projects');
      project = (Array.isArray(rawProjects) ? rawProjects : []).find((p) => p.id === id || p._id === id || p.slug === id);
    }
    if (!project) return res.status(404).send('Not found');
    const norm = normalizeProjectRecord(project);
    const raw =
      brochureIdx !== null && Number.isInteger(brochureIdx) && Array.isArray(norm.brochurePages)
        ? norm.brochurePages[brochureIdx]
        : galleryIdx !== null && Number.isInteger(galleryIdx) && Array.isArray(norm.gallery)
          ? norm.gallery[galleryIdx]
          : fieldName
            ? norm[fieldName]
            : norm.image;
    if (!raw || typeof raw !== 'string') return res.status(404).send('Image not found');
    if (raw.startsWith('data:image/')) {
      const match = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!match) return res.status(400).send('Invalid image data');
      const buf = Buffer.from(match[2], 'base64');
      res.set('Content-Type', match[1]);
      res.set('Cache-Control', 'public, max-age=3600');
      return res.send(buf);
    }
    return res.redirect(raw);
  } catch (err) {
    return res.status(500).send(err.message);
  }
});

// Serve a project's brochure document (PDF / PPT / DOC) from its stored base64
app.get(['/api/v1/public/projects/:id/brochure-file', '/api/v1/projects/:id/brochure-file'], async (req, res) => {
  try {
    const { id } = req.params;
    let project = null;
    const ProjectMod = await getCollection('projects');
    if (ProjectMod) {
      const orQuery = [{ id }, { slug: id }];
      if (/^[0-9a-fA-F]{24}$/.test(id)) orQuery.push({ _id: id });
      project = await ProjectMod.findOne({ $or: orQuery });
    } else {
      const rawProjects = await getPublicCollection('projects');
      project = (Array.isArray(rawProjects) ? rawProjects : []).find((p) => p.id === id || p._id === id || p.slug === id);
    }
    if (!project) return res.status(404).send('Not found');
    const norm = normalizeProjectRecord(project);
    const raw = norm.brochureFile;
    if (!raw || typeof raw !== 'string') return res.status(404).send('Brochure not found');
    if (raw.startsWith('data:')) {
      const match = raw.match(/^data:([a-zA-Z0-9.+/-]+);base64,(.+)$/);
      if (!match) return res.status(400).send('Invalid brochure data');
      const buf = Buffer.from(match[2], 'base64');
      const fname = (norm.brochureFileName || 'brochure').replace(/[^\w.-]+/g, '_');
      res.set('Content-Type', match[1]);
      res.set('Content-Disposition', `inline; filename="${fname}"`);
      res.set('Cache-Control', 'public, max-age=3600');
      return res.send(buf);
    }
    return res.redirect(raw);
  } catch (err) {
    return res.status(500).send(err.message);
  }
});

app.get(['/api/v1/public/projects', '/api/v1/projects'], async (req, res) => {
  try {
    const { category, status, search, featured } = req.query;
    const ProjectMod = await getCollection('projects');

    if (ProjectMod) {
      let query = {
        $or: [
          { publicationStatus: 'published' },
          { publicationStatus: { $exists: false }, published: true },
        ],
      };
      if (featured === 'true') query.featured = true;
      if (category && category !== 'All') query.category = category;
      if (status && status !== 'All') query.status = status;
      if (search) {
        query.$and = [
          {
            $or: [
              { name: { $regex: search, $options: 'i' } },
              { location: { $regex: search, $options: 'i' } },
              { tagline: { $regex: search, $options: 'i' } },
            ],
          },
        ];
      }
      const list = await ProjectMod.find(query).sort({ order: 1, createdAt: -1 });
      return res.json({ success: true, data: list.map(stripHeavyBase64ForList) });
    }

    const rawProjects = isPostgresConfigured()
      ? (await getPostgresCollection('projects')) || getLocalItems('projects')
      : getLocalItems('projects');
    let list = (Array.isArray(rawProjects) ? rawProjects : []).filter(isProjectPublished);
    if (featured === 'true') list = list.filter((p) => p.featured === true);
    if (category && category !== 'All') list = list.filter((p) => p.category === category);
    if (status && status !== 'All') list = list.filter((p) => (p.status || '').toLowerCase() === status.toLowerCase());
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((p) => (p.name || '').toLowerCase().includes(q) || (p.location || '').toLowerCase().includes(q));
    }
    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return res.json({ success: true, data: list.map(stripHeavyBase64ForList) });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.get(['/api/v1/public/projects/:slug', '/api/v1/projects/:slug'], async (req, res) => {
  try {
    const { slug } = req.params;
    const ProjectMod = await getCollection('projects');
    if (ProjectMod) {
      const project = await ProjectMod.findOne({
        slug,
        $or: [
          { publicationStatus: 'published' },
          { publicationStatus: { $exists: false }, published: true },
        ],
      });
      if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
      return res.json({ success: true, data: proxyBrochureForDetail(project) });
    }

    const pgProjects = isPostgresConfigured() ? await getPostgresCollection('projects') : null;
    const allProjects = Array.isArray(pgProjects) ? pgProjects : getLocalItems('projects');
    const project = allProjects.find((p) => (p.slug === slug || p.id === slug || p._id === slug) && isProjectPublished(p));
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    return res.json({ success: true, data: proxyBrochureForDetail(project) });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Founders & Leadership image proxy (keeps /api/v1/public/founders JSON tiny & cacheable)
app.get(['/api/v1/public/founders/:id/image', '/api/v1/founders/:id/image'], async (req, res) => {
  try {
    const id = req.params.id;
    let found = null;
    const AssetMod = await getCollection('assets');
    if (AssetMod) {
      const founderAssets = await AssetMod.find({ type: 'founder', isActive: { $ne: false } });
      found = founderAssets.find((f) => String(f.id || f._id) === String(id));
    } else {
      const rawAssets = isPostgresConfigured()
        ? (await getPostgresCollection('assets')) || getLocalItems('assets')
        : getLocalItems('assets');
      const localFounderAssets = (Array.isArray(rawAssets) ? rawAssets : [])
        .filter((a) => a.type === 'founder' && a.isActive !== false)
        .sort((a, b) => Number(a.order ?? 9999) - Number(b.order ?? 9999));
      found = localFounderAssets.find((f) => String(f.id || f._id) === String(id));
    }
    if (!found) return res.status(404).end();
    const raw = found.image || found.imageUrl || '';
    if (raw.startsWith('data:image/')) {
      const m = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/s);
      if (!m) return res.status(404).end();
      const buf = Buffer.from(m[2], 'base64');
      res.set('Content-Type', m[1]);
      res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
      return res.send(buf);
    }
    if (raw) return res.redirect(302, raw);
    return res.status(404).end();
  } catch (err) {
    return res.status(500).end();
  }
});

// Founders & Leadership
app.get(['/api/v1/public/founders', '/api/v1/founders'], async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    const mapFounder = (f) => {
      const id = f.id || f._id;
      const rawImg = f.image || f.imageUrl || '';
      const vTag = `${rawImg.length}-${rawImg.slice(-8).replace(/[^a-zA-Z0-9]/g, '')}`;
      const image_url = isHeavyDataUri(rawImg)
        ? `/api/v1/public/founders/${encodeURIComponent(String(id))}/image?v=${vTag}`
        : rawImg;
      return {
        id,
        name: f.title || f.name,
        designation: f.data?.designation || f.data?.role || f.subtitle || '',
        role: f.data?.role || f.data?.designation || f.subtitle || '',
        image_url,
        biography: f.description || f.data?.biography || '',
      };
    };

    // 1. Prefer live founder assets managed in Admin
    const AssetMod = await getCollection('assets');
    if (AssetMod) {
      const founderAssets = await AssetMod.find({ type: 'founder', isActive: { $ne: false } }).sort({ order: 1, createdAt: 1 });
      if (founderAssets.length > 0) {
        return res.json({
          success: true,
          data: founderAssets.map(mapFounder),
        });
      }
    } else {
      const rawAssets = isPostgresConfigured()
        ? (await getPostgresCollection('assets')) || getLocalItems('assets')
        : getLocalItems('assets');
      const localFounderAssets = (Array.isArray(rawAssets) ? rawAssets : [])
        .filter((a) => a.type === 'founder' && a.isActive !== false)
        .sort((a, b) => Number(a.order ?? 9999) - Number(b.order ?? 9999));
      if (localFounderAssets.length > 0) {
        return res.json({
          success: true,
          data: localFounderAssets.map(mapFounder),
        });
      }
    }

    const FoundersMod = await getCollection('pages');
    if (FoundersMod) {
      const foundersPage = await FoundersMod.findOne({ id: 'pg_founders' });
      if (foundersPage) {
        const gridSection = foundersPage.sections?.find((s) => s.id === 'sec_fnd_grid' || s.type === 'founders');
        if (gridSection?.data?.founders?.length) {
          return res.json({ success: true, data: gridSection.data.founders });
        }
      }
    }

    const pages = getLocalItems('pages');
    const foundersPage = pages.find((p) => p.id === 'pg_founders');
    if (foundersPage) {
      const gridSection = foundersPage.sections?.find((s) => s.id === 'sec_fnd_grid' || s.type === 'founders' || s.section_type === 'founders');
      const sectionData = gridSection?.data || gridSection?.section_data;
      if (sectionData?.founders?.length) {
        return res.json({ success: true, data: sectionData.founders });
      }
    }

    return res.json({ success: true, data: [] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Reviews / Testimonials image proxy (keeps /api/v1/public/testimonials tiny & cacheable)
function rewriteTestimonialImages(list) {
  if (!Array.isArray(list)) return list;
  return list.map((item) => {
    const obj = typeof item?.toObject === 'function' ? item.toObject() : { ...item };
    const id = encodeURIComponent(String(obj.id || obj._id || ''));
    for (const field of ['image', 'projectImage', 'avatar', 'photo']) {
      if (isHeavyDataUri(obj[field])) {
        obj[field] = `/api/v1/public/testimonials/${id}/image?field=${encodeURIComponent(field)}`;
      }
    }
    return obj;
  });
}

app.get(['/api/v1/public/testimonials/:id/image', '/api/v1/testimonials/:id/image'], async (req, res) => {
  try {
    const id = String(req.params.id || '');
    const field = String(req.query.field || 'image');
    const ReviewMod = await getCollection('reviews');
    const list = ReviewMod
      ? await ReviewMod.find({ approved: true })
      : ((await getPublicCollection('reviews')) || []).filter((r) => r.approved !== false);
    const found = list.find((r) => String(r.id || r._id) === id);
    if (!found) return res.status(404).end();
    const raw = found[field] || found.image || found.projectImage || '';
    if (typeof raw === 'string' && raw.startsWith('data:image/')) {
      const m = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/s);
      if (!m) return res.status(404).end();
      const buf = Buffer.from(m[2], 'base64');
      res.set('Content-Type', m[1]);
      res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
      return res.send(buf);
    }
    if (typeof raw === 'string' && raw && !raw.startsWith('/api/v1/public/')) return res.redirect(302, raw);
    return res.status(404).end();
  } catch (err) {
    return res.status(500).end();
  }
});

// Reviews / Testimonials
app.get(['/api/v1/public/testimonials', '/api/v1/testimonials'], async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    const ReviewMod = await getCollection('reviews');
    if (ReviewMod) {
      const list = await ReviewMod.find({ approved: true }).sort({ order: 1, createdAt: -1 });
      return res.json({ success: true, data: rewriteTestimonialImages(list) });
    }
    const rawReviews = isPostgresConfigured()
      ? (await getPostgresCollection('reviews')) || getLocalItems('reviews')
      : getLocalItems('reviews');
    const list = (Array.isArray(rawReviews) ? rawReviews : []).filter((r) => r.approved !== false);
    return res.json({ success: true, data: rewriteTestimonialImages(list) });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Rewrite heavy base64 images inside page sections into cached binary URLs
function rewritePageImages(page) {
  if (!page || typeof page !== 'object') return page;
  const pageObj = typeof page.toObject === 'function' ? page.toObject() : { ...page };
  const pagePath = pageObj.path || '/';
  if (!Array.isArray(pageObj.sections)) return pageObj;
  const rewriteObj = (obj, secIdx) => {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj;
    const out = {};
    for (const [key, val] of Object.entries(obj)) {
      if (isHeavyDataUri(val)) {
        out[key] = `/api/v1/public/pages/image?path=${encodeURIComponent(pagePath)}&s=${secIdx}&field=${encodeURIComponent(key)}`;
      } else {
        out[key] = val;
      }
    }
    return out;
  };
  pageObj.sections = pageObj.sections.map((sec, idx) => {
    if (!sec || typeof sec !== 'object') return sec;
    const next = { ...sec };
    if (next.data) next.data = rewriteObj(next.data, idx);
    if (next.section_data) next.section_data = rewriteObj(next.section_data, idx);
    return next;
  });
  return pageObj;
}

app.get('/api/v1/public/pages/image', async (req, res) => {
  try {
    const reqPath = String(req.query.path || '/');
    const secIdx = Number(req.query.s);
    const field = String(req.query.field || '');
    if (!Number.isInteger(secIdx) || secIdx < 0 || !field) return res.status(400).end();
    const PageMod = await getCollection('pages');
    const page = PageMod
      ? await PageMod.findOne({ path: reqPath, status: 'published' })
      : ((await getPublicCollection('pages')) || []).find((p) => p.path === reqPath && p.status === 'published');
    const sec = page?.sections?.[secIdx];
    const raw = sec?.section_data?.[field] || sec?.data?.[field];
    if (typeof raw === 'string' && raw.startsWith('data:image/')) {
      const m = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/s);
      if (!m) return res.status(404).end();
      const buf = Buffer.from(m[2], 'base64');
      res.set('Content-Type', m[1]);
      res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
      return res.send(buf);
    }
    if (typeof raw === 'string' && raw && !raw.startsWith('/api/v1/public/')) return res.redirect(302, raw);
    return res.status(404).end();
  } catch (err) {
    return res.status(500).end();
  }
});

// Dynamic Pages & Custom Sections Resolution
app.get('/api/v1/public/pages/resolve', async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    const reqPath = req.query.path || '/';
    const PageMod = await getCollection('pages');
    if (PageMod) {
      const page = await PageMod.findOne({ path: reqPath, status: 'published' });
      if (page) return res.json({ success: true, data: rewritePageImages(page) });
    } else {
      const pages = isPostgresConfigured()
        ? (await getPostgresCollection('pages')) || getLocalItems('pages')
        : getLocalItems('pages');
      const page = (Array.isArray(pages) ? pages : []).find((p) => p.path === reqPath && p.status === 'published');
      if (page) return res.json({ success: true, data: rewritePageImages(page) });
    }
    return res.status(404).json({ success: false, message: 'Dynamic CMS page not found for path ' + reqPath });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/v1/public/pages/:slug', async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    const { slug } = req.params;
    const PageMod = await getCollection('pages');
    if (PageMod) {
      const page = await PageMod.findOne({ slug });
      if (page && page.status && page.status !== 'published') return res.status(404).json({ success: false, message: 'Page not found' });
      if (page) return res.json({ success: true, data: rewritePageImages(page) });
    } else {
      const pages = isPostgresConfigured()
        ? (await getPostgresCollection('pages')) || getLocalItems('pages')
        : getLocalItems('pages');
      const page = (Array.isArray(pages) ? pages : []).find((p) => p.slug === slug || (slug === 'home' && (p.path === '/' || p.id === 'page_1' || p.id === 'pg_home')));
      if (page && page.status && page.status !== 'published') return res.status(404).json({ success: false, message: 'Page not found' });
      if (page) return res.json({ success: true, data: rewritePageImages(page) });
    }
    return res.status(404).json({ success: false, message: 'Page not found' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Inquiries Submission
app.post(['/api/v1/public/inquiries', '/api/v1/inquiries'], inquiryRateLimiter, async (req, res) => {
  try {
    const { name, email, phone, company, message, category, project, budget, location, subject, source, honeypot } = req.body;
    if (honeypot) return res.json({ success: true, message: 'Thank you for reaching out.' }); // Spam trap

    if (!name || !email || !message) {
      return res.status(422).json({ success: false, message: 'Name, email, and message are required.' });
    }

    const item = {
      id: 'inq_' + Date.now(),
      name,
      email,
      phone: phone || '',
      company: company || '',
      subject: subject || `${project || category || 'Inquiry'} from ${name}`,
      message,
      category: category || project || 'General Inquiry',
      project: project || category || 'General Inquiry',
      budget: budget || 'To be discussed',
      location: location || 'Rajasthan / NCR',
      source: source || 'Contact Us Page (/contact)',
      status: 'new',
      createdAt: new Date(),
      notes: [
        {
          id: 'note_' + Date.now(),
          author: 'System',
          text: 'Submitted directly from website contact desk.',
          createdAt: new Date(),
        },
      ],
    };

    const InquiryMod = await getCollection('inquiries');
    if (InquiryMod) {
      await InquiryMod.create(item);
    } else {
      const inquiries = getLocalItems('inquiries') || [];
      inquiries.unshift(item);
      await setLocalItems('inquiries', inquiries);
    }

    return res.status(201).json({
      success: true,
      message: 'Inquiry received successfully. Our engineering desk will connect with you shortly.',
      id: item.id,
      data: item,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// 3. ADMIN MANAGEMENT ROUTES (CRUD)
// ==========================================

// Dashboard Stats
app.get('/api/v1/admin/dashboard', authenticateAdmin, async (req, res) => {
  try {
    const ProjectMod = await getCollection('projects');
    const ReviewMod = await getCollection('reviews');
    const BlogMod = await getCollection('blogs');
    const InquiryMod = await getCollection('inquiries');
    const PageMod = await getCollection('pages');

    let stats = {};
    if (ProjectMod) {
      stats = {
        projectsCount: await ProjectMod.countDocuments(),
        reviewsCount: await ReviewMod.countDocuments(),
        blogsCount: await BlogMod.countDocuments(),
        inquiriesCount: await InquiryMod.countDocuments(),
        pagesCount: await PageMod.countDocuments(),
        recentInquiries: await InquiryMod.find().sort({ createdAt: -1 }).limit(5),
      };
    } else {
      const [projects, reviews, blogs, inquiries, pages] = await Promise.all([
        refreshLocalCollection('projects'),
        refreshLocalCollection('reviews'),
        refreshLocalCollection('blogs'),
        refreshLocalCollection('inquiries'),
        refreshLocalCollection('pages'),
      ]);
      stats = {
        projectsCount: projects.length,
        reviewsCount: reviews.length,
        blogsCount: blogs.length,
        inquiriesCount: inquiries.length,
        pagesCount: pages.length,
        recentInquiries: inquiries.slice(0, 5),
      };
    }

    return res.json({
      success: true,
      data: stats,
      database: isPostgresConfigured() ? 'Supabase Postgres' : 'Local Data Store',
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Projects Admin CRUD
app.get('/api/v1/admin/projects', authenticateAdmin, async (req, res) => {
  // Return lightweight records: heavy base64 images/brochures are replaced with
  // proxy URLs so the admin list loads fast. On save, restoreProxiedProjectFields
  // swaps those proxy URLs back to the stored base64 so nothing is wiped.
  const ProjectMod = await getCollection('projects');
  if (ProjectMod) {
    const list = await ProjectMod.find().sort({ order: 1, createdAt: -1 });
    return res.json({ success: true, data: list.map(stripHeavyBase64ForList) });
  }
  if (isPostgresConfigured()) {
    // Pull only the projects collection from Postgres, not the entire CMS store.
    const projects = await getPostgresCollection('projects');
    if (Array.isArray(projects)) {
      return res.json({ success: true, data: projects.map(stripHeavyBase64ForList) });
    }
  }
  return res.json({ success: true, data: getLocalItems('projects').map(stripHeavyBase64ForList) });
});

// Full single project (with base64) for the admin editor.
app.get('/api/v1/admin/projects/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const ProjectMod = await getCollection('projects');
    if (ProjectMod) {
      let project = null;
      try { project = await ProjectMod.findById(id); } catch { project = null; }
      if (!project) project = await ProjectMod.findOne({ $or: [{ id }, { slug: id }] });
      if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
      return res.json({ success: true, data: normalizeProjectRecord(project) });
    }
    const list = getLocalItems('projects');
    const found = list.find((p) => p.id === id || p._id === id || p.slug === id);
    if (!found) return res.status(404).json({ success: false, message: 'Project not found' });
    return res.json({ success: true, data: normalizeProjectRecord(found) });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

const resolveGoogleMapUrl = async (rawUrl) => {
  const url = String(rawUrl || '').trim();
  if (!url) return '';
  if (url.includes('/maps/embed')) return url;
  const directCoords = url.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (directCoords) {
    return `https://maps.google.com/maps?q=${directCoords[1]},${directCoords[2]}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }
  if (url.includes('maps.app.goo.gl') || url.includes('goo.gl/maps')) {
    try {
      const resp = await fetch(url, { method: 'GET', redirect: 'follow' });
      const finalUrl = resp.url || '';
      const coords = finalUrl.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
      if (coords) {
        return `https://maps.google.com/maps?q=${coords[1]},${coords[2]}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
    } catch {}
  }
  return url;
};

app.post('/api/v1/admin/projects', authenticateAdmin, async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.googleMapUrl) {
      body.googleMapUrl = await resolveGoogleMapUrl(body.googleMapUrl);
    }
    if (!body.name || !body.image) {
      return res.status(422).json({ success: false, message: 'Project name and image are required.' });
    }
    const slug = body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const publicationStatus = body.publicationStatus || (body.published === true ? 'published' : 'draft');
    const published = publicationStatus === 'published';
    const newProject = { ...body, slug, publicationStatus, published, id: 'prj_' + Date.now(), createdAt: new Date() };

    const ProjectMod = await getCollection('projects');
    if (ProjectMod) {
      const created = await ProjectMod.create(newProject);
      return res.status(201).json({ success: true, data: created, message: 'Project created successfully' });
    }

    const list = getLocalItems('projects');
    list.push(newProject);
    await setLocalItems('projects', list);
    return res.status(201).json({ success: true, data: newProject, message: 'Project created successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/v1/admin/projects/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    const ProjectMod = await getCollection('projects');

    const updatePayload = { ...body };
    if (body.googleMapUrl) {
      updatePayload.googleMapUrl = await resolveGoogleMapUrl(body.googleMapUrl);
    }
    if (body.publicationStatus !== undefined) {
      updatePayload.published = body.publicationStatus === 'published';
    } else if (body.published !== undefined) {
      updatePayload.publicationStatus = body.published ? 'published' : 'draft';
    }

    if (ProjectMod) {
      let existing = null;
      try { existing = await ProjectMod.findById(id); } catch { existing = null; }
      if (!existing) existing = await ProjectMod.findOne({ $or: [{ id }, { slug: id }] });
      const preserved = restoreProxiedProjectFields(updatePayload, existing);
      const updated = await ProjectMod.findByIdAndUpdate(id, preserved, { new: true });
      if (!updated) return res.status(404).json({ success: false, message: 'Project not found' });
      return res.json({ success: true, data: stripHeavyBase64ForList(updated), message: 'Project updated successfully' });
    }

    const rawList = isPostgresConfigured()
      ? (await getPostgresCollection('projects')) || getLocalItems('projects')
      : getLocalItems('projects');
    const list = Array.isArray(rawList) ? [...rawList] : [];
    const index = list.findIndex((p) => p.id === id || p._id === id || p.slug === id);
    if (index === -1) {
      const created = { ...updatePayload, id, createdAt: updatePayload.createdAt || new Date(), updatedAt: new Date() };
      list.push(created);
      await setLocalItems('projects', list);
      return res.json({ success: true, data: stripHeavyBase64ForList(created), message: 'Project saved successfully' });
    }
    const preserved = restoreProxiedProjectFields(updatePayload, list[index]);
    list[index] = { ...list[index], ...preserved, updatedAt: new Date() };
    await setLocalItems('projects', list);
    return res.json({ success: true, data: stripHeavyBase64ForList(list[index]), message: 'Project updated successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/v1/admin/projects/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const ProjectMod = await getCollection('projects');
    if (ProjectMod) {
      await ProjectMod.findByIdAndDelete(id);
      return res.json({ success: true, message: 'Project deleted' });
    }

    let list = getLocalItems('projects');
    list = list.filter((p) => p.id !== id && p._id !== id);
    await setLocalItems('projects', list);
    return res.json({ success: true, message: 'Project deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Reviews / Testimonials Admin CRUD
app.get('/api/v1/admin/testimonials', authenticateAdmin, async (req, res) => {
  const ReviewMod = await getCollection('reviews');
  if (ReviewMod) {
    const list = await ReviewMod.find().sort({ order: 1, createdAt: -1 });
    return res.json({ success: true, data: list });
  }
  return res.json({ success: true, data: getLocalItems('reviews') });
});

app.post('/api/v1/admin/testimonials', authenticateAdmin, async (req, res) => {
  try {
    const body = req.body;
    if (!body.author || !body.content) {
      return res.status(422).json({ success: false, message: 'Author and review content are required.' });
    }
    const newRev = { ...body, id: 'rev_' + Date.now(), createdAt: new Date() };
    const ReviewMod = await getCollection('reviews');
    if (ReviewMod) {
      const created = await ReviewMod.create(newRev);
      return res.status(201).json({ success: true, data: created, message: 'Review added successfully' });
    }

    const rawList = isPostgresConfigured()
      ? (await getPostgresCollection('reviews')) || getLocalItems('reviews')
      : getLocalItems('reviews');
    const list = Array.isArray(rawList) ? [...rawList] : [];
    list.push(newRev);
    await setLocalItems('reviews', list);
    return res.status(201).json({ success: true, data: newRev, message: 'Review added successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/v1/admin/testimonials/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    const ReviewMod = await getCollection('reviews');
    if (ReviewMod) {
      const updated = await ReviewMod.findByIdAndUpdate(id, body, { new: true });
      return res.json({ success: true, data: updated, message: 'Review updated' });
    }

    const rawList = isPostgresConfigured()
      ? (await getPostgresCollection('reviews')) || getLocalItems('reviews')
      : getLocalItems('reviews');
    const list = Array.isArray(rawList) ? [...rawList] : [];
    const index = list.findIndex((r) => r.id === id || r._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Review not found' });
    list[index] = { ...list[index], ...body, updatedAt: new Date() };
    await setLocalItems('reviews', list);
    return res.json({ success: true, data: list[index], message: 'Review updated' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/v1/admin/testimonials/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const ReviewMod = await getCollection('reviews');
    if (ReviewMod) {
      await ReviewMod.findByIdAndDelete(id);
      return res.json({ success: true, message: 'Review deleted' });
    }

    const rawList = isPostgresConfigured()
      ? (await getPostgresCollection('reviews')) || getLocalItems('reviews')
      : getLocalItems('reviews');
    let list = (Array.isArray(rawList) ? rawList : []).filter((r) => r.id !== id && r._id !== id);
    await setLocalItems('reviews', list);
    return res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Media Library Admin CRUD
app.get('/api/v1/admin/media', authenticateAdmin, async (req, res) => {
  try {
    const seed = await getSeedData();
    const defaultList = (seed && Array.isArray(seed.media) && seed.media.length > 0)
      ? seed.media
      : getLocalItems('media');

    const MediaMod = await getCollection('media');
    let dbItems = [];
    if (MediaMod) {
      dbItems = await MediaMod.find().sort({ createdAt: -1 }).lean();
    } else {
      dbItems = await refreshLocalCollection('media');
    }

    // Deduplicate and union-merge:
    // Any items from MongoDB / local storage come first (including new uploads / custom items)
    // Then fill in any missing default seed media items
    const seenUrls = new Set();
    const seenIds = new Set();
    const merged = [];

    for (const item of dbItems) {
      if (item.id && String(item.id).startsWith('med_') && (item.url === '/city-office-skyline.jpg' || item.title === 'Uploaded Asset' || item.category === 'Uploaded')) {
        continue;
      }
      const urlKey = (item.url || item.file_url || '').toLowerCase().trim();
      const idKey = item.id || item._id ? String(item.id || item._id) : null;
      if (urlKey && !urlKey.startsWith('data:')) seenUrls.add(urlKey);
      if (idKey) seenIds.add(idKey);
      merged.push(item);
    }

    for (const def of defaultList) {
      const urlKey = (def.url || def.file_url || '').toLowerCase().trim();
      const idKey = def.id ? String(def.id) : null;
      if ((!urlKey || !seenUrls.has(urlKey)) && (!idKey || !seenIds.has(idKey))) {
        merged.push(def);
      }
    }

    return res.json({ success: true, data: merged.map(stripCmsRecordForList('media')) });
  } catch (err) {
    console.error('Error in GET /api/v1/admin/media:', err);
    return res.json({ success: true, data: getLocalItems('media') });
  }
});

app.post('/api/v1/admin/media', authenticateAdmin, async (req, res) => {
  try {
    const { title, url, category, alt, dimensions, size, usedIn } = req.body;
    if (!url) return res.status(422).json({ success: false, message: 'Image URL is required' });

    const newMedia = {
      id: 'med_' + Date.now(),
      title: title || 'Image Asset',
      url,
      category: category || 'Commercial',
      alt: alt || title || 'Asset',
      dimensions: dimensions || '',
      size: size || 0,
      usedIn: usedIn || 'Unassigned',
      createdAt: new Date(),
    };

    const MediaMod = await getCollection('media');
    if (MediaMod) {
      const created = await MediaMod.create(newMedia);
      return res.status(201).json({ success: true, data: created, message: 'Image added to media library' });
    }

    const list = getLocalItems('media');
    list.unshift(newMedia);
    await setLocalItems('media', list);
    return res.status(201).json({ success: true, data: newMedia, message: 'Image added to media library' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/v1/admin/media/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const MediaMod = await getCollection('media');
    if (MediaMod) {
      const query = /^[0-9a-fA-F]{24}$/.test(id) ? { $or: [{ _id: id }, { id }] } : { id };
      const existing = await MediaMod.findOne(query).lean();
      const restored = restoreCmsRecord(body, existing, 'media', existing?.id || existing?._id || id);
      const updated = await MediaMod.findOneAndUpdate(
        query,
        { $set: restored },
        { new: true }
      );
      if (!updated) return res.status(404).json({ success: false, message: 'Media asset not found' });
      return res.json({ success: true, data: stripCmsRecordForList('media')(updated), message: 'Media asset updated' });
    }
    const mediaList = await refreshLocalCollection('media');
    const existingLocal = mediaList.find((m) => m.id === id || m._id === id);
    const restoredLocal = restoreCmsRecord(body, existingLocal, 'media', existingLocal?.id || existingLocal?._id || id);
    const list = mediaList.map((m) => (m.id === id || m._id === id ? { ...m, ...restoredLocal } : m));
    await setLocalItems('media', list);
    const updatedItem = list.find((m) => m.id === id || m._id === id) || body;
    return res.json({ success: true, data: updatedItem, message: 'Media asset updated' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/v1/admin/media/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const MediaMod = await getCollection('media');
    let deletedUrl = '';
    if (MediaMod) {
      const query = /^[0-9a-fA-F]{24}$/.test(id) ? { $or: [{ _id: id }, { id }] } : { id };
      const deleted = await MediaMod.findOneAndDelete(query);
      deletedUrl = deleted?.url || deleted?.file_url || '';
    } else {
      const existingList = await refreshLocalCollection('media');
      const target = existingList.find((m) => m.id === id || m._id === id);
      deletedUrl = target?.url || target?.file_url || '';
      const list = existingList.filter((m) => m.id !== id && m._id !== id);
      await setLocalItems('media', list);
    }

    // Best-effort cleanup of local public file when running locally (non-serverless)
    if (!process.env.VERCEL && deletedUrl && deletedUrl.startsWith('/') && !deletedUrl.startsWith('//')) {
      try {
        const rel = deletedUrl.replace(/^\/+/, '');
        const webFile = path.resolve(process.cwd(), 'apps/web/public', rel);
        if (fs.existsSync(webFile)) fs.unlinkSync(webFile);
      } catch {}
    }

    return res.json({ success: true, message: 'Media asset deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Dynamic CMS Pages & Custom Section Builder CRUD
app.get('/api/v1/admin/pages', authenticateAdmin, async (req, res) => {
  const PageMod = await getCollection('pages');
  if (PageMod) {
    const list = await PageMod.find().sort({ createdAt: -1 });
    return res.json({ success: true, data: list });
  }
  return res.json({ success: true, data: await refreshLocalCollection('pages') });
});

app.get('/api/v1/admin/pages/:id', authenticateAdmin, async (req, res) => {
  const { id } = req.params;
  const PageMod = await getCollection('pages');
  if (PageMod) {
    const page = await PageMod.findById(id);
    if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
    return res.json({ success: true, data: page });
  }
  const pagesList = await refreshLocalCollection('pages');
  const page = pagesList.find((p) => p.id === id || p._id === id || p.slug === id);
  if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
  return res.json({ success: true, data: page });
});

app.post('/api/v1/admin/pages', authenticateAdmin, async (req, res) => {
  try {
    const body = req.body;
    if (!body.title || !body.path) {
      return res.status(422).json({ success: false, message: 'Page title and route path are required.' });
    }
    const slug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newPage = {
      ...body,
      slug,
      id: 'pg_' + Date.now(),
      sections: body.sections || [],
      createdAt: new Date(),
    };

    const PageMod = await getCollection('pages');
    if (PageMod) {
      const created = await PageMod.create(newPage);
      return res.status(201).json({ success: true, data: created, message: 'Page created successfully' });
    }

    const list = [...(await refreshLocalCollection('pages'))];
    list.push(newPage);
    await setLocalItems('pages', list);
    return res.status(201).json({ success: true, data: newPage, message: 'Page created successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

function normalizeSections(sections) {
  if (!Array.isArray(sections)) return sections;
  return sections.map((sec, idx) => {
    const resolvedType = sec.section_type || sec.type || 'rich_text';
    const resolvedData = sec.section_data || sec.data || sec.config || {};
    const resolvedOrder = sec.display_order ?? sec.order ?? idx + 1;
    const resolvedVisible = sec.is_enabled !== false && sec.isVisible !== false;
    return {
      ...sec,
      id: sec.id || `sec_${resolvedType}_${Date.now()}_${idx}`,
      type: resolvedType,
      section_type: resolvedType,
      order: resolvedOrder,
      display_order: resolvedOrder,
      isVisible: resolvedVisible,
      is_enabled: resolvedVisible,
      data: resolvedData,
      section_data: resolvedData,
    };
  });
}

function applyGranularPagePatch(existingPage, patch = {}) {
  const base = JSON.parse(JSON.stringify(existingPage || {}));
  const next = { ...base };

  // 1. Top-level scalar/object fields (excluding nested managed keys)
  if (patch.fields && typeof patch.fields === 'object') {
    for (const [k, v] of Object.entries(patch.fields)) {
      if (['sections', 'seo', 'settings'].includes(k)) continue;
      next[k] = v;
    }
  }

  // 2. Granular SEO field merge
  if (patch.seo && typeof patch.seo === 'object') {
    next.seo = { ...(base.seo || {}), ...patch.seo };
  }

  // 3. Granular Settings field merge
  if (patch.settings && typeof patch.settings === 'object') {
    next.settings = { ...(base.settings || {}), ...patch.settings };
  }

  // 4. Granular Section updates, additions, removals, and ordering
  let sections = Array.isArray(base.sections) ? [...base.sections] : [];
  let sectionsTouched = false;

  if (Array.isArray(patch.removedSectionIds) && patch.removedSectionIds.length > 0) {
    const removeSet = new Set(patch.removedSectionIds.map(String));
    sections = sections.filter((s) => !removeSet.has(String(s.id || s._id || '')));
    sectionsTouched = true;
  }

  if (Array.isArray(patch.addedSections) && patch.addedSections.length > 0) {
    const existingIds = new Set(sections.map((s) => String(s.id || s._id || '')));
    const toAdd = normalizeSections(
      patch.addedSections.filter((s) => s && !existingIds.has(String(s.id || s._id || '')))
    );
    sections = [...sections, ...toAdd];
    sectionsTouched = true;
  }

  if (patch.sectionPatches && typeof patch.sectionPatches === 'object') {
    sections = sections.map((sec) => {
      const secId = String(sec.id || sec._id || '');
      const secPatch = patch.sectionPatches[secId];
      if (!secPatch || typeof secPatch !== 'object') return sec;
      sectionsTouched = true;

      const updatedSec = { ...sec };
      if (Object.prototype.hasOwnProperty.call(secPatch, 'label')) {
        updatedSec.label = secPatch.label;
      }
      if (Object.prototype.hasOwnProperty.call(secPatch, 'is_enabled')) {
        updatedSec.is_enabled = secPatch.is_enabled !== false;
        updatedSec.isVisible = updatedSec.is_enabled;
      }
      if (Object.prototype.hasOwnProperty.call(secPatch, 'display_order')) {
        updatedSec.display_order = secPatch.display_order;
        updatedSec.order = secPatch.display_order;
      }
      if (secPatch.section_data && typeof secPatch.section_data === 'object') {
        const mergedData = {
          ...(sec.section_data || sec.data || {}),
          ...secPatch.section_data,
        };
        updatedSec.section_data = mergedData;
        updatedSec.data = mergedData;
      }
      return updatedSec;
    });
  }

  if (Array.isArray(patch.sectionsOrder) && patch.sectionsOrder.length > 0) {
    const byId = new Map(sections.map((s) => [String(s.id || s._id || ''), s]));
    const reordered = [];
    const seen = new Set();
    for (const id of patch.sectionsOrder) {
      const key = String(id);
      const found = byId.get(key);
      if (found && !seen.has(key)) {
        reordered.push(found);
        seen.add(key);
      }
    }
    for (const s of sections) {
      const key = String(s.id || s._id || '');
      if (!seen.has(key)) reordered.push(s);
    }
    sections = reordered.map((s, idx) => ({
      ...s,
      display_order: idx + 1,
      order: idx + 1,
    }));
    sectionsTouched = true;
  }

  if (sectionsTouched) {
    next.sections = normalizeSections(sections);
  }

  next.updatedAt = new Date().toISOString();
  return { merged: next, sectionsTouched };
}

app.patch('/api/v1/admin/pages/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const patch = req.body || {};
    const PageMod = await getCollection('pages');

    if (PageMod) {
      const orQuery = [{ id }, { slug: id }];
      if (/^[0-9a-fA-F]{24}$/.test(id)) orQuery.push({ _id: id });
      const existingDoc = await PageMod.findOne({ $or: orQuery });
      const existing = existingDoc
        ? (typeof existingDoc.toObject === 'function' ? existingDoc.toObject() : existingDoc)
        : (patch.seedPage || null);

      if (!existing) {
        return res.status(404).json({ success: false, message: 'Page not found' });
      }

      if (patch.baseUpdatedAt && existing.updatedAt) {
        const baseMs = new Date(patch.baseUpdatedAt).getTime();
        const serverMs = new Date(existing.updatedAt).getTime();
        if (!Number.isNaN(baseMs) && !Number.isNaN(serverMs) && serverMs > baseMs + 1000) {
          return res.status(409).json({
            success: false,
            code: 'CONFLICT',
            message: 'This page was modified elsewhere since you loaded it. Please reload before publishing.',
            serverUpdatedAt: existing.updatedAt,
          });
        }
      }

      const { merged, sectionsTouched } = applyGranularPagePatch(existing, patch);
      if (!existingDoc) {
        const created = await PageMod.create({ ...merged, id });
        return res.json({ success: true, data: created, message: 'Page updated successfully' });
      }

      const $set = { updatedAt: merged.updatedAt };
      if (patch.fields && typeof patch.fields === 'object') {
        for (const k of Object.keys(patch.fields)) {
          if (!['sections', 'seo', 'settings'].includes(k)) $set[k] = merged[k];
        }
      }
      if (patch.seo) $set.seo = merged.seo;
      if (patch.settings) $set.settings = merged.settings;
      if (sectionsTouched) $set.sections = merged.sections;

      const updated = await PageMod.findOneAndUpdate({ $or: orQuery }, { $set }, { new: true });
      return res.json({ success: true, data: updated, message: 'Page updated successfully' });
    }

    const list = [...(await refreshLocalCollection('pages'))];
    const index = list.findIndex((p) => p.id === id || p._id === id || p.slug === id);
    const existing = index !== -1 ? list[index] : (patch.seedPage || null);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Page not found' });
    }

    if (patch.baseUpdatedAt && existing.updatedAt) {
      const baseMs = new Date(patch.baseUpdatedAt).getTime();
      const serverMs = new Date(existing.updatedAt).getTime();
      if (!Number.isNaN(baseMs) && !Number.isNaN(serverMs) && serverMs > baseMs + 1000) {
        return res.status(409).json({
          success: false,
          code: 'CONFLICT',
          message: 'This page was modified elsewhere since you loaded it. Please reload before publishing.',
          serverUpdatedAt: existing.updatedAt,
        });
      }
    }

    const { merged } = applyGranularPagePatch(existing, patch);
    if (index === -1) {
      list.push({ ...merged, id, createdAt: merged.createdAt || new Date().toISOString() });
    } else {
      list[index] = merged;
    }
    await setLocalItems('pages', list);
    return res.json({ success: true, data: merged, message: 'Page updated successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/v1/admin/pages/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const body = { ...req.body };
    if (Array.isArray(body.sections)) {
      body.sections = normalizeSections(body.sections);
    }
    const PageMod = await getCollection('pages');
    if (PageMod) {
      const orQuery = [{ id }, { slug: id }];
      if (/^[0-9a-fA-F]{24}$/.test(id)) orQuery.push({ _id: id });
      const updated = await PageMod.findOneAndUpdate({ $or: orQuery }, body, { new: true });
      if (!updated) return res.status(404).json({ success: false, message: 'Page not found' });
      return res.json({ success: true, data: updated, message: 'Page updated successfully' });
    }

    const rawList = isPostgresConfigured()
      ? (await getPostgresCollection('pages')) || getLocalItems('pages')
      : getLocalItems('pages');
    const list = Array.isArray(rawList) ? [...rawList] : [];
    const index = list.findIndex((p) => p.id === id || p._id === id || p.slug === id);
    if (index === -1) {
      const created = { ...body, id, createdAt: body.createdAt || new Date(), updatedAt: new Date() };
      list.push(created);
      await setLocalItems('pages', list);
      return res.json({ success: true, data: created, message: 'Page created and published successfully' });
    }
    list[index] = { ...list[index], ...body, updatedAt: new Date() };
    await setLocalItems('pages', list);
    return res.json({ success: true, data: list[index], message: 'Page updated successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// CONTENT VERSION HISTORY & ROLLBACK ENDPOINTS
// ==========================================
app.get('/api/v1/admin/pages/:id/versions', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const VerMod = await getCollection('versions');
    if (VerMod) {
      // Only published/restored revisions are kept in Version History; draft
      // snapshots are excluded (and no longer created).
      const versions = await VerMod.find({ pageId: id, status: { $ne: 'draft' } }).sort({ versionNumber: -1 }).limit(15);
      return res.json({ success: true, data: versions });
    }
    const versions = (await refreshLocalCollection('versions'))
      .filter((v) => v.pageId === id && v.status !== 'draft')
      .sort((a, b) => b.versionNumber - a.versionNumber)
      .slice(0, 15);
    return res.json({ success: true, data: versions });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/v1/admin/pages/:id/versions', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    // Draft revisions are not kept in Version History.
    if (body.status === 'draft') {
      return res.json({ success: true, data: null, message: 'Draft revisions are not versioned' });
    }
    const VerMod = await getCollection('versions');

    const existingVersions = await refreshLocalCollection('versions');
    let highestVer = 0;
    if (VerMod) {
      const latest = await VerMod.findOne({ pageId: id }).sort({ versionNumber: -1 });
      if (latest) highestVer = latest.versionNumber;
    } else {
      const list = existingVersions.filter((v) => v.pageId === id);
      if (list.length > 0) highestVer = Math.max(...list.map((v) => v.versionNumber));
    }

    const newVersion = {
      id: `ver_${id}_${Date.now()}`,
      pageId: id,
      pageTitle: body.pageTitle || 'Page',
      versionNumber: highestVer + 1,
      status: body.status || 'published',
      summary: body.summary || `Version ${highestVer + 1} update`,
      changes: body.changes || [],
      snapshot: stripHeavySnapshotData(body.snapshot),
      author: req.user?.name || 'Administrator',
      createdAt: new Date(),
    };

    if (VerMod) {
      const created = await VerMod.create(newVersion);
      return res.status(201).json({ success: true, data: created, message: 'Version snapshot saved' });
    }

    const allVers = [newVersion, ...existingVersions].slice(0, 60);
    await setLocalItems('versions', allVers);
    return res.status(201).json({ success: true, data: newVersion, message: 'Version snapshot saved' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/v1/admin/pages/:id/restore-version', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { version_id } = req.body;
    const VerMod = await getCollection('versions');
    const PageMod = await getCollection('pages');

    let targetVersion = null;
    let currentVerNumber = 1;

    if (VerMod) {
      targetVersion = await VerMod.findOne({ pageId: id, $or: [{ id: version_id }, { versionNumber: Number(version_id) }] });
      const latest = await VerMod.findOne({ pageId: id }).sort({ versionNumber: -1 });
      if (latest) currentVerNumber = latest.versionNumber;
    } else {
      const list = (getLocalItems('versions') || []).filter((v) => v.pageId === id);
      targetVersion = list.find((v) => v.id === version_id || String(v.versionNumber) === String(version_id));
      if (list.length > 0) currentVerNumber = Math.max(...list.map((v) => v.versionNumber));
    }

    if (!targetVersion || !targetVersion.snapshot) {
      return res.status(404).json({ success: false, message: 'Historical version snapshot not found' });
    }

    let activePage = null;
    if (PageMod) {
      activePage = await PageMod.findById(id);
    } else {
      activePage = getLocalItems('pages').find((p) => p.id === id || p.slug === id);
    }

    const backupVersion = {
      id: `ver_${id}_backup_${Date.now()}`,
      pageId: id,
      pageTitle: activePage?.title || targetVersion.pageTitle,
      versionNumber: currentVerNumber + 1,
      status: 'draft',
      summary: `Backup created before rolling back to Version ${targetVersion.versionNumber}`,
      changes: [{ field: 'rollback', sectionId: 'all', sectionLabel: 'Full Page', changeType: 'backup', oldValue: 'pre-restore', newValue: 'restored' }],
      snapshot: activePage ? JSON.parse(JSON.stringify(activePage)) : targetVersion.snapshot,
      author: req.user?.name || 'Administrator',
      createdAt: new Date(),
    };

    const restoredPageData = {
      ...JSON.parse(JSON.stringify(targetVersion.snapshot)),
      updatedAt: new Date(),
    };

    if (PageMod) {
      await PageMod.findByIdAndUpdate(id, restoredPageData);
    } else {
      const pages = getLocalItems('pages');
      const idx = pages.findIndex((p) => p.id === id || p.slug === id);
      if (idx >= 0) pages[idx] = { ...pages[idx], ...restoredPageData };
      await setLocalItems('pages', pages);
    }

    const restoredVersionRecord = {
      id: `ver_${id}_restored_${Date.now()}`,
      pageId: id,
      pageTitle: restoredPageData.title,
      versionNumber: currentVerNumber + 2,
      status: 'restored',
      summary: `Restored from Version ${targetVersion.versionNumber}`,
      changes: targetVersion.changes || [],
      snapshot: restoredPageData,
      author: req.user?.name || 'Administrator',
      restoredFromVersion: targetVersion.versionNumber,
      createdAt: new Date(),
    };

    if (VerMod) {
      await VerMod.create(backupVersion);
      await VerMod.create(restoredVersionRecord);
    } else {
      const allVers = getLocalItems('versions') || [];
      allVers.unshift(restoredVersionRecord, backupVersion);
      await setLocalItems('versions', allVers);
    }

    return res.json({
      success: true,
      data: restoredPageData,
      version: restoredVersionRecord,
      message: `Successfully rolled back to Version ${targetVersion.versionNumber}`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Add New Section to Page (Feature: Create new section in any page)
app.post('/api/v1/admin/pages/:id/sections', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { type, data, order } = req.body;
    if (!type) return res.status(422).json({ success: false, message: 'Section type is required' });

    const newSection = {
      id: 'sec_' + Date.now(),
      type,
      section_type: type,
      order: order !== undefined ? order : 99,
      display_order: order !== undefined ? order : 99,
      isVisible: true,
      is_enabled: true,
      data: data || {},
      section_data: data || {},
    };

    const PageMod = await getCollection('pages');
    if (PageMod) {
      const page = await PageMod.findById(id);
      if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
      page.sections.push(newSection);
      page.sections.sort((a, b) => a.order - b.order);
      await page.save();
      return res.status(201).json({ success: true, data: page, message: 'Section added to page' });
    }

    const list = getLocalItems('pages');
    const page = list.find((p) => p.id === id || p._id === id);
    if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
    if (!page.sections) page.sections = [];
    page.sections.push(newSection);
    page.sections.sort((a, b) => a.order - b.order);
    await setLocalItems('pages', list);
    return res.status(201).json({ success: true, data: page, message: 'Section added to page' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Update Specific Section in a Page
app.put('/api/v1/admin/pages/:id/sections/:sectionId', authenticateAdmin, async (req, res) => {
  try {
    const { id, sectionId } = req.params;
    const { data, section_data, isVisible, is_enabled, order, display_order } = req.body;
    const resolvedData = data !== undefined ? data : section_data;
    const resolvedVisible = isVisible !== undefined ? isVisible : is_enabled;
    const resolvedOrder = order !== undefined ? order : display_order;

    const PageMod = await getCollection('pages');
    if (PageMod) {
      const page = await PageMod.findById(id);
      if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
      const sec = page.sections.find((s) => s.id === sectionId);
      if (!sec) return res.status(404).json({ success: false, message: 'Section not found' });
      if (resolvedData !== undefined) { sec.data = resolvedData; sec.section_data = resolvedData; }
      if (resolvedVisible !== undefined) { sec.isVisible = resolvedVisible; sec.is_enabled = resolvedVisible; }
      if (resolvedOrder !== undefined) { sec.order = resolvedOrder; sec.display_order = resolvedOrder; }
      await page.save();
      return res.json({ success: true, data: page, message: 'Section updated successfully' });
    }

    const list = getLocalItems('pages');
    const page = list.find((p) => p.id === id || p._id === id);
    if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
    const sec = page.sections?.find((s) => s.id === sectionId);
    if (!sec) return res.status(404).json({ success: false, message: 'Section not found' });
    if (resolvedData !== undefined) { sec.data = resolvedData; sec.section_data = resolvedData; }
    if (resolvedVisible !== undefined) { sec.isVisible = resolvedVisible; sec.is_enabled = resolvedVisible; }
    if (resolvedOrder !== undefined) { sec.order = resolvedOrder; sec.display_order = resolvedOrder; }
    await setLocalItems('pages', list);
    return res.json({ success: true, data: page, message: 'Section updated successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Delete Section from Page
app.delete('/api/v1/admin/pages/:id/sections/:sectionId', authenticateAdmin, async (req, res) => {
  try {
    const { id, sectionId } = req.params;
    const PageMod = await getCollection('pages');
    if (PageMod) {
      const page = await PageMod.findById(id);
      if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
      page.sections = page.sections.filter((s) => s.id !== sectionId);
      await page.save();
      return res.json({ success: true, data: page, message: 'Section removed' });
    }

    const list = getLocalItems('pages');
    const page = list.find((p) => p.id === id || p._id === id);
    if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
    page.sections = (page.sections || []).filter((s) => s.id !== sectionId);
    await setLocalItems('pages', list);
    return res.json({ success: true, data: page, message: 'Section removed' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// =========================================================================
// Centralized Reusable Assets System & Asset Version History
// =========================================================================

const DEFAULT_PROJECT_STATUS_ORDER = ['Completed', 'Ongoing', 'Upcoming'];

app.get('/api/v1/public/project-status-order', async (req, res) => {
  try {
    const AssetMod = await getCollection('assets');
    if (AssetMod) {
      const cfg = await AssetMod.findOne({ id: 'cfg_project_status_order' }).lean();
      const order = Array.isArray(cfg?.data?.order) ? cfg.data.order : DEFAULT_PROJECT_STATUS_ORDER;
      return res.json({ success: true, data: order });
    }
    if (isPostgresConfigured()) {
      // Pull only the status-order key, not the whole store.
      const order = await getPostgresCollection('project_status_order');
      if (order != null) {
        if (!localData) localData = {};
        localData.project_status_order = order;
      }
    }
    const items = getLocalItems('project_status_order');
    const order = Array.isArray(items) && items.length === 3 ? items : DEFAULT_PROJECT_STATUS_ORDER;
    return res.json({ success: true, data: order });
  } catch (err) {
    return res.json({ success: true, data: DEFAULT_PROJECT_STATUS_ORDER });
  }
});

app.put('/api/v1/admin/project-status-order', authenticateAdmin, async (req, res) => {
  try {
    const order = Array.isArray(req.body?.order) ? req.body.order : DEFAULT_PROJECT_STATUS_ORDER;
    const AssetMod = await getCollection('assets');
    if (AssetMod) {
      await AssetMod.findOneAndUpdate(
        { id: 'cfg_project_status_order' },
        { id: 'cfg_project_status_order', type: 'config', title: 'Project Status Order', isActive: false, data: { order }, updatedAt: new Date() },
        { upsert: true, new: true }
      );
      return res.json({ success: true, data: order });
    }
    await setLocalItems('project_status_order', order);
    return res.json({ success: true, data: order });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Public endpoint for active assets (used by frontend pages)
app.get('/api/v1/public/assets', async (req, res) => {
  try {
    const type = req.query.type || req.query.category;
    const AssetMod = await getCollection('assets');
    if (AssetMod) {
      const query = { isActive: true, type: { $nin: ['stat', 'config'] } };
      if (type && type !== 'all') query.type = type;
      const list = await AssetMod.find(query).sort({ order: 1, createdAt: -1 });
      return res.json({ success: true, data: list });
    }

    if (!AssetMod && isPostgresConfigured()) {
      // Refresh only the assets collection from Postgres, not the whole store.
      const assets = await getPostgresCollection('assets');
      if (Array.isArray(assets)) {
        if (!localData) localData = {};
        localData.assets = assets;
      }
    }
    let list = (getLocalItems('assets') || []).filter((a) => a.type !== 'stat' && a.type !== 'config' && a.isActive !== false);
    if (type && type !== 'all') {
      list = list.filter((a) => a.type === type);
    }
    list.sort((a, b) => (a.order || 0) - (b.order || 0));
    return res.json({ success: true, data: list });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Admin list assets with category & keyword filters
app.get('/api/v1/admin/assets', authenticateAdmin, async (req, res) => {
  try {
    const { type, search, status } = req.query;
    const AssetMod = await getCollection('assets');
    if (AssetMod) {
      const filter = { type: { $nin: ['stat', 'config'] } };
      if (type && type !== 'all') filter.type = type;
      if (status === 'active') filter.isActive = true;
      if (status === 'inactive') filter.isActive = false;
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } },
        ];
      }
      const list = await AssetMod.find(filter).sort({ order: 1, createdAt: -1 });
      return res.json({ success: true, data: list.map(stripCmsRecordForList('assets')) });
    }

    if (isPostgresConfigured()) {
      // Refresh only the assets collection from Postgres, not the whole store.
      const assets = await getPostgresCollection('assets');
      if (Array.isArray(assets)) {
        if (!localData) localData = {};
        localData.assets = assets;
      }
    }
    let list = (getLocalItems('assets') || []).filter((a) => a.type !== 'stat' && a.type !== 'config');
    if (type && type !== 'all') list = list.filter((a) => a.type === type);
    if (status === 'active') list = list.filter((a) => a.isActive !== false);
    if (status === 'inactive') list = list.filter((a) => a.isActive === false);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.title?.toLowerCase().includes(q) ||
          a.description?.toLowerCase().includes(q) ||
          a.category?.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => (a.order || 0) - (b.order || 0));
    return res.json({ success: true, data: list.map(stripCmsRecordForList('assets')) });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Create new asset + create version 1 snapshot
app.post('/api/v1/admin/assets', authenticateAdmin, async (req, res) => {
  try {
    const payload = req.body;
    if (!payload.title || !payload.type) {
      return res.status(422).json({ success: false, message: 'Asset title and type are required' });
    }

    const newId = payload.id || `ast_${payload.type}_${Date.now()}`;
    const assetData = {
      ...payload,
      id: newId,
      order: payload.order !== undefined ? payload.order : Date.now(),
      isActive: payload.isActive !== false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const AssetMod = await getCollection('assets');
    const VersionMod = await getCollection('asset_versions');

    let createdAsset = assetData;
    if (AssetMod) {
      createdAsset = await AssetMod.create(assetData);
      if (VersionMod) {
        await VersionMod.create({
          id: `av_${newId}_1`,
          assetId: newId,
          assetType: payload.type,
          versionNumber: 1,
          snapshot: assetData,
          changes: [{ field: 'Creation', changeType: 'created', newValue: assetData.title }],
          summary: `Created ${payload.type} "${payload.title}"`,
          author: req.user?.name || 'Administrator',
        });
      }
    } else {
      const list = [...(await refreshLocalCollection('assets'))];
      list.unshift(assetData);
      await setLocalItems('assets', list);

      // Record lightweight asset version snapshot in the background without blocking the response
      refreshLocalCollection('asset_versions')
        .then((existingVers) => {
          const verList = [...existingVers];
          verList.unshift({
            id: `av_${newId}_1`,
            assetId: newId,
            assetType: payload.type,
            versionNumber: 1,
            snapshot: stripHeavySnapshotData(assetData),
            changes: [{ field: 'Creation', changeType: 'created', newValue: assetData.title }],
            summary: `Created ${payload.type} "${payload.title}"`,
            author: req.user?.name || 'Administrator',
            createdAt: new Date().toISOString(),
          });
          return setLocalItems('asset_versions', verList.slice(0, 30));
        })
        .catch(() => {});
    }

    return res.status(201).json({ success: true, data: createdAsset, message: 'Asset created successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Batch reorder assets atomically (avoids read-modify-write races in Postgres cms_store)
app.put('/api/v1/admin/assets/reorder', authenticateAdmin, async (req, res) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (items.length === 0) {
      return res.json({ success: true, message: 'No order changes provided' });
    }
    const orderMap = new Map(
      items
        .filter((item) => item && item.id != null)
        .map((item) => [String(item.id), Number(item.order)])
    );

    const AssetMod = await getCollection('assets');
    if (AssetMod) {
      await Promise.all(
        Array.from(orderMap.entries()).map(([id, order]) =>
          AssetMod.updateOne({ id }, { $set: { order, updatedAt: new Date() } })
        )
      );
      return res.json({ success: true, message: 'Assets reordered successfully' });
    }

    const list = await refreshLocalCollection('assets');
    const now = new Date().toISOString();
    const updatedList = list.map((a) => {
      const key = String(a.id || a._id || '');
      if (orderMap.has(key)) {
        return { ...a, order: orderMap.get(key), updatedAt: now };
      }
      return a;
    });
    await setLocalItems('assets', updatedList);
    return res.json({ success: true, message: 'Assets reordered successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Update asset + record version diff snapshot
app.put('/api/v1/admin/assets/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const payload = req.body;
    const AssetMod = await getCollection('assets');
    const VersionMod = await getCollection('asset_versions');

    payload.updatedAt = new Date();

    if (AssetMod) {
      let existing = await AssetMod.findOne({ id });
      if (!existing && /^[0-9a-fA-F]{24}$/.test(id)) {
        existing = await AssetMod.findById(id);
      }
      let updated;
      if (!existing) {
        updated = await AssetMod.create({ id, ...payload });
      } else {
        const restored = restoreCmsRecord(payload, existing, 'assets', existing.id);
        updated = await AssetMod.findOneAndUpdate({ id: existing.id }, restored, { new: true });
      }

      // Record Version Snapshot
      if (VersionMod) {
        const count = await VersionMod.countDocuments({ assetId: updated.id });
        const nextVer = count + 1;
        await VersionMod.create({
          id: `av_${updated.id}_${nextVer}`,
          assetId: updated.id,
          assetType: updated.type,
          versionNumber: nextVer,
          snapshot: updated,
          changes: req.body.changes || [{ field: 'Content', changeType: 'modified', details: 'Updated asset parameters' }],
          summary: req.body.summary || `Updated ${updated.type} "${updated.title}"`,
          author: req.user?.name || 'Administrator',
        });
      }

      return res.json({ success: true, data: updated, message: 'Asset updated successfully' });
    }

    const list = [...(await refreshLocalCollection('assets'))];
    const idx = list.findIndex((a) => a.id === id || a._id === id);
    let merged;
    if (idx === -1) {
      merged = { id, ...payload };
      list.push(merged);
    } else {
      const restoredLocal = restoreCmsRecord(payload, list[idx], 'assets', list[idx]?.id || id);
      merged = { ...list[idx], ...restoredLocal };
      list[idx] = merged;
    }
    await setLocalItems('assets', list);

    // Record lightweight asset version snapshot in the background without blocking the response
    refreshLocalCollection('asset_versions')
      .then((existingVers) => {
        const verList = [...existingVers];
        const prevVersions = verList.filter((v) => v.assetId === id);
        const nextVer = prevVersions.length + 1;
        verList.unshift({
          id: `av_${id}_${nextVer}`,
          assetId: id,
          assetType: merged.type,
          versionNumber: nextVer,
          snapshot: stripHeavySnapshotData(merged),
          changes: req.body.changes || [{ field: 'Content', changeType: 'modified', details: 'Updated asset parameters' }],
          summary: req.body.summary || `Updated ${merged.type} "${merged.title}"`,
          author: req.user?.name || 'Administrator',
          createdAt: new Date().toISOString(),
        });
        return setLocalItems('asset_versions', verList.slice(0, 30));
      })
      .catch(() => {});

    return res.json({ success: true, data: merged, message: 'Asset updated successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Duplicate asset
app.post('/api/v1/admin/assets/:id/duplicate', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const AssetMod = await getCollection('assets');

    let original = null;
    if (AssetMod) {
      original = await AssetMod.findOne({ id }) || await AssetMod.findById(id);
    } else {
      const list = getLocalItems('assets') || [];
      original = list.find((a) => a.id === id || a._id === id);
    }

    if (!original) return res.status(404).json({ success: false, message: 'Asset not found' });

    const cloneData = JSON.parse(JSON.stringify(original));
    delete cloneData._id;
    cloneData.id = `ast_${cloneData.type}_${Date.now()}`;
    cloneData.title = `${cloneData.title} (Copy)`;
    if (cloneData.slug) cloneData.slug = `${cloneData.slug}-copy-${Date.now().toString().slice(-4)}`;
    cloneData.createdAt = new Date();
    cloneData.updatedAt = new Date();
    cloneData.assignedPages = []; // start unassigned

    if (AssetMod) {
      const created = await AssetMod.create(cloneData);
      return res.status(201).json({ success: true, data: created, message: 'Asset duplicated successfully' });
    }

    const list = getLocalItems('assets') || [];
    list.unshift(cloneData);
    await setLocalItems('assets', list);
    return res.status(201).json({ success: true, data: cloneData, message: 'Asset duplicated successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Delete asset
app.delete('/api/v1/admin/assets/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const AssetMod = await getCollection('assets');
    if (AssetMod) {
      const del = await AssetMod.deleteOne({ id });
      if (del.deletedCount === 0 && /^[0-9a-fA-F]{24}$/.test(id)) {
        await AssetMod.findByIdAndDelete(id);
      }
      return res.json({ success: true, message: 'Asset deleted permanently' });
    }

    let list = await refreshLocalCollection('assets');
    list = list.filter((a) => a.id !== id && a._id !== id);
    await setLocalItems('assets', list);
    return res.json({ success: true, message: 'Asset deleted permanently' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Get asset version history
app.get('/api/v1/admin/assets/:id/versions', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const VersionMod = await getCollection('asset_versions');
    if (VersionMod) {
      const list = await VersionMod.find({ assetId: id }).sort({ versionNumber: -1, createdAt: -1 });
      return res.json({ success: true, data: list });
    }

    const list = await refreshLocalCollection('asset_versions');
    const filtered = list.filter((v) => v.assetId === id);
    filtered.sort((a, b) => (b.versionNumber || 0) - (a.versionNumber || 0));
    return res.json({ success: true, data: filtered });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Restore asset to previous version snapshot
app.post('/api/v1/admin/assets/:id/restore-version', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { versionId } = req.body;
    const AssetMod = await getCollection('assets');
    const VersionMod = await getCollection('asset_versions');

    let targetVersion = null;
    if (VersionMod) {
      targetVersion = await VersionMod.findOne({ id: versionId }) || await VersionMod.findById(versionId);
    } else {
      const list = getLocalItems('asset_versions') || [];
      targetVersion = list.find((v) => v.id === versionId || v._id === versionId);
    }

    if (!targetVersion || !targetVersion.snapshot) {
      return res.status(404).json({ success: false, message: 'Version snapshot not found' });
    }

    const restoredData = {
      ...targetVersion.snapshot,
      id,
      updatedAt: new Date(),
    };

    if (AssetMod) {
      await AssetMod.findOneAndUpdate({ id }, restoredData, { new: true });
      if (VersionMod) {
        const count = await VersionMod.countDocuments({ assetId: id });
        const nextVer = count + 1;
        await VersionMod.create({
          id: `av_${id}_${nextVer}`,
          assetId: id,
          assetType: restoredData.type,
          versionNumber: nextVer,
          snapshot: restoredData,
          changes: [{ field: 'Rollback', changeType: 'restored', details: `Restored to Version ${targetVersion.versionNumber}` }],
          summary: `Restored asset from Version ${targetVersion.versionNumber}`,
          author: req.user?.name || 'Administrator',
        });
      }
    } else {
      const list = getLocalItems('assets') || [];
      const idx = list.findIndex((a) => a.id === id || a._id === id);
      if (idx !== -1) list[idx] = restoredData;
      await setLocalItems('assets', list);

      const verList = getLocalItems('asset_versions') || [];
      const nextVer = verList.filter((v) => v.assetId === id).length + 1;
      verList.unshift({
        id: `av_${id}_${nextVer}`,
        assetId: id,
        assetType: restoredData.type,
        versionNumber: nextVer,
        snapshot: restoredData,
        changes: [{ field: 'Rollback', changeType: 'restored', details: `Restored to Version ${targetVersion.versionNumber}` }],
        summary: `Restored asset from Version ${targetVersion.versionNumber}`,
        author: req.user?.name || 'Administrator',
        createdAt: new Date().toISOString(),
      });
      await setLocalItems('asset_versions', verList);
    }

    return res.json({ success: true, data: restoredData, message: `Restored to Version ${targetVersion.versionNumber}` });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Inquiries Admin CRUD
app.get('/api/v1/admin/inquiries', authenticateAdmin, async (req, res) => {
  try {
    const InquiryMod = await getCollection('inquiries');
    let list = [];
    if (InquiryMod) {
      list = await InquiryMod.find().sort({ createdAt: -1 });
    } else {
      list = await refreshLocalCollection('inquiries');
    }

    const { status, search } = req.query;
    let filtered = [...list];
    if (status && status !== 'all') {
      filtered = filtered.filter((i) => i.status === status);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (i) =>
          (i.name || '').toLowerCase().includes(q) ||
          (i.company || '').toLowerCase().includes(q) ||
          (i.email || '').toLowerCase().includes(q) ||
          (i.phone || '').toLowerCase().includes(q) ||
          (i.subject || '').toLowerCase().includes(q) ||
          (i.message || '').toLowerCase().includes(q) ||
          (i.project || '').toLowerCase().includes(q)
      );
    }

    return res.json({
      success: true,
      data: filtered,
      total: filtered.length,
      counts: {
        all: list.length,
        new: list.filter((i) => i.status === 'new').length,
        in_discussion: list.filter((i) => i.status === 'in_discussion').length,
        contacted: list.filter((i) => i.status === 'contacted').length,
        converted: list.filter((i) => i.status === 'converted').length,
        archived: list.filter((i) => i.status === 'archived').length,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/v1/admin/inquiries', authenticateAdmin, async (req, res) => {
  try {
    const body = req.body;
    const item = {
      id: 'inq_' + Date.now(),
      name: body.name || 'Website Visitor',
      email: body.email || '',
      phone: body.phone || '',
      company: body.company || '',
      subject: body.subject || `${body.project || 'Inquiry'} from ${body.name || 'Client'}`,
      message: body.message || '',
      project: body.project || 'General Inquiry',
      budget: body.budget || 'To be discussed',
      location: body.location || 'Rajasthan / NCR',
      source: body.source || 'Manual / Office Entry',
      status: body.status || 'new',
      createdAt: new Date(),
      notes: body.notes || [],
    };

    const InquiryMod = await getCollection('inquiries');
    if (InquiryMod) {
      const created = await InquiryMod.create(item);
      return res.status(201).json({ success: true, data: created });
    }
    const list = getLocalItems('inquiries') || [];
    list.unshift(item);
    await setLocalItems('inquiries', list);
    return res.status(201).json({ success: true, data: item });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/v1/admin/inquiries/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, ...rest } = req.body;
    const InquiryMod = await getCollection('inquiries');
    if (InquiryMod) {
      const updated = await InquiryMod.findOneAndUpdate(
        { $or: [{ _id: id }, { id }] },
        { status, ...rest },
        { new: true }
      );
      return res.json({ success: true, data: updated });
    }

    const list = getLocalItems('inquiries') || [];
    const index = list.findIndex((i) => i.id === id || i._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Inquiry not found' });
    list[index] = { ...list[index], status: status || list[index].status, ...rest };
    await setLocalItems('inquiries', list);
    return res.json({ success: true, data: list[index] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/v1/admin/inquiries/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const InquiryMod = await getCollection('inquiries');
    if (InquiryMod) {
      await InquiryMod.findOneAndDelete({ $or: [{ _id: id }, { id }] });
      return res.json({ success: true });
    }
    const list = getLocalItems('inquiries') || [];
    const filtered = list.filter((i) => i.id !== id && i._id !== id);
    await setLocalItems('inquiries', filtered);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/v1/admin/inquiries/:id/notes', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { text, author = 'Administrator' } = req.body;
    const newNote = {
      id: 'note_' + Date.now(),
      author,
      text,
      createdAt: new Date(),
    };

    const InquiryMod = await getCollection('inquiries');
    if (InquiryMod) {
      const item = await InquiryMod.findOne({ $or: [{ _id: id }, { id }] });
      if (!item) return res.status(404).json({ success: false, message: 'Inquiry not found' });
      item.notes = item.notes || [];
      item.notes.push(newNote);
      await item.save();
      return res.json({ success: true, data: item });
    }

    const list = getLocalItems('inquiries') || [];
    const idx = list.findIndex((i) => i.id === id || i._id === id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Inquiry not found' });
    list[idx].notes = list[idx].notes || [];
    list[idx].notes.push(newNote);
    await setLocalItems('inquiries', list);
    return res.json({ success: true, data: list[idx] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Public & Admin Site Settings (including Brand Logo)
function rewriteSettingsImages(obj, prefix = '') {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj;
  const out = {};
  for (const [key, val] of Object.entries(obj)) {
    const pathKey = prefix ? `${prefix}.${key}` : key;
    if (isHeavyDataUri(val)) {
      out[key] = `/api/v1/public/settings/image?field=${encodeURIComponent(pathKey)}`;
    } else if (val && typeof val === 'object' && !Array.isArray(val)) {
      out[key] = rewriteSettingsImages(val, pathKey);
    } else {
      out[key] = val;
    }
  }
  return out;
}

function getByDotPath(obj, dotPath) {
  return dotPath.split('.').reduce((acc, part) => (acc && typeof acc === 'object' ? acc[part] : undefined), obj);
}

app.get('/api/v1/public/settings/image', async (req, res) => {
  try {
    const field = String(req.query.field || '');
    if (!field) return res.status(400).end();
    let siteSettings = null;
    if (isPostgresConfigured()) {
      const pg = await getPostgresCollection('site_settings');
      if (pg && !Array.isArray(pg)) siteSettings = pg;
    }
    if (!siteSettings) {
      const stored = getLocalItems('site_settings');
      siteSettings = stored && !Array.isArray(stored) ? stored : {};
    }
    const raw = getByDotPath(siteSettings, field);
    if (typeof raw === 'string' && raw.startsWith('data:image/')) {
      const m = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/s);
      if (!m) return res.status(404).end();
      const buf = Buffer.from(m[2], 'base64');
      res.set('Content-Type', m[1]);
      res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
      return res.send(buf);
    }
    if (typeof raw === 'string' && raw && !raw.startsWith('/api/v1/public/')) return res.redirect(302, raw);
    return res.status(404).end();
  } catch (err) {
    return res.status(500).end();
  }
});

const publicSettingsCache = { ts: 0, data: null };
const PUBLIC_SETTINGS_TTL_MS = 30000;

app.get('/api/v1/public/settings', async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    if (publicSettingsCache.data && Date.now() - publicSettingsCache.ts < PUBLIC_SETTINGS_TTL_MS) {
      return res.json({ success: true, data: publicSettingsCache.data });
    }
    if (isPostgresConfigured()) {
      const siteSettings = await getPostgresCollection('site_settings');
      if (siteSettings && !Array.isArray(siteSettings)) {
        const rewritten = rewriteSettingsImages(siteSettings);
        publicSettingsCache.data = rewritten;
        publicSettingsCache.ts = Date.now();
        return res.json({ success: true, data: rewritten });
      }
    }
    const stored = getLocalItems('site_settings');
    const data = stored && !Array.isArray(stored) ? stored : {};
    const rewritten = rewriteSettingsImages(data);
    publicSettingsCache.data = rewritten;
    publicSettingsCache.ts = Date.now();
    return res.json({ success: true, data: rewritten });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/v1/admin/settings', authenticateAdmin, async (req, res) => {
  try {
    if (isPostgresConfigured()) {
      const siteSettings = await getPostgresCollection('site_settings');
      if (siteSettings && !Array.isArray(siteSettings)) {
        return res.json({ success: true, data: siteSettings });
      }
    }
    const stored = getLocalItems('site_settings');
    const data = stored && !Array.isArray(stored) ? stored : {};
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/v1/admin/settings', authenticateAdmin, async (req, res) => {
  try {
    const incoming = req.body || {};
    const existingRaw = isPostgresConfigured()
      ? await getPostgresCollection('site_settings')
      : getLocalItems('site_settings');
    const existing = existingRaw && !Array.isArray(existingRaw) ? existingRaw : {};
    const updated = {
      ...existing,
      ...incoming,
      site_branding: incoming.site_branding
        ? { ...(existing.site_branding || {}), ...incoming.site_branding }
        : existing.site_branding,
    };
    await setLocalItems('site_settings', updated);
    publicSettingsCache.data = null;
    publicSettingsCache.ts = 0;
    return res.json({ success: true, data: updated, message: 'Settings saved to database' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Navigation Menus Public & Admin Endpoints
async function getNavigationMenus() {
  const NavMod = await getCollection('navigationMenus');
  if (NavMod) {
    const menus = await NavMod.find({}).lean();
    if (menus.length) return menus;
  }
  if (isPostgresConfigured()) {
    const menus = await getPostgresCollection('navigationMenus');
    if (Array.isArray(menus)) return menus;
  }
  return getLocalItems('navigationMenus');
}

app.get('/api/v1/public/navigation-menus', async (req, res) => {
  try {
    return res.json({ success: true, data: await getNavigationMenus() });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/v1/public/navigation/:key', async (req, res) => {
  try {
    const key = String(req.params.key || '').toLowerCase();
    const menus = await getNavigationMenus();
    const matched = Array.isArray(menus)
      ? menus.find((m) =>
          String(m.location || '').toLowerCase() === key ||
          String(m.slug || '').toLowerCase() === key ||
          String(m.id || '').toLowerCase() === `nav_${key}` ||
          String(m.name || '').toLowerCase() === key
        )
      : null;
    return res.json({
      success: true,
      data: matched ? { ...matched, items: matched.items || [] } : { items: [] },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/v1/admin/navigation-menus', authenticateAdmin, async (req, res) => {
  try {
    return res.json({ success: true, data: await getNavigationMenus() });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/v1/admin/navigation-menus', authenticateAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    const menuId = body.id || `nav_${Date.now()}`;
    const newMenu = { ...body, id: menuId, updatedAt: new Date() };

    const NavMod = await getCollection('navigationMenus');
    if (NavMod) {
      const doc = await NavMod.create(newMenu);
      return res.status(201).json({ success: true, data: doc, message: 'Menu created' });
    }

    const list = [...(await refreshLocalCollection('navigationMenus'))];
    list.push(newMenu);
    await setLocalItems('navigationMenus', list);
    return res.status(201).json({ success: true, data: newMenu, message: 'Menu created' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.put(['/api/v1/admin/navigation-menus/:id', '/api/v1/admin/navigation-menus/:id/items'], authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    const NavMod = await getCollection('navigationMenus');
    if (NavMod) {
      const updated = await NavMod.findOneAndUpdate(
        { id },
        { $set: { ...body, id, updatedAt: new Date() } },
        { new: true, upsert: true, lean: true }
      );
      return res.json({ success: true, data: updated, message: 'Menu updated' });
    }

    const list = getLocalItems('navigationMenus');
    const idx = list.findIndex((m) => m.id === id || m._id === id);
    if (idx === -1) {
      const created = { id, ...body, updatedAt: new Date() };
      list.push(created);
      await setLocalItems('navigationMenus', list);
      return res.json({ success: true, data: created, message: 'Menu saved' });
    }
    list[idx] = { ...list[idx], ...body, id, updatedAt: new Date() };
    await setLocalItems('navigationMenus', list);
    return res.json({ success: true, data: list[idx], message: 'Menu updated' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Standalone local server runner
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  const PORT = process.env.PORT || 8000;
  app.listen(PORT, () => {
    console.log(`Bothra Buildtech Dynamic API server running on port ${PORT}`);
    console.log(`Database: ${isPostgresConfigured() ? 'Supabase Postgres' : 'Local Fallback File Store'}`);
  });
}

// Export for Vercel Serverless Function
export default app;
