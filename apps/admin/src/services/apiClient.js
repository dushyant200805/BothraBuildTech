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
    if (parts.length > 0 && parts[0] !== 'admin' && parts[0] !== 'apps' && parts[0] !== 'api') {
      basePath = '/' + parts[0];
    }
    return `${window.location.origin}${basePath}/apps/api/public/index.php/api/v1`;
  }
  return 'http://localhost:8000/api/v1';
}

export async function apiRequest(endpoint, options = {}) {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${endpoint}`;
  const token = localStorage.getItem('bothra_admin_token');

  const headers = {
    'Accept': 'application/json',
    ...(options.headers || {}),
  };

  // If not FormData, default to application/json
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, { ...options, headers });

    if (res.status === 401 && !endpoint.includes('/auth/login')) {
      localStorage.removeItem('bothra_admin_token');
      localStorage.removeItem('bothra_admin_user');
      const adminPath = window.location.pathname.includes('/admin')
        ? window.location.pathname.split('/admin')[0] + '/admin/login'
        : '/login';
      window.location.href = adminPath;
      return { success: false, message: 'Session expired. Please log in again.' };
    }

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        success: false,
        status: res.status,
        message: data?.message || `Request failed with status ${res.status}`,
        errors: data?.errors || null,
        data: null,
      };
    }

    return {
      success: true,
      status: res.status,
      ...data,
    };
  } catch (err) {
    return {
      success: false,
      status: 0,
      message: err.message || 'Network request failed',
      data: null,
    };
  }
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
