import apiClient from './apiClient';

export const pagesService = {
  async getPages(params = {}) {
    const query = new URLSearchParams(params).toString();
    const endpoint = `/admin/pages${query ? `?${query}` : ''}`;
    return apiClient.get(endpoint);
  },

  async getPage(id) {
    return apiClient.get(`/admin/pages/${id}`);
  },

  async createPage(data) {
    return apiClient.post('/admin/pages', data);
  },

  async updatePage(id, data) {
    return apiClient.put(`/admin/pages/${id}`, data);
  },

  async deletePage(id, force = false) {
    return apiClient.delete(`/admin/pages/${id}${force ? '?force=true' : ''}`);
  },

  async publishPage(id) {
    return apiClient.post(`/admin/pages/${id}/publish`);
  },

  async unpublishPage(id) {
    return apiClient.post(`/admin/pages/${id}/unpublish`);
  },

  async archivePage(id) {
    return apiClient.post(`/admin/pages/${id}/archive`);
  },

  async restorePage(id) {
    return apiClient.post(`/admin/pages/${id}/restore`);
  },

  async duplicatePage(id) {
    return apiClient.post(`/admin/pages/${id}/duplicate`);
  },

  async getRevisions(id) {
    return apiClient.get(`/admin/pages/${id}/revisions`);
  },

  async restoreRevision(id, revisionId) {
    return apiClient.post(`/admin/pages/${id}/restore-revision`, { revision_id: revisionId });
  },

  async createPreview(id) {
    return apiClient.post(`/admin/pages/${id}/preview`);
  },
};

export default pagesService;
