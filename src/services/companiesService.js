import apiClient from './apiClient';
import { founders as fallbackFounders } from '../data/founders';
import { groupBusinesses as fallbackBusinesses } from '../data/groupBusinesses';
import { testimonialSamples } from '../data/testimonials';
import { faqItems } from '../data/faq';

export const companiesService = {
  async getGroupCompanies() {
    const res = await apiClient.get('/public/group-companies');
    if (res.success && res.data) return res.data;
    return fallbackBusinesses.map((b, i) => ({ id: i + 1, name: b.name, description: b.description }));
  },

  async getFounders() {
    const res = await apiClient.get('/public/founders');
    if (res.success && res.data) return res.data;
    return fallbackFounders;
  },

  async getBusinesses() {
    const res = await apiClient.get('/public/businesses');
    if (res.success && res.data) return res.data;
    return fallbackBusinesses;
  },

  async getTestimonials() {
    const res = await apiClient.get('/public/testimonials');
    if (res.success && res.data) return res.data;
    return testimonialSamples.map(t => ({
      author_name: t.name,
      role: t.role,
      content: t.quote,
      rating: t.rating,
      project_tag: t.project,
    }));
  },

  async getFaqs() {
    const res = await apiClient.get('/public/faqs');
    if (res.success && res.data) return res.data;
    return faqItems.map(([q, a]) => ({ question: q, answer: a, category: 'General' }));
  },
};

export default companiesService;
