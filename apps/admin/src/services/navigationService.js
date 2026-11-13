import apiClient from './apiClient';

export const navigationService = {
  async getMenus() {
    return apiClient.get('/admin/navigation-menus');
  },

  async getMenu(id) {
    return apiClient.get(`/admin/navigation-menus/${id}`);
  },

  async createMenu(data) {
    return apiClient.post('/admin/navigation-menus', data);
  },

  async updateMenu(id, data) {
    return apiClient.put(`/admin/navigation-menus/${id}`, data);
  },

  async deleteMenu(id) {
    return apiClient.delete(`/admin/navigation-menus/${id}`);
  },

  async getMenuItems(id) {
    return apiClient.get(`/admin/navigation-menus/${id}/items`);
  },

  async updateMenuItems(id, items) {
    return apiClient.put(`/admin/navigation-menus/${id}/items`, { items });
  },
};

export default navigationService;
