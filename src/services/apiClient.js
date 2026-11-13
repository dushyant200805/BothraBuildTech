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
    const pathname = window.location.pathname;
    const parts = pathname.split('/').filter(Boolean);
    let basePath = '';
    if (parts.length > 0 && parts[0] !== 'admin' && parts[0] !== 'apps' && parts[0] !== 'api' && parts[0] !== 'about-us' && parts[0] !== 'projects' && parts[0] !== 'founders' && parts[0] !== 'contact' && parts[0] !== 'businesses' && parts[0] !== 'legal') {
      basePath = '/' + parts[0];
    }
    return `${window.location.origin}${basePath}/apps/api/public/index.php/api/v1`;
  }
  return 'http://localhost:8000/api/v1';
}

export async function apiRequest(endpoint, options = {}) {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${endpoint}`;
  
  // Safe timeout of 5s
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  const config = {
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
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        success: false,
        status: res.status,
        message: data?.message || `HTTP error ${res.status}`,
        data: null,
      };
    }

    return {
      success: true,
      status: res.status,
      ...data,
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
}

export const apiClient = {
  get: (endpoint, options) => apiRequest(endpoint, { method: 'GET', ...options }),
  post: (endpoint, body, options) => apiRequest(endpoint, { method: 'POST', body: JSON.stringify(body), ...options }),
  put: (endpoint, body, options) => apiRequest(endpoint, { method: 'PUT', body: JSON.stringify(body), ...options }),
  delete: (endpoint, options) => apiRequest(endpoint, { method: 'DELETE', ...options }),
};

export default apiClient;
