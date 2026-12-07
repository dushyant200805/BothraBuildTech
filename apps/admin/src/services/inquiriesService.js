import apiClient from './apiClient';

export const SEED_INQUIRIES = [];

const FAKE_IDS = new Set(['inq_101', 'inq_102', 'inq_103', 'inq_104', 'inq_105', 'inq_106']);
const STORAGE_KEY = 'bothra_admin_inquiries';

function getStoredInquiries() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const genuine = parsed.filter((item) => !FAKE_IDS.has(String(item.id)));
        if (genuine.length !== parsed.length) {
          saveStoredInquiries(genuine);
        }
        return genuine;
      }
    }
  } catch {}
  return [];
}

function saveStoredInquiries(items) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(
      new CustomEvent('bothra_cms_update', {
        detail: { key: 'inquiries', items },
      })
    );
  } catch (err) {
    console.error('Failed to save inquiries to localStorage:', err);
  }
}

export const inquiriesService = {
  async getInquiries(params = {}) {
    let list = [];
    try {
      const res = await apiClient.get('/admin/inquiries', { params });
      if (res && res.success && Array.isArray(res.data)) {
        list = res.data.filter((item) => !FAKE_IDS.has(String(item.id)));
      }
    } catch {}

    const localList = getStoredInquiries();
    const sourceList = list.length > 0 ? list : localList;
    let filtered = [...sourceList];

    if (params.status && params.status !== 'all') {
      filtered = filtered.filter((item) => item.status === params.status);
    }

    if (params.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          (item.name || '').toLowerCase().includes(q) ||
          (item.company || '').toLowerCase().includes(q) ||
          (item.email || '').toLowerCase().includes(q) ||
          (item.phone || '').toLowerCase().includes(q) ||
          (item.subject || '').toLowerCase().includes(q) ||
          (item.message || '').toLowerCase().includes(q) ||
          (item.project || '').toLowerCase().includes(q)
      );
    }

    return {
      success: true,
      data: filtered,
      total: filtered.length,
      counts: {
        all: localList.length,
        new: localList.filter((i) => i.status === 'new').length,
        in_discussion: localList.filter((i) => i.status === 'in_discussion').length,
        contacted: localList.filter((i) => i.status === 'contacted').length,
        converted: localList.filter((i) => i.status === 'converted').length,
        archived: localList.filter((i) => i.status === 'archived').length,
      },
    };
  },

  async getInquiryById(id) {
    const list = getStoredInquiries();
    const found = list.find((i) => String(i.id) === String(id));
    if (found) return { success: true, data: found };
    return { success: false, message: 'Inquiry not found' };
  },

  async updateInquiryStatus(id, newStatus) {
    const list = getStoredInquiries();
    const idx = list.findIndex((i) => String(i.id) === String(id));
    if (idx === -1) return { success: false, message: 'Inquiry not found' };

    list[idx] = {
      ...list[idx],
      status: newStatus,
      updatedAt: new Date().toISOString(),
    };

    saveStoredInquiries(list);
    return { success: true, data: list[idx] };
  },

  async addNote(id, noteText, author = 'Administrator') {
    const list = getStoredInquiries();
    const idx = list.findIndex((i) => String(i.id) === String(id));
    if (idx === -1) return { success: false, message: 'Inquiry not found' };

    const notes = Array.isArray(list[idx].notes) ? [...list[idx].notes] : [];
    const newNote = {
      id: `note_${Date.now()}`,
      author,
      text: noteText,
      createdAt: new Date().toISOString(),
    };
    notes.unshift(newNote);

    list[idx] = {
      ...list[idx],
      notes,
      updatedAt: new Date().toISOString(),
    };

    saveStoredInquiries(list);
    return { success: true, data: list[idx] };
  },

  async createInquiry(inquiryData) {
    const list = getStoredInquiries();
    const newInquiry = {
      id: `inq_${Date.now()}`,
      status: 'new',
      createdAt: new Date().toISOString(),
      notes: [],
      ...inquiryData,
    };
    list.unshift(newInquiry);
    saveStoredInquiries(list);
    return { success: true, data: newInquiry };
  },

  async deleteInquiry(id) {
    const list = getStoredInquiries();
    const filtered = list.filter((i) => String(i.id) !== String(id));
    saveStoredInquiries(filtered);
    return { success: true };
  },

  async clearAllInquiries() {
    try {
      await apiClient.delete('/admin/inquiries');
    } catch {}
    saveStoredInquiries([]);
    return { success: true };
  },

  exportToCsv(inquiries) {
    if (!inquiries || inquiries.length === 0) return;
    const headers = ['ID', 'Date', 'Name', 'Company', 'Email', 'Phone', 'Project Type', 'Budget', 'Location', 'Subject', 'Status', 'Source', 'Message'];
    const rows = inquiries.map((i) => [
      i.id,
      new Date(i.createdAt).toLocaleString(),
      `"${(i.name || '').replace(/"/g, '""')}"`,
      `"${(i.company || '').replace(/"/g, '""')}"`,
      i.email || '',
      i.phone || '',
      `"${(i.project || '').replace(/"/g, '""')}"`,
      `"${(i.budget || '').replace(/"/g, '""')}"`,
      `"${(i.location || '').replace(/"/g, '""')}"`,
      `"${(i.subject || '').replace(/"/g, '""')}"`,
      i.status || 'new',
      `"${(i.source || '').replace(/"/g, '""')}"`,
      `"${(i.message || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `bothra-client-inquiries-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};

export default inquiriesService;
