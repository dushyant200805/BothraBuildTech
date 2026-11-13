import apiClient from './apiClient';

export const contactService = {
  async submitInquiry(data) {
    const res = await apiClient.post('/public/inquiries', data);
    return res;
  },
};

export default contactService;
