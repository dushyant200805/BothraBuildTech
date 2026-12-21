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

export async function apiRequest(endpoint, options = {}) {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${endpoint}`;
  
  // Timeout of 20s to accommodate serverless cold starts
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  const config = {
    cache: !options.method || options.method.toUpperCase() === 'GET' ? 'no-store' : undefined,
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
        return {
          success: true,
          status: res.status,
          ...data,
        };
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
}

export const apiClient = {
  get: (endpoint, options) => apiRequest(endpoint, { method: 'GET', ...options }),
  post: (endpoint, body, options) => apiRequest(endpoint, { method: 'POST', body: JSON.stringify(body), ...options }),
  put: (endpoint, body, options) => apiRequest(endpoint, { method: 'PUT', body: JSON.stringify(body), ...options }),
  delete: (endpoint, options) => apiRequest(endpoint, { method: 'DELETE', ...options }),
};

export default apiClient;
