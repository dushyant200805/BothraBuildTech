/**
 * Bothra Buildtech API Client
 */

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

const inFlightGets = new Map();
const recentGetCache = new Map();
// Cache public GET responses in-memory for 5 minutes across SPA route changes
// so navigating between pages never re-fetches the same endpoints repeatedly.
// Hard browser refresh (F5) clears memory and fetches fresh data; live CMS
// update events also invalidate the cache immediately.
const GET_CACHE_TTL_MS = 5 * 60 * 1000;

if (typeof window !== 'undefined') {
  const clearGetCache = () => recentGetCache.clear();
  window.addEventListener('bothra_cms_update', clearGetCache);
  window.addEventListener('storage', clearGetCache);
}

export async function apiRequest(endpoint, options = {}) {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${endpoint}`;
  const method = (options.method || 'GET').toUpperCase();

  // Deduplicate concurrent & immediate-repeat GET requests across components
  if (method === 'GET' && !options.signal) {
    const cached = recentGetCache.get(url);
    if (cached && Date.now() - cached.ts < GET_CACHE_TTL_MS) {
      return cached.result;
    }
    if (inFlightGets.has(url)) {
      return inFlightGets.get(url);
    }
  }

  const runFetch = async () => {
    // Timeout of 25s to accommodate serverless cold starts
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    const config = {
      cache: method === 'GET' ? 'no-store' : undefined,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      signal: options.signal || controller.signal,
      ...options,
    };

    try {
      const res = await fetch(url, config);
      clearTimeout(timeoutId);
      const contentType = res.headers.get('content-type') || '';

      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json().catch(() => null);
        if (data && typeof data === 'object') {
          const result = {
            success: true,
            status: res.status,
            ...data,
          };
          if (method === 'GET') {
            recentGetCache.set(url, { ts: Date.now(), result });
          }
          return result;
        }
      }

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        return {
          success: false,
          status: res.status,
          message: data?.message || `HTTP error ${res.status}`,
          data: null,
        };
      }

      return {
        success: false,
        status: res.status,
        message: 'Unexpected non-JSON response from API endpoint',
        data: null,
        isNetworkError: true,
      };
    } catch (err) {
      clearTimeout(timeoutId);
      return {
        success: false,
        status: 0,
        message: err.message || 'Network request failed',
        data: null,
        isNetworkError: true,
      };
    }
  };

  if (method === 'GET' && !options.signal) {
    const promise = runFetch().finally(() => {
      inFlightGets.delete(url);
    });
    inFlightGets.set(url, promise);
    return promise;
  }

  return runFetch();
}

export const apiClient = {
  get: (endpoint, options) => apiRequest(endpoint, { method: 'GET', ...options }),
  post: (endpoint, body, options) => apiRequest(endpoint, { method: 'POST', body: JSON.stringify(body), ...options }),
  put: (endpoint, body, options) => apiRequest(endpoint, { method: 'PUT', body: JSON.stringify(body), ...options }),
  delete: (endpoint, options) => apiRequest(endpoint, { method: 'DELETE', ...options }),
};

export default apiClient;
