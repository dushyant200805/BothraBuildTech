import apiClient from './apiClient';

export const SEED_INQUIRIES = [];
const FAKE_IDS = new Set(['inq_101', 'inq_102', 'inq_103', 'inq_104', 'inq_105', 'inq_106']);

export const contactService = {
  async submitInquiry(data) {
    try {
      const res = await apiClient.post('/public/inquiries', data);
      if (res && res.success) {
        this.saveLocalInquiry(data);
        return res;
      }
    } catch {
      this.saveLocalInquiry(data);
      return {
        success: false,
        offline: true,
        message: 'Our server is currently unreachable. Your inquiry has been saved locally and will be submitted when connectivity is restored. Please try again later or contact us directly.',
      };
    }
  },

  saveLocalInquiry(data) {
    if (typeof window === 'undefined') return null;
    try {
      const STORAGE_KEY = 'bothra_admin_inquiries';
      const raw = localStorage.getItem(STORAGE_KEY);
      let list = [];
      try {
        list = raw ? JSON.parse(raw) : [];
      } catch {
        list = [];
      }

      list = Array.isArray(list) ? list.filter((i) => !FAKE_IDS.has(String(i.id))) : [];

      const newInquiry = {
        id: `inq_${Date.now()}`,
        name: data.name || 'Website Visitor',
        company: data.company || 'Private Client',
        email: data.email || '',
        phone: data.phone || '',
        subject: data.subject || `${data.project || 'Website Inquiry'} from ${data.name || 'Visitor'}`,
        message: data.message || '',
        project: data.project || data.interest || data.category || 'General Inquiry',
        budget: data.budget || 'To be discussed',
        location: data.location || 'Rajasthan / NCR',
        source: data.source || window.location.pathname || '/contact',
        status: 'new',
        createdAt: new Date().toISOString(),
        notes: [
          {
            id: `note_${Date.now()}`,
            author: 'Website Form',
            text: `Submitted directly from website (${window.location.pathname}).`,
            createdAt: new Date().toISOString(),
          },
        ],
      };

      list.unshift(newInquiry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      window.dispatchEvent(
        new CustomEvent('bothra_cms_update', {
          detail: { key: 'inquiries', item: newInquiry },
        })
      );
      return newInquiry;
    } catch (err) {
      console.error('Failed to save inquiry to localStorage:', err);
      return null;
    }
  },
};

export default contactService;
