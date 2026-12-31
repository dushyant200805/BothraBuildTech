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

  async patchPage(id, patchData) {
    return apiClient.patch(`/admin/pages/${id}`, patchData);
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

  async getVersions(pageId) {
    return apiClient.get(`/admin/pages/${pageId}/versions`);
  },

  async createVersion(pageId, data) {
    return apiClient.post(`/admin/pages/${pageId}/versions`, data);
  },

  async restoreVersion(pageId, versionId) {
    return apiClient.post(`/admin/pages/${pageId}/restore-version`, { version_id: versionId });
  },

  async restoreSection(pageId, versionId, sectionId) {
    return apiClient.post(`/admin/pages/${pageId}/restore-section`, { version_id: versionId, section_id: sectionId });
  },
};

export default pagesService;
