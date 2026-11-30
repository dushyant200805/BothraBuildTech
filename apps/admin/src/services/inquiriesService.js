import apiClient from './apiClient';

export const SEED_INQUIRIES = [
  {
    id: 'inq_101',
    name: 'Rajesh Bothra',
    company: 'Apex Logistics Parks Pvt Ltd',
    email: 'rajesh.bothra@apexlogistics.in',
    phone: '+91 98290 12345',
    subject: 'Commercial & Industrial Development In Jaipur Phase-2',
    message: 'We are looking to develop a 45,000 sq.ft warehousing and logistics hub near Jaipur ring road. We would like to consult with Mr. Dushyant Bothra and the architectural team regarding turnkey execution and structural engineering.',
    project: 'Commercial & Industrial',
    budget: '₹12 - 15 Crores',
    location: 'Jaipur, Rajasthan',
    source: 'Contact Us Page (/contact)',
    status: 'new',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    notes: [
      {
        id: 'note_1',
        author: 'System',
        text: 'Received via main website contact form.',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: 'inq_102',
    name: 'Vikramaditya Rathore',
    company: 'Heritage Luxury Resorts',
    email: 'v.rathore@heritagevillas.com',
    phone: '+91 94140 88765',
    subject: 'Turnkey Construction of 12 Heritage Luxury Cottages',
    message: 'Looking for top-tier civil construction and authentic Rajasthani sandstone craftsmanship for our eco-resort property in Udaipur. Please share project portfolio and arrange an initial meeting.',
    project: 'Residential & Hospitality',
    budget: '₹8 - 10 Crores',
    location: 'Udaipur, Rajasthan',
    source: 'Projects Portfolio (/projects)',
    status: 'in_discussion',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    notes: [
      {
        id: 'note_2',
        author: 'Dushyant Bothra',
        text: 'Shared project catalogue and sandstone specifications. Meeting scheduled for 2nd Dec.',
        createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: 'inq_103',
    name: 'Sunita Kothari',
    company: 'Kothari Enterprises',
    email: 'sunita@kotharigroup.org',
    phone: '+91 98450 34211',
    subject: 'Corporate Office Tower Interior & Structural Finishing',
    message: 'Need structural finishing, modern curtain glass facade, and MEP contracting for our 6-story headquarters building in C-Scheme, Jaipur.',
    project: 'Commercial Complex',
    budget: '₹5 - 7 Crores',
    location: 'C-Scheme, Jaipur',
    source: 'WhatsApp Referral',
    status: 'contacted',
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    notes: [
      {
        id: 'note_3',
        author: 'Admin Desk',
        text: 'Initial call completed with project director. Site inspection scheduled.',
        createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: 'inq_104',
    name: 'Anil Agarwal',
    company: 'Emirates Realty & Investments',
    email: 'anil.agarwal@emiratesinvest.ae',
    phone: '+971 50 891 2340',
    subject: 'Joint Development Venture for Mixed-Use Land Parcel',
    message: 'Interested in joint venture residential / commercial development projects in Rajasthan. Would like to review feasibility and audited track record with executive leadership.',
    project: 'Joint Venture / Investment',
    budget: '₹25+ Crores',
    location: 'Dubai / Rajasthan',
    source: 'Founders & Leadership (/about-us/founders)',
    status: 'new',
    createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    notes: [
      {
        id: 'note_4',
        author: 'System',
        text: 'High-value NRI consultation requested via Founders page.',
        createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: 'inq_105',
    name: 'Dr. Mahendra Sharma',
    company: 'Rajasthan Health & Education Foundation',
    email: 'm.sharma@healthsciences.edu.in',
    phone: '+91 97845 61230',
    subject: 'Medical Campus Wing Expansion Construction',
    message: 'Tender inquiry for construction of new 300-bed hospital block and laboratory wing. Requesting technical pre-qualification documents.',
    project: 'Institutional Infrastructure',
    budget: '₹18 Crores',
    location: 'Jodhpur, Rajasthan',
    source: 'Contact Us Page (/contact)',
    status: 'converted',
    createdAt: new Date(Date.now() - 120 * 60 * 60 * 1000).toISOString(),
    notes: [
      {
        id: 'note_5',
        author: 'Executive Office',
        text: 'Prequalification documents submitted and accepted. Formal contract drafting underway.',
        createdAt: new Date(Date.now() - 80 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: 'inq_106',
    name: 'Pooja Singhal',
    company: 'Individual Buyer',
    email: 'pooja.singhal@gmail.com',
    phone: '+91 98292 77410',
    subject: 'Royal Palms Luxury Villa Inquiry',
    message: 'Inquiring about 4-BHK duplex villa availability and expected possession timeline at Royal Palms Jaipur.',
    project: 'Residential Villas',
    budget: '₹3.5 Crores',
    location: 'Jaipur',
    source: 'Project Detail Page (/projects/royal-palms)',
    status: 'contacted',
    createdAt: new Date(Date.now() - 144 * 60 * 60 * 1000).toISOString(),
    notes: [
      {
        id: 'note_6',
        author: 'Sales Desk',
        text: 'Sent price sheet and floor layout via WhatsApp. Follow-up next Monday.',
        createdAt: new Date(Date.now() - 100 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
];

const STORAGE_KEY = 'bothra_admin_inquiries';

function getStoredInquiries() {
  if (typeof window === 'undefined') return SEED_INQUIRIES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {}
  saveStoredInquiries(SEED_INQUIRIES);
  return SEED_INQUIRIES;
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
    try {
      const res = await apiClient.get('/admin/inquiries', { params });
      if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
        return res;
      }
    } catch {}

    const localList = getStoredInquiries();
    let filtered = [...localList];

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
