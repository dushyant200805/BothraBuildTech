import apiClient from './apiClient';

export const authService = {
  async login(email, password) {
    const res = await apiClient.post('/admin/auth/login', { email, password });
    if (res.success && res.token) {
      localStorage.setItem('bothra_admin_token', res.token);
      localStorage.setItem('bothra_admin_user', JSON.stringify(res.user));
    }
    return res;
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
    return !!localStorage.getItem('bothra_admin_token');
  },

  hasPermission(permission) {
    const user = this.getCurrentUser();
    if (!user) return false;
    if (user.role === 'super_admin' || user.permissions?.includes('*')) return true;
    return user.permissions?.includes(permission) || false;
  },
};

export default authService;
