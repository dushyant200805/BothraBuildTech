import apiClient from './apiClient';
import { projects as fallbackProjects } from '../data/projects';

export const projectsService = {
  async getProjects(category, featured) {
    let query = '';
    const params = [];
    if (category && category !== 'all') params.push(`category=${encodeURIComponent(category)}`);
    if (featured) params.push('featured=1');
    if (params.length) query = `?${params.join('&')}`;

    const res = await apiClient.get(`/public/projects${query}`);
    if (res.success && res.data) {
      return res.data;
    }

    // Fallback to local data
    let filtered = [...fallbackProjects];
    if (category && category !== 'all') {
      filtered = filtered.filter(p => p.category?.toLowerCase() === category.toLowerCase());
    }
    if (featured) {
      filtered = filtered.filter(p => p.isFeatured || p.featured);
    }
    return filtered;
  },

  async getProjectBySlug(slug) {
    const res = await apiClient.get(`/public/projects/${slug}`);
    if (res.success && res.data) {
      return res.data;
    }
    return fallbackProjects.find(p => p.slug === slug || p.id === slug) || null;
  },
};

export default projectsService;
