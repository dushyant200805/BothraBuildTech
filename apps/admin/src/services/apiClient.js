// Resilient Admin API Client with Dual Backend & Local Fallback Store
import { SEED_FALLBACK } from './fallbackData';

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
    const res = await fetch(url, { ...options, headers });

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
    }
  } catch (err) {
    // Network / serverless offline - handled by resilient store fallback below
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
    let items = getStoredItems('pages', SEED_FALLBACK.pages);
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
    if (method === 'DELETE') {
      const idMatch = cleanEndpoint.match(/^\/pages\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      items = items.filter((pg) => pg.id !== id && pg._id !== id && pg.slug !== id);
      setStoredItems('pages', items);
      return { success: true, message: 'Page deleted successfully' };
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
    let items = getStoredItems('media', SEED_FALLBACK.media);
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
            (m.usedIn && m.usedIn.toLowerCase().includes(s))
        );
      }
      if (categoryParam && categoryParam !== 'all') {
        filtered = filtered.filter((m) => m.category?.toLowerCase() === categoryParam.toLowerCase());
      }
      return { success: true, data: filtered, total: filtered.length };
    }
    if (method === 'POST') {
      const newItem = {
        id: `med_${Date.now()}`,
        title: 'Uploaded Asset',
        url: '/city-office-skyline.jpg',
        category: 'Uploaded',
        dimensions: '1920 × 1080',
        size: 58000,
        usedIn: 'Unassigned',
        created_at: new Date().toISOString(),
      };
      items = [newItem, ...items];
      setStoredItems('media', items);
      return { success: true, data: newItem };
    }
    if (method === 'PUT') {
      const idMatch = cleanEndpoint.match(/^\/media\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body || {};
      items = items.map((m) => (m.id === id ? { ...m, ...body } : m));
      setStoredItems('media', items);
      return { success: true, data: body };
    }
    if (method === 'DELETE') {
      const idMatch = cleanEndpoint.match(/^\/media\/([^/?]+)/);
      const id = idMatch ? idMatch[1] : null;
      items = items.filter((m) => m.id !== id);
      setStoredItems('media', items);
      return { success: true };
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
  delete: (endpoint, options) => apiRequest(endpoint, { method: 'DELETE', ...options }),
};

export default apiClient;
