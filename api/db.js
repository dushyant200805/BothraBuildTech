import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Local JSON File Store for resilient offline/fallback operation
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

export function getLocalStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading local store:', err);
  }
  return null;
}

export function saveLocalStore(data) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    if (err.code === 'EROFS' || err.code === 'EACCES') {
      console.warn('Local store write failed (read-only filesystem). Configure POSTGRES_URL for persistent storage on serverless platforms.');
    } else {
      console.error('Error saving local store:', err);
    }
    return false;
  }
}

// Supabase Postgres Store for persistent serverless operation
let pgPool = global.pgPool || null;

export const isPostgresConfigured = () => {
  return Boolean(process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL);
};

function getPgPool() {
  if (pgPool) return pgPool;
  const rawUrl = process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL;
  if (!rawUrl) return null;
  let connectionString = rawUrl;
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.delete('sslmode');
    connectionString = parsed.toString();
  } catch {}
  pgPool = global.pgPool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 8,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000,
    statement_timeout: 12000,
    keepAlive: true,
  });
  return pgPool;
}

let tableEnsured = false;
let ensureTablePromise = null;
async function ensureTable(pool) {
  if (tableEnsured) return;
  if (!ensureTablePromise) {
    ensureTablePromise = pool
      .query(`
        CREATE TABLE IF NOT EXISTS cms_store (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `)
      .then(() => {
        tableEnsured = true;
      })
      .catch((err) => {
        ensureTablePromise = null;
        throw err;
      });
  }
  await ensureTablePromise;
}

async function queryWithRetry(fn) {
  try {
    return await fn();
  } catch (err) {
    const msg = String(err?.message || '').toLowerCase();
    if (msg.includes('timeout') || msg.includes('terminated') || msg.includes('econnreset')) {
      return await fn();
    }
    throw err;
  }
}

export async function hasPostgresStore() {
  const pool = getPgPool();
  if (!pool) return false;
  return queryWithRetry(async () => {
    await ensureTable(pool);
    const { rows } = await pool.query(
      "SELECT id FROM cms_store WHERE id = 'col:users' OR (id = 'default' AND (data ? 'users')) LIMIT 1"
    );
    return rows.length > 0;
  });
}

const storeCache = { ts: 0, val: null };
let inFlightStore = null;

export async function getPostgresStore() {
  const pool = getPgPool();
  if (!pool) return null;
  if (storeCache.val && Date.now() - storeCache.ts < 3000) {
    return storeCache.val;
  }
  if (inFlightStore) return inFlightStore;
  inFlightStore = queryWithRetry(async () => {
    await ensureTable(pool);
    const { rows } = await pool.query(
      "SELECT id, data FROM cms_store WHERE id = 'default' OR id LIKE 'col:%'"
    );
    const defaultRow = rows.find((r) => r.id === 'default');
    const merged = defaultRow?.data ? { ...defaultRow.data } : null;
    const colRows = rows.filter((r) => r.id.startsWith('col:'));
    if (!merged && colRows.length === 0) {
      storeCache.val = null;
      storeCache.ts = Date.now();
      return null;
    }
    const val = merged || {};
    for (const r of colRows) {
      val[r.id.slice(4)] = r.data;
    }
    storeCache.val = val;
    storeCache.ts = Date.now();
    return val;
  }).finally(() => {
    inFlightStore = null;
  });
  return inFlightStore;
}

// Read a single collection from its dedicated `col:<key>` row (fast primary-key
// lookup), falling back to the legacy `default` row only if not yet migrated.
const collectionCache = new Map();
const inFlightCollection = new Map();
const COLLECTION_CACHE_TTL_MS = 5000;

export async function getPostgresCollection(key) {
  const pool = getPgPool();
  if (!pool) return null;
  const cached = collectionCache.get(key);
  if (cached && Date.now() - cached.ts < COLLECTION_CACHE_TTL_MS) {
    return cached.val;
  }
  if (inFlightCollection.has(key)) {
    return inFlightCollection.get(key);
  }
  const p = queryWithRetry(async () => {
    await ensureTable(pool);
    const colId = `col:${key}`;
    const { rows } = await pool.query('SELECT data FROM cms_store WHERE id = $1', [colId]);
    let val = rows.length > 0 ? rows[0].data : null;
    if (val === null) {
      const legacy = await pool.query('SELECT data -> $2 AS col FROM cms_store WHERE id = $1', ['default', key]);
      val = legacy.rows[0]?.col ?? null;
    }
    collectionCache.set(key, { ts: Date.now(), val });
    return val;
  }).finally(() => {
    inFlightCollection.delete(key);
  });
  inFlightCollection.set(key, p);
  return p;
}

export async function savePostgresStore(data) {
  const pool = getPgPool();
  if (!pool) return false;
  try {
    await ensureTable(pool);
    await pool.query(
      `INSERT INTO cms_store (id, data, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
      ['default', JSON.stringify(data)]
    );
    collectionCache.clear();
    storeCache.val = null;
    storeCache.ts = 0;
    return true;
  } catch (err) {
    console.error('Error saving Postgres store:', err.message);
    return false;
  }
}

export async function savePostgresCollection(key, items) {
  const pool = getPgPool();
  if (!pool) return false;
  try {
    await ensureTable(pool);
    const colId = `col:${key}`;
    await pool.query(
      `INSERT INTO cms_store (id, data, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
      [colId, JSON.stringify(items)]
    );
    collectionCache.set(key, { ts: Date.now(), val: items });
    storeCache.val = null;
    storeCache.ts = 0;
    return true;
  } catch (err) {
    console.error(`Error saving Postgres collection '${key}':`, err.message);
    return false;
  }
}
