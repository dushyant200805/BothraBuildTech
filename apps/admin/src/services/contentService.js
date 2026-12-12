import apiClient from './apiClient';

export const projectsService = {
  getProjects: (params) => apiClient.get(`/admin/projects?${new URLSearchParams(params)}`),
  getProject: (id) => apiClient.get(`/admin/projects/${id}`),
  createProject: (data) => apiClient.post('/admin/projects', data),
  updateProject: (id, data) => apiClient.put(`/admin/projects/${id}`, data),
  deleteProject: (id) => apiClient.delete(`/admin/projects/${id}`),
};

export const mediaService = {
  getMedia: (params) => apiClient.get(`/admin/media?${new URLSearchParams(params)}`),
  uploadMedia: (formData) => apiClient.post('/admin/media', formData),
  updateMedia: (id, data) => apiClient.put(`/admin/media/${id}`, data),
  deleteMedia: (id) => apiClient.delete(`/admin/media/${id}`),
};

export const usersService = {
  getUsers: () => apiClient.get('/admin/users'),
  createUser: (data) => apiClient.post('/admin/users', data),
  updateUser: (id, data) => apiClient.put(`/admin/users/${id}`, data),
  deleteUser: (id) => apiClient.delete(`/admin/users/${id}`),
};

export const contentService = {
  getCompanies: () => apiClient.get('/admin/group-companies'),
  saveCompany: (data, id) => id ? apiClient.put(`/admin/group-companies/${id}`, data) : apiClient.post('/admin/group-companies', data),
  deleteCompany: (id) => apiClient.delete(`/admin/group-companies/${id}`),

  getFounders: () => apiClient.get('/admin/founders'),
  saveFounder: (data, id) => id ? apiClient.put(`/admin/founders/${id}`, data) : apiClient.post('/admin/founders', data),
  deleteFounder: (id) => apiClient.delete(`/admin/founders/${id}`),

  getBusinesses: () => apiClient.get('/admin/businesses'),
  saveBusiness: (data, id) => id ? apiClient.put(`/admin/businesses/${id}`, data) : apiClient.post('/admin/businesses', data),
  deleteBusiness: (id) => apiClient.delete(`/admin/businesses/${id}`),

  getTestimonials: () => apiClient.get('/admin/testimonials'),
  saveTestimonial: (data, id) => id ? apiClient.put(`/admin/testimonials/${id}`, data) : apiClient.post('/admin/testimonials', data),
  deleteTestimonial: (id) => apiClient.delete(`/admin/testimonials/${id}`),

  getFaqs: () => apiClient.get('/admin/faqs'),
  saveFaq: (data, id) => id ? apiClient.put(`/admin/faqs/${id}`, data) : apiClient.post('/admin/faqs', data),
  deleteFaq: (id) => apiClient.delete(`/admin/faqs/${id}`),

  getInquiries: (params) => apiClient.get(`/admin/inquiries?${new URLSearchParams(params)}`),
  getInquiry: (id) => apiClient.get(`/admin/inquiries/${id}`),
  updateInquiry: (id, data) => apiClient.put(`/admin/inquiries/${id}`, data),
  deleteInquiry: (id) => apiClient.delete(`/admin/inquiries/${id}`),

  getWebsiteContent: () => apiClient.get('/admin/content'),
  updateWebsiteContent: (key, value) => apiClient.put(`/admin/content/${key}`, { value }),

  getActivityLogs: (params) => apiClient.get(`/admin/activity-logs?${new URLSearchParams(params)}`),
};

export const websiteContentService = {
  getAll: () => apiClient.get('/admin/content'),
  getContent: () => apiClient.get('/admin/content'),
  update: (key, data) => apiClient.put(`/admin/content/${key}`, typeof data === 'object' && data !== null && 'value' in data ? data : { value: data }),
  updateContent: (key, value) => apiClient.put(`/admin/content/${key}`, { value }),
};
