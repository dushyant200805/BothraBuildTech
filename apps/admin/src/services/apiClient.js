// Resilient Admin API Client with Dual Backend & Local Fallback Store
import { SEED_FALLBACK, SEED_VERSIONS, SEED_INQUIRIES } from './fallbackData';

export function getApiBaseUrl() {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (typeof window !== 'undefined') {
    if (window.location.port === '5173' || window.location.port === '5174') {
      return 'http://localhost:8000/api/v1';
    }
    return `${window.location.origin}/api/v1`;
  }
  return 'http://localhost:8000/api/v1';
}

function getStoredItems(key, fallback = []) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(`bothra_admin_${key}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length === 0 ? fallback : parsed;
  } catch {
    return fallback;
  }
}

function setStoredItems(key, items) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`bothra_admin_${key}`, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key, items } }));
  } catch {}
}

export async function apiRequest(endpoint, options = {}) {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${endpoint}`;
  const token = typeof window !== 'undefined' ? localStorage.getItem('bothra_admin_token') : null;

  const headers = {
    'Accept': 'application/json',
    ...(options.headers || {}),
  };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, {
      cache: !options.method || options.method.toUpperCase() === 'GET' ? 'no-store' : undefined,
      ...options,
      headers,
    });

    if (res.ok) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json().catch(() => null);
        if (data && typeof data === 'object') {
          return {
            success: true,
            status: res.status,
            ...data,
          };
        }
      }
    } else {
      const errData = await res.json().catch(() => ({}));
      if (res.status === 401 && typeof window !== 'undefined') {
        localStorage.removeItem('bothra_admin_token');
      }
      return {
        success: false,
        status: res.status,
        message: errData.message || `Request failed (${res.status})`,
      };
    }
  } catch (err) {
    console.warn(`[CMS] API unreachable for ${endpoint}. Using localStorage fallback — changes will NOT sync to the public website until the API server is running.`);
  }

  // ==========================================
  // RESILIENT LOCAL FALLBACK HANDLER
  // ==========================================
  const method = (options.method || 'GET').toUpperCase();
  const cleanEndpoint = endpoint.replace(/^\/admin/, '');

  // 1. Projects
  if (cleanEndpoint.startsWith('/projects')) {
    let items = getStoredItems('projects', SEED_FALLBACK.projects);
    if (method === 'GET') {
      const idMatch = cleanEndpoint.match(/^\/projects\/([^/?]+)/);
      if (idMatch) {
        const item = items.find((p) => p.id === idMatch[1] || p._id === idMatch[1] || p.slug === idMatch[1]);
        return { success: true, data: item || items[0] };
      }
      return { success: true, data: items, total: items.length };
    }
    if (method === 'POST') {
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const newItem = { id: `prj_${Date.now()}`, ...body, created_at: new Date().toISOString() };
      items = [newItem, ...items];
      setStoredItems('projects', items);
      return { success: true, data: newItem };
    }
    if (method === 'PUT') {
      const idMatch = cleanEndpoint.match(/^\/projects\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      items = items.map((p) => (p.id === id || p._id === id ? { ...p, ...body } : p));
      setStoredItems('projects', items);
      return { success: true, data: body };
    }
    if (method === 'DELETE') {
      const idMatch = cleanEndpoint.match(/^\/projects\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      items = items.filter((p) => p.id !== id && p._id !== id);
      setStoredItems('projects', items);
      return { success: true };
    }
  }

  // 2. Blogs
  if (cleanEndpoint.startsWith('/blogs')) {
    let items = getStoredItems('blogs', SEED_FALLBACK.blogs);
    if (method === 'GET') {
      const idMatch = cleanEndpoint.match(/^\/blogs\/([^/?]+)/);
      if (idMatch) {
        const item = items.find((b) => b.id === idMatch[1] || b._id === idMatch[1] || b.slug === idMatch[1]);
        return { success: true, data: item || items[0] };
      }
      return { success: true, data: items, total: items.length };
    }
    if (method === 'POST') {
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const newItem = { id: `blog_${Date.now()}`, ...body, created_at: new Date().toISOString() };
      items = [newItem, ...items];
      setStoredItems('blogs', items);
      return { success: true, data: newItem };
    }
    if (method === 'PUT') {
      const idMatch = cleanEndpoint.match(/^\/blogs\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      items = items.map((b) => (b.id === id || b._id === id ? { ...b, ...body } : b));
      setStoredItems('blogs', items);
      return { success: true, data: body };
    }
    if (method === 'DELETE') {
      const idMatch = cleanEndpoint.match(/^\/blogs\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      items = items.filter((b) => b.id !== id && b._id !== id);
      setStoredItems('blogs', items);
      return { success: true };
    }
  }

  // 3. Pages
  if (cleanEndpoint.startsWith('/pages')) {
    let rawItems = getStoredItems('pages', SEED_FALLBACK.pages);
    let items = rawItems.filter(
      (pg) => pg.id !== 'pg_services' && pg.slug !== 'services' && pg.path !== '/services'
    );
    if (items.length !== rawItems.length) {
      setStoredItems('pages', items);
    }
    if (cleanEndpoint.includes('/publish') || cleanEndpoint.includes('/unpublish')) {
      const idMatch = cleanEndpoint.match(/^\/pages\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      const isPub = cleanEndpoint.includes('/publish') && !cleanEndpoint.includes('/unpublish');
      items = items.map((pg) => (pg.id === id || pg._id === id || pg.slug === id ? { ...pg, status: isPub ? 'published' : 'draft', updatedAt: new Date().toISOString() } : pg));
      setStoredItems('pages', items);
      return { success: true, message: `Page ${isPub ? 'published' : 'unpublished'} successfully` };
    }
    if (cleanEndpoint.includes('/revisions')) {
      return { success: true, data: [] };
    }
    if (cleanEndpoint.includes('/preview')) {
      const idMatch = cleanEndpoint.match(/^\/pages\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      const page = items.find((pg) => pg.id === id || pg._id === id || pg.slug === id) || items[0];
      return { success: true, data: { preview_url: `${page.path || '/'}` } };
    }

    // Version History Endpoints
    if (cleanEndpoint.includes('/versions')) {
      const idMatch = cleanEndpoint.match(/^\/pages\/([^/?]+)\/versions/);
      const pageId = idMatch ? idMatch[1] : null;
      let versions = getStoredItems(`versions_${pageId}`, SEED_VERSIONS[pageId] || []);

      const page = items.find((pg) => pg.id === pageId || pg.slug === pageId);
      if (versions.length > 0 && page && !versions[0].snapshot) {
        versions = versions.map((v) => ({
          ...v,
          snapshot: v.snapshot || JSON.parse(JSON.stringify(page)),
        }));
        setStoredItems(`versions_${pageId}`, versions);
      }

      if (method === 'GET') {
        const verIdMatch = cleanEndpoint.match(/\/versions\/([^/?]+)/);
        if (verIdMatch && verIdMatch[1] !== 'versions') {
          const v = versions.find((ver) => ver.id === verIdMatch[1] || String(ver.versionNumber) === verIdMatch[1]);
          return { success: true, data: v || versions[0] };
        }
        return { success: true, data: versions };
      }

      if (method === 'POST') {
        const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
        const newVerNum = (versions[0]?.versionNumber || versions.length) + 1;
        const newVersion = {
          id: `ver_${pageId}_${Date.now()}`,
          pageId,
          pageTitle: body.pageTitle || page?.title || 'Page',
          versionNumber: newVerNum,
          status: body.status || 'published',
          summary: body.summary || `Version ${newVerNum} update`,
          changes: body.changes || [],
          snapshot: body.snapshot || JSON.parse(JSON.stringify(page || body)),
          author: body.author || 'Administrator',
          createdAt: new Date().toISOString(),
        };
        versions = [newVersion, ...versions];
        setStoredItems(`versions_${pageId}`, versions);
        return { success: true, data: newVersion };
      }
    }

    if (cleanEndpoint.includes('/restore-version')) {
      const idMatch = cleanEndpoint.match(/^\/pages\/([^/?]+)\/restore-version/);
      const pageId = idMatch ? idMatch[1] : null;
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const versionId = body.version_id;

      let versions = getStoredItems(`versions_${pageId}`, SEED_VERSIONS[pageId] || []);
      const targetVersion = versions.find((v) => v.id === versionId || String(v.versionNumber) === String(versionId));
      if (!targetVersion || !targetVersion.snapshot) {
        return { success: false, message: 'Version snapshot not found' };
      }

      const activePage = items.find((pg) => pg.id === pageId || pg.slug === pageId);

      const backupVerNum = (versions[0]?.versionNumber || versions.length) + 1;
      const backupVersion = {
        id: `ver_${pageId}_backup_${Date.now()}`,
        pageId,
        pageTitle: activePage?.title || 'Page',
        versionNumber: backupVerNum,
        status: 'published',
        summary: `Pre-rollback backup before restoring Version ${targetVersion.versionNumber}`,
        changes: [{ field: 'rollback', sectionId: 'all', sectionLabel: 'Full Page', changeType: 'backup', oldValue: 'pre-restore', newValue: 'restored' }],
        snapshot: JSON.parse(JSON.stringify(activePage || targetVersion.snapshot)),
        author: 'Administrator',
        createdAt: new Date().toISOString(),
      };

      const restoredPage = {
        ...JSON.parse(JSON.stringify(targetVersion.snapshot)),
        updatedAt: new Date().toISOString(),
      };

      const restoredVerNum = backupVerNum + 1;
      const restoredVersionRecord = {
        id: `ver_${pageId}_restored_${Date.now()}`,
        pageId,
        pageTitle: restoredPage.title,
        versionNumber: restoredVerNum,
        status: 'restored',
        summary: `Restored from Version ${targetVersion.versionNumber}`,
        changes: targetVersion.changes || [],
        snapshot: JSON.parse(JSON.stringify(restoredPage)),
        author: 'Administrator',
        restoredFromVersion: targetVersion.versionNumber,
        createdAt: new Date().toISOString(),
      };

      versions = [restoredVersionRecord, backupVersion, ...versions];
      setStoredItems(`versions_${pageId}`, versions);

      items = items.map((pg) => (pg.id === pageId || pg.slug === pageId ? restoredPage : pg));
      setStoredItems('pages', items);

      return {
        success: true,
        data: restoredPage,
        version: restoredVersionRecord,
        message: `Successfully restored Version ${targetVersion.versionNumber}`,
      };
    }

    if (cleanEndpoint.includes('/restore-section')) {
      const idMatch = cleanEndpoint.match(/^\/pages\/([^/?]+)\/restore-section/);
      const pageId = idMatch ? idMatch[1] : null;
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const { version_id, section_id } = body;

      let versions = getStoredItems(`versions_${pageId}`, SEED_VERSIONS[pageId] || []);
      const targetVersion = versions.find((v) => v.id === version_id || String(v.versionNumber) === String(version_id));
      if (!targetVersion || !targetVersion.snapshot) {
        return { success: false, message: 'Historical version snapshot not found' };
      }

      const historicalSection = targetVersion.snapshot.sections?.find((s) => s.id === section_id);
      if (!historicalSection) {
        return { success: false, message: 'Historical section not found in version snapshot' };
      }

      let activePage = items.find((pg) => pg.id === pageId || pg.slug === pageId);
      if (!activePage) return { success: false, message: 'Active page not found' };

      const updatedSections = [...(activePage.sections || [])];
      const secIdx = updatedSections.findIndex((s) => s.id === section_id);
      if (secIdx >= 0) {
        updatedSections[secIdx] = JSON.parse(JSON.stringify(historicalSection));
      } else {
        updatedSections.push(JSON.parse(JSON.stringify(historicalSection)));
      }

      activePage = { ...activePage, sections: updatedSections, updatedAt: new Date().toISOString() };
      items = items.map((pg) => (pg.id === pageId || pg.slug === pageId ? activePage : pg));
      setStoredItems('pages', items);

      return { success: true, data: activePage, message: `Restored section from Version ${targetVersion.versionNumber}` };
    }
    if (method === 'GET') {
      const idMatch = cleanEndpoint.match(/^\/pages\/([^/?]+)/);
      if (idMatch) {
        const item = items.find((pg) => pg.id === idMatch[1] || pg._id === idMatch[1] || pg.slug === idMatch[1]);
        return { success: true, data: item || items[0] };
      }
      return { success: true, data: items, total: items.length };
    }
    if (method === 'POST') {
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const newItem = { id: `page_${Date.now()}`, ...body, sections: body.sections || [], updatedAt: new Date().toISOString() };
      items = [...items, newItem];
      setStoredItems('pages', items);
      return { success: true, data: newItem };
    }
    if (method === 'PUT') {
      const idMatch = cleanEndpoint.match(/^\/pages\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      items = items.map((pg) => (pg.id === id || pg._id === id || pg.slug === id ? { ...pg, ...body, updatedAt: new Date().toISOString() } : pg));
      setStoredItems('pages', items);
      return { success: true, data: body };
    }
    if (method === 'PATCH') {
      const idMatch = cleanEndpoint.match(/^\/pages\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      const patch = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      let updatedPage = null;
      items = items.map((pg) => {
        if (pg.id !== id && pg._id !== id && pg.slug !== id) return pg;
        const next = { ...pg, ...(patch.fields || {}) };
        if (patch.seo) next.seo = { ...(pg.seo || {}), ...patch.seo };
        if (patch.settings) next.settings = { ...(pg.settings || {}), ...patch.settings };
        let secs = Array.isArray(pg.sections) ? [...pg.sections] : [];
        if (Array.isArray(patch.removedSectionIds) && patch.removedSectionIds.length > 0) {
          const rm = new Set(patch.removedSectionIds.map(String));
          secs = secs.filter((s) => !rm.has(String(s.id || s._id || '')));
        }
        if (Array.isArray(patch.addedSections) && patch.addedSections.length > 0) {
          secs = [...secs, ...patch.addedSections];
        }
        if (patch.sectionPatches) {
          secs = secs.map((s) => {
            const p = patch.sectionPatches[String(s.id || s._id || '')];
            if (!p) return s;
            const mergedData = p.section_data ? { ...(s.section_data || s.data || {}), ...p.section_data } : (s.section_data || s.data);
            return { ...s, ...p, ...(mergedData ? { section_data: mergedData, data: mergedData } : {}) };
          });
        }
        if (Array.isArray(patch.sectionsOrder) && patch.sectionsOrder.length > 0) {
          const byId = new Map(secs.map((s) => [String(s.id || s._id || ''), s]));
          const ordered = [];
          const seen = new Set();
          patch.sectionsOrder.forEach((sid) => {
            const f = byId.get(String(sid));
            if (f && !seen.has(String(sid))) { ordered.push(f); seen.add(String(sid)); }
          });
          secs.forEach((s) => { if (!seen.has(String(s.id || s._id || ''))) ordered.push(s); });
          secs = ordered.map((s, idx) => ({ ...s, display_order: idx + 1, order: idx + 1 }));
        }
        next.sections = secs;
        next.updatedAt = new Date().toISOString();
        updatedPage = next;
        return next;
      });
      setStoredItems('pages', items);
      return { success: true, data: updatedPage };
    }
    if (method === 'DELETE') {
      const idMatch = cleanEndpoint.match(/^\/pages\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      items = items.filter((pg) => pg.id !== id && pg._id !== id && pg.slug !== id);
      setStoredItems('pages', items);
      return { success: true, message: 'Page deleted successfully' };
    }
  }

  // Centralized Reusable Assets Management & Asset Version History
  if (cleanEndpoint.startsWith('/assets')) {
    let items = getStoredItems('assets', SEED_FALLBACK.assets);
    let shouldUpdateStorage = false;

    // Purge any legacy 'stat' assets
    if (items.some((a) => a.type === 'stat')) {
      items = items.filter((a) => a.type !== 'stat');
      shouldUpdateStorage = true;
    }

    // Ensure initial slider assets are present if none exist
    if (!items.some((a) => a.type === 'slider')) {
      const sliderSeeds = (SEED_FALLBACK.assets || []).filter((a) => a.type === 'slider');
      if (sliderSeeds.length > 0) {
        items = [...items, ...sliderSeeds];
        shouldUpdateStorage = true;
      }
    }

    if (shouldUpdateStorage) {
      setStoredItems('assets', items);
    }

    // Duplicate Asset: /assets/:id/duplicate
    const dupMatch = cleanEndpoint.match(/^\/assets\/([^/?]+)\/duplicate/);
    if (dupMatch && method === 'POST') {
      const targetId = dupMatch[1];
      const orig = items.find((a) => a.id === targetId || a._id === targetId);
      if (orig) {
        const copy = JSON.parse(JSON.stringify(orig));
        copy.id = `ast_${copy.type}_${Date.now()}`;
        copy.title = `${copy.title} (Copy)`;
        copy.created_at = new Date().toISOString();
        copy.updated_at = new Date().toISOString();
        copy.assignedPages = [];
        items = [copy, ...items];
        setStoredItems('assets', items);
        return { success: true, data: copy, message: 'Asset duplicated' };
      }
    }

    // Asset Versions: /assets/:id/versions
    const verMatch = cleanEndpoint.match(/^\/assets\/([^/?]+)\/versions/);
    if (verMatch) {
      const targetId = verMatch[1];
      let verList = getStoredItems('asset_versions', []);
      const assetVers = verList.filter((v) => v.assetId === targetId);
      if (assetVers.length === 0) {
        const assetObj = items.find((a) => a.id === targetId);
        if (assetObj) {
          const baseline = {
            id: `av_${targetId}_1`,
            assetId: targetId,
            assetType: assetObj.type,
            versionNumber: 1,
            snapshot: assetObj,
            summary: `Baseline snapshot for "${assetObj.title}"`,
            createdAt: assetObj.created_at || '2026-11-10T10:00:00Z',
            author: 'Administrator',
          };
          verList = [baseline, ...verList];
          setStoredItems('asset_versions', verList);
          return { success: true, data: [baseline] };
        }
      }
      return { success: true, data: assetVers };
    }

    // Asset Restore: /assets/:id/restore-version
    const restoreMatch = cleanEndpoint.match(/^\/assets\/([^/?]+)\/restore-version/);
    if (restoreMatch && method === 'POST') {
      const targetId = restoreMatch[1];
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const { versionId } = body;
      const verList = getStoredItems('asset_versions', []);
      const foundVer = verList.find((v) => v.id === versionId || v._id === versionId);
      if (foundVer && foundVer.snapshot) {
        const restored = { ...foundVer.snapshot, id: targetId, updated_at: new Date().toISOString() };
        items = items.map((a) => (a.id === targetId || a._id === targetId ? restored : a));
        setStoredItems('assets', items);

        // Record restore version
        const newVerNum = verList.filter((v) => v.assetId === targetId).length + 1;
        const newVer = {
          id: `av_${targetId}_${newVerNum}`,
          assetId: targetId,
          assetType: restored.type,
          versionNumber: newVerNum,
          snapshot: restored,
          summary: `Restored from Version ${foundVer.versionNumber}`,
          createdAt: new Date().toISOString(),
          author: 'Administrator',
        };
        setStoredItems('asset_versions', [newVer, ...verList]);
        return { success: true, data: restored, message: `Restored to Version ${foundVer.versionNumber}` };
      }
    }

    if (method === 'GET') {
      const idMatch = cleanEndpoint.match(/^\/assets\/([^/?]+)/);
      if (idMatch && idMatch[1] !== 'versions') {
        const item = items.find((a) => a.id === idMatch[1] || a._id === idMatch[1] || a.slug === idMatch[1]);
        return { success: true, data: item || items[0] };
      }
      return { success: true, data: items, total: items.length };
    }

    if (method === 'POST') {
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const newItem = {
        id: body.id || `ast_${body.type || 'item'}_${Date.now()}`,
        ...body,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      items = [newItem, ...items];
      setStoredItems('assets', items);

      // Record v1 in version store
      const verList = getStoredItems('asset_versions', []);
      verList.unshift({
        id: `av_${newItem.id}_1`,
        assetId: newItem.id,
        assetType: newItem.type,
        versionNumber: 1,
        snapshot: newItem,
        summary: `Created ${newItem.type} "${newItem.title}"`,
        createdAt: new Date().toISOString(),
        author: 'Administrator',
      });
      setStoredItems('asset_versions', verList);

      return { success: true, data: newItem };
    }

    if (method === 'PUT') {
      const idMatch = cleanEndpoint.match(/^\/assets\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const existing = items.find((a) => a.id === id || a._id === id);
      const merged = existing ? { ...existing, ...body, updated_at: new Date().toISOString() } : body;
      items = items.map((a) => (a.id === id || a._id === id ? merged : a));
      setStoredItems('assets', items);

      // Record version
      const verList = getStoredItems('asset_versions', []);
      const prevVers = verList.filter((v) => v.assetId === id);
      const nextVer = prevVers.length + 1;
      verList.unshift({
        id: `av_${id}_${nextVer}`,
        assetId: id,
        assetType: merged.type,
        versionNumber: nextVer,
        snapshot: merged,
        summary: body.summary || `Updated ${merged.type} "${merged.title}"`,
        changes: body.changes || [],
        createdAt: new Date().toISOString(),
        author: 'Administrator',
      });
      setStoredItems('asset_versions', verList);

      return { success: true, data: merged };
    }

    if (method === 'DELETE') {
      const idMatch = cleanEndpoint.match(/^\/assets\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      items = items.filter((a) => a.id !== id && a._id !== id);
      setStoredItems('assets', items);
      return { success: true, message: 'Asset deleted permanently' };
    }
  }

  // 4. Testimonials
  if (cleanEndpoint.startsWith('/testimonials')) {
    let items = getStoredItems('testimonials', SEED_FALLBACK.testimonials);
    if (method === 'GET') return { success: true, data: items };
    if (method === 'POST') {
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const newItem = { id: `test_${Date.now()}`, ...body };
      items = [newItem, ...items];
      setStoredItems('testimonials', items);
      return { success: true, data: newItem };
    }
    if (method === 'PUT') {
      const idMatch = cleanEndpoint.match(/^\/testimonials\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      items = items.map((t) => (t.id === id || t._id === id ? { ...t, ...body } : t));
      setStoredItems('testimonials', items);
      return { success: true, data: body };
    }
    if (method === 'DELETE') {
      const idMatch = cleanEndpoint.match(/^\/testimonials\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      items = items.filter((t) => t.id !== id && t._id !== id);
      setStoredItems('testimonials', items);
      return { success: true };
    }
  }

  // 5. Media Library
  if (cleanEndpoint.startsWith('/media')) {
    const rawStored = getStoredItems('media', SEED_FALLBACK.media);
    const seenUrls = new Set();
    const seenIds = new Set();
    let items = [];
    for (const item of (Array.isArray(rawStored) ? rawStored : [])) {
      // Purge any corrupted legacy upload dummy items
      if (item.id && String(item.id).startsWith('med_') && (item.url === '/city-office-skyline.jpg' || item.title === 'Uploaded Asset' || item.category === 'Uploaded')) {
        continue;
      }
      const u = (item.url || item.file_url || '').toLowerCase().trim();
      const id = item.id || item._id ? String(item.id || item._id) : null;
      if (u && !u.startsWith('data:')) seenUrls.add(u);
      if (id) seenIds.add(id);
      items.push(item);
    }
    for (const def of (SEED_FALLBACK.media || [])) {
      const u = (def.url || def.file_url || '').toLowerCase().trim();
      const id = def.id ? String(def.id) : null;
      if ((!u || !seenUrls.has(u)) && (!id || !seenIds.has(id))) {
        items.push(def);
      }
    }

    if (method === 'GET') {
      const queryParams = new URLSearchParams(cleanEndpoint.split('?')[1] || '');
      const searchParam = queryParams.get('search');
      const categoryParam = queryParams.get('category');
      let filtered = [...items];
      if (searchParam) {
        const s = searchParam.toLowerCase();
        filtered = filtered.filter(
          (m) =>
            (m.title && m.title.toLowerCase().includes(s)) ||
            (m.url && m.url.toLowerCase().includes(s)) ||
            (m.usedIn && m.usedIn.toLowerCase().includes(s)) ||
            (m.category && m.category.toLowerCase().includes(s))
        );
      }
      if (categoryParam && categoryParam !== 'all') {
        const cat = categoryParam.toLowerCase();
        filtered = filtered.filter((m) => {
          const itemCat = (m.category || '').toLowerCase();
          return (
            itemCat === cat ||
            (cat === 'commercial' && itemCat === 'corporate') ||
            (cat === 'residential' && itemCat === 'heritage')
          );
        });
      }
      return { success: true, data: filtered, total: filtered.length };
    }
    if (method === 'POST') {
      let body = {};
      if (typeof options.body === 'string') {
        try { body = JSON.parse(options.body); } catch {}
      } else if (options.body instanceof FormData) {
        body = {
          title: options.body.get('title'),
          url: options.body.get('url'),
          category: options.body.get('category'),
          dimensions: options.body.get('dimensions'),
          size: options.body.get('size'),
          usedIn: options.body.get('usedIn'),
        };
      } else if (options.body && typeof options.body === 'object') {
        body = options.body;
      }
      const newItem = {
        id: `med_${Date.now()}`,
        title: body.title || 'Custom Uploaded Asset',
        url: body.url || '',
        category: body.category || 'Commercial',
        dimensions: body.dimensions || 'Custom Asset',
        size: Number(body.size) || 0,
        usedIn: body.usedIn || 'Unassigned',
        created_at: new Date().toISOString(),
      };
      items = [newItem, ...items];
      setStoredItems('media', items);
      return { success: true, data: newItem };
    }
    if (method === 'PUT') {
      const idMatch = cleanEndpoint.match(/^\/media\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      let body = {};
      if (typeof options.body === 'string') {
        try { body = JSON.parse(options.body); } catch {}
      } else if (options.body && typeof options.body === 'object') {
        body = options.body;
      }
      items = items.map((m) => (m.id === id || m._id === id ? { ...m, ...body, updatedAt: new Date().toISOString() } : m));
      setStoredItems('media', items);
      return { success: true, data: body };
    }
    if (method === 'DELETE') {
      const idMatch = cleanEndpoint.match(/^\/media\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      items = items.filter((m) => m.id !== id && m._id !== id);
      setStoredItems('media', items);
      return { success: true, message: 'Media asset deleted successfully' };
    }
  }

  // 6. FAQs
  if (cleanEndpoint.startsWith('/faqs')) {
    let items = getStoredItems('faqs', SEED_FALLBACK.faqs);
    if (method === 'GET') return { success: true, data: items };
    if (method === 'POST') {
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const newItem = { id: `faq_${Date.now()}`, ...body };
      items = [...items, newItem];
      setStoredItems('faqs', items);
      return { success: true, data: newItem };
    }
    if (method === 'PUT') {
      const idMatch = cleanEndpoint.match(/^\/faqs\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      items = items.map((f) => (f.id === id ? { ...f, ...body } : f));
      setStoredItems('faqs', items);
      return { success: true, data: body };
    }
    if (method === 'DELETE') {
      const idMatch = cleanEndpoint.match(/^\/faqs\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      items = items.filter((f) => f.id !== id);
      setStoredItems('faqs', items);
      return { success: true };
    }
  }

  // 7. Founders & Leadership
  if (cleanEndpoint.startsWith('/founders')) {
    let items = getStoredItems('founders', SEED_FALLBACK.founders);
    if (method === 'GET') return { success: true, data: items };
    if (method === 'POST' || method === 'PUT') {
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const id = body.id || `fnd_${Date.now()}`;
      const existingIdx = items.findIndex((f) => f.id === id);
      if (existingIdx >= 0) {
        items[existingIdx] = { ...items[existingIdx], ...body };
      } else {
        items.push({ id, ...body });
      }
      setStoredItems('founders', items);
      return { success: true, data: body };
    }
  }

  // 8. Other Businesses / Group Companies
  if (cleanEndpoint.startsWith('/businesses') || cleanEndpoint.startsWith('/group-companies')) {
    let items = getStoredItems('businesses', SEED_FALLBACK.businesses);
    if (method === 'GET') return { success: true, data: items };
    if (method === 'POST' || method === 'PUT') {
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const id = body.id || `biz_${Date.now()}`;
      const existingIdx = items.findIndex((b) => b.id === id);
      if (existingIdx >= 0) {
        items[existingIdx] = { ...items[existingIdx], ...body };
      } else {
        items.push({ id, ...body });
      }
      setStoredItems('businesses', items);
      return { success: true, data: body };
    }
  }

  // 9. Activity Logs
  if (cleanEndpoint.startsWith('/activity-logs')) {
    const logs = getStoredItems('activity_logs', SEED_FALLBACK.activityLogs || []);
    return {
      success: true,
      data: logs,
      pagination: {
        total: logs.length,
        current_page: 1,
        last_page: 1,
        per_page: 20,
      },
    };
  }

  // 10. Website Content
  if (cleanEndpoint.startsWith('/content')) {
    let content = getStoredItems('website_content', SEED_FALLBACK.websiteContent || []);
    if (method === 'GET') {
      return { success: true, data: content };
    }
    if (method === 'PUT' || method === 'POST') {
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const key = cleanEndpoint.split('/').pop();
      const updatedValue = body.value !== undefined ? body.value : (typeof body === 'string' ? body : body);
      content = content.map((item) => (item.key === key ? { ...item, value: updatedValue } : item));
      setStoredItems('website_content', content);
      return { success: true, data: content };
    }
  }

  // 11. Dashboard Stats
  if (cleanEndpoint.includes('/dashboard')) {
    const pages = getStoredItems('pages', SEED_FALLBACK.pages);
    const totalSections = pages.reduce((acc, p) => acc + (p.sections ? p.sections.length : 0), 0);
    return {
      success: true,
      data: {
        total_pages: pages.length,
        total_sections: totalSections,
        total_projects: getStoredItems('projects', SEED_FALLBACK.projects).length,
        total_testimonials: getStoredItems('testimonials', SEED_FALLBACK.testimonials).length,
        total_faqs: getStoredItems('faqs', SEED_FALLBACK.faqs).length,
        total_media: getStoredItems('media', SEED_FALLBACK.media).length,
        recent_pages: pages.slice(0, 5),
      },
    };
  }

  // 12. Client Inquiries & Leads Desk
  if (cleanEndpoint.includes('/inquiries')) {
    const FAKE_IDS = new Set(['inq_101', 'inq_102', 'inq_103', 'inq_104', 'inq_105', 'inq_106']);
    let items = getStoredItems('inquiries', []);
    if (Array.isArray(items)) {
      const genuine = items.filter((item) => !FAKE_IDS.has(String(item.id)));
      if (genuine.length !== items.length) {
        items = genuine;
        setStoredItems('inquiries', items);
      }
    } else {
      items = [];
    }

    if (method === 'GET') {
      const idMatch = cleanEndpoint.match(/\/inquiries\/([^/?]+)/);
      if (idMatch && idMatch[1] !== 'undefined' && idMatch[1] !== 'all') {
        const item = items.find((i) => String(i.id) === idMatch[1]);
        return { success: true, data: item || null };
      }

      return {
        success: true,
        data: items,
        total: items.length,
        counts: {
          all: items.length,
          new: items.filter((i) => i.status === 'new').length,
          in_discussion: items.filter((i) => i.status === 'in_discussion').length,
          contacted: items.filter((i) => i.status === 'contacted').length,
          converted: items.filter((i) => i.status === 'converted').length,
          archived: items.filter((i) => i.status === 'archived').length,
        },
      };
    }

    if (method === 'POST') {
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const newInquiry = {
        id: body.id || `inq_${Date.now()}`,
        name: body.name || 'Website Visitor',
        company: body.company || 'Private Client',
        email: body.email || '',
        phone: body.phone || '',
        subject: body.subject || `${body.project || 'Inquiry'} from ${body.name || 'Client'}`,
        message: body.message || '',
        project: body.project || body.category || 'General Inquiry',
        budget: body.budget || 'To be discussed',
        location: body.location || 'Rajasthan / NCR',
        source: body.source || 'Website Contact Form',
        status: body.status || 'new',
        createdAt: body.createdAt || new Date().toISOString(),
        notes: body.notes || [
          {
            id: `note_${Date.now()}`,
            author: 'System',
            text: 'Submitted directly from website contact desk.',
            createdAt: new Date().toISOString(),
          },
        ],
      };
      items.unshift(newInquiry);
      setStoredItems('inquiries', items);
      return { success: true, data: newInquiry };
    }

    if (method === 'PUT') {
      const idMatch = cleanEndpoint.match(/\/inquiries\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      const idx = items.findIndex((i) => String(i.id) === String(id));
      if (idx >= 0) {
        items[idx] = { ...items[idx], ...body, updatedAt: new Date().toISOString() };
        setStoredItems('inquiries', items);
        return { success: true, data: items[idx] };
      }
      return { success: false, message: 'Inquiry not found' };
    }

    if (method === 'DELETE') {
      const idMatch = cleanEndpoint.match(/\/inquiries\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      if (id && id !== 'all') {
        items = items.filter((i) => String(i.id) !== String(id));
      } else {
        items = [];
      }
      setStoredItems('inquiries', items);
      return { success: true };
    }
  }

  // Default fallback for any other GET endpoint
  return {
    success: true,
    data: [],
  };
}

export const apiClient = {
  get: (endpoint, options) => apiRequest(endpoint, { method: 'GET', ...options }),
  post: (endpoint, body, options) => apiRequest(endpoint, {
    method: 'POST',
    body: body instanceof FormData ? body : JSON.stringify(body),
    ...options,
  }),
  put: (endpoint, body, options) => apiRequest(endpoint, {
    method: 'PUT',
    body: body instanceof FormData ? body : JSON.stringify(body),
    ...options,
  }),
  patch: (endpoint, body, options) => apiRequest(endpoint, {
    method: 'PATCH',
    body: body instanceof FormData ? body : JSON.stringify(body),
    ...options,
  }),
  delete: (endpoint, options) => apiRequest(endpoint, { method: 'DELETE', ...options }),
};

export default apiClient;
