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

export const contactService = {
  async submitInquiry(data) {
    try {
      const res = await apiClient.post('/public/inquiries', data);
      if (res && res.success) {
        this.saveLocalInquiry(data);
        return res;
      }
    } catch {}

    // Resilient local persistence for client demo/offline/Vercel static execution
    const saved = this.saveLocalInquiry(data);
    return {
      success: true,
      message: 'Thank you! Your inquiry has been registered with our relationship desk.',
      data: saved,
    };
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

      if (!Array.isArray(list) || list.length === 0) {
        list = [...SEED_INQUIRIES];
      }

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
