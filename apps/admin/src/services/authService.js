import apiClient from './apiClient';

export const authService = {
  async login(email, password) {
    const cleanEmail = (email || '').toLowerCase().trim();
    try {
      const res = await apiClient.post('/admin/auth/login', { email: cleanEmail, password });
      if (res && res.success && res.token) {
        localStorage.setItem('bothra_admin_token', res.token);
        localStorage.setItem('bothra_admin_user', JSON.stringify(res.user));
        return res;
      }
      return {
        success: false,
        message: res?.message || 'Invalid administrative credentials.',
      };
    } catch (err) {
      return {
        success: false,
        message: err?.message || 'Unable to reach authentication server.',
      };
    }
  },

  async getMe() {
    const res = await apiClient.get('/admin/auth/me');
    if (res.success && res.user) {
      localStorage.setItem('bothra_admin_user', JSON.stringify(res.user));
    }
    return res;
  },

  async logout() {
    try {
      await apiClient.post('/admin/auth/logout');
    } finally {
      localStorage.removeItem('bothra_admin_token');
      localStorage.removeItem('bothra_admin_user');
      const adminPath = typeof window !== 'undefined' && window.location.pathname.includes('/admin')
        ? window.location.pathname.split('/admin')[0] + '/admin/login'
        : '/login';
      window.location.href = adminPath;
    }
  },

  getCurrentUser() {
    const raw = localStorage.getItem('bothra_admin_user');
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated() {
    const token = localStorage.getItem('bothra_admin_token');
    return Boolean(token && !token.startsWith('offline-admin-session-token'));
  },

  hasPermission(permission) {
    // Single-user administrator suite: Owner has complete unrestricted access to all modules
    return true;
  },
};

export default authService;
