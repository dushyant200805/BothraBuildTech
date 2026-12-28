import apiClient from './apiClient';

export const assetsService = {
  getAssets: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/admin/assets${query ? `?${query}` : ''}`);
  },

  getAsset: async (id) => {
    return apiClient.get(`/admin/assets/${id}`);
  },

  createAsset: async (data) => {
    return apiClient.post('/admin/assets', data);
  },

  updateAsset: async (id, data) => {
    return apiClient.put(`/admin/assets/${id}`, data);
  },

  reorderAssets: async (items) => {
    return apiClient.put('/admin/assets/reorder', { items });
  },

  deleteAsset: async (id) => {
    return apiClient.delete(`/admin/assets/${id}`);
  },

  duplicateAsset: async (id) => {
    return apiClient.post(`/admin/assets/${id}/duplicate`, {});
  },

  getAssetVersions: async (id) => {
    return apiClient.get(`/admin/assets/${id}/versions`);
  },

  restoreAssetVersion: async (id, versionId) => {
    return apiClient.post(`/admin/assets/${id}/restore-version`, { versionId });
  },
};

export default assetsService;
