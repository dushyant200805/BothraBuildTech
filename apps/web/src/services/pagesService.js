import apiClient from './apiClient';

const HOME_FALLBACK_PAGE = {
  id: 'page_1',
  title: 'Home Page',
  slug: 'home',
  full_path: '/',
  template: 'standard',
  status: 'published',
  sections: [
    {
      id: 'sec_home_hero',
      section_type: 'hero',
      label: 'Hero Banner',
      is_enabled: true,
      display_order: 1,
      section_data: {
        heading: 'BUILDING SPACES. SHAPING TOMORROW.',
        subheading: 'A construction & development brand',
        description: 'Thoughtful places begin with a clear vision. Discover the next chapter of Bothra Buildtech.',
        backgroundImage: '/city-office-skyline.jpg',
        buttonLabel: 'Explore projects',
        buttonUrl: '/projects',
        secondaryBtnLabel: 'Discover our story',
        secondaryBtnUrl: '/about-us',
        textAlign: 'left',
      },
    },
    {
      id: 'sec_home_intro',
      section_type: 'text_image',
      label: 'Introduction & Philosophy',
      is_enabled: true,
      display_order: 2,
      section_data: {
        heading: 'Good spaces start with good questions.',
        subheading: 'A considered beginning',
        content: 'Bothra Buildtech is a construction and real-estate development brand. Company history, capabilities and project information will be added here once approved details are available.',
        imageUrl: '/architecture-curved-white-facade.jpg',
        imagePlacement: 'right',
        buttonLabel: 'Discover more',
        buttonUrl: '/about-us',
        bgStyle: 'default',
      },
    },
    {
      id: 'sec_home_statement',
      section_type: 'cta',
      label: 'Approach Statement',
      is_enabled: true,
      display_order: 3,
      section_data: {
        heading: 'Place, purpose and possibility.',
        subheading: 'Our approach',
        description: 'We believe the built environment should feel considered at every scale. Our specific approach and services are being confirmed.',
        primaryBtnLabel: 'Read about our approach',
        primaryBtnUrl: '/about-us',
        bgTheme: 'indigo',
      },
    },
    {
      id: 'sec_home_projects',
      section_type: 'featured_projects',
      label: 'Selected Projects Portfolio',
      is_enabled: true,
      display_order: 4,
      section_data: {
        heading: 'Our projects',
        subheading: 'Selected work',
        subtitle: 'A look across completed, ongoing and upcoming developments. Project details are being verified before final publication.',
        count: 3,
        categoryFilter: 'all',
      },
    },
    {
      id: 'sec_home_process',
      section_type: 'timeline',
      label: 'Delivery Process Framework',
      is_enabled: true,
      display_order: 5,
      section_data: {
        heading: 'Thoughtful at every step.',
        subheading: 'From idea to place',
        description: 'A clear framework helps every decision feel connected. Company-specific processes are pending approval.',
        items: [
          { year: '01', title: 'Plan', description: 'Start with place, people and purpose.' },
          { year: '02', title: 'Build', description: 'Bring the vision into physical form.' },
          { year: '03', title: 'Deliver', description: 'Create a lasting sense of place.' },
        ],
      },
    },
    {
      id: 'sec_home_group',
      section_type: 'business_showcase',
      label: 'Group Ventures & Affiliates',
      is_enabled: true,
      display_order: 6,
      section_data: {
        heading: 'A broader point of view.',
        subheading: 'Business references',
        subtitle: 'The following names and official references were supplied for review. Their relationship to Bothra Buildtech has not been confirmed.',
        buttonLabel: 'View all business references',
        buttonUrl: '/other-businesses',
      },
    },
    {
      id: 'sec_home_faq',
      section_type: 'faq',
      label: 'FAQ Accordion',
      is_enabled: true,
      display_order: 7,
      section_data: {
        heading: 'Good to know.',
        subheading: 'A few answers',
        description: 'We’ll add company-specific answers as information is confirmed.',
        buttonLabel: 'Ask a question',
        buttonUrl: '/contact',
      },
    },
    {
      id: 'sec_home_testimonials',
      section_type: 'testimonials',
      label: 'Client Perspectives Marquee',
      is_enabled: true,
      display_order: 8,
      section_data: {
        heading: 'What Clients Say',
        subheading: 'Client Perspectives',
      },
    },
    {
      id: 'sec_home_cta',
      section_type: 'cta',
      label: 'Contact Band',
      is_enabled: true,
      display_order: 9,
      section_data: {
        heading: 'Let’s build what’s next.',
        subheading: 'Start a conversation',
        description: 'For project or company inquiries, reach out to our team.',
        primaryBtnLabel: 'Contact us',
        primaryBtnUrl: '/contact',
        backgroundImage: '/city-office-skyline.jpg',
        bgTheme: 'indigo',
      },
    },
  ],
};

const OFFLINE_PAGES = {
  '/': HOME_FALLBACK_PAGE,
  '/home': HOME_FALLBACK_PAGE,
  'home': HOME_FALLBACK_PAGE,
  '/our-infrastructure': {
    id: 1,
    title: 'Our Infrastructure',
    slug: 'our-infrastructure',
    full_path: '/our-infrastructure',
    template: 'standard',
    status: 'published',
    seo_title: 'Our Infrastructure | Bothra Buildtech',
    seo_description: 'State-of-the-art engineering standards, advanced mechanized construction, and regional logistics network.',
    sections: [
      {
        id: 1,
        section_type: 'hero',
        name: 'Infrastructure Hero',
        sort_order: 0,
        is_active: true,
        data: {
          title: 'World-Class Infrastructure',
          tagline: 'ENGINEERING EXCELLENCE',
          description: 'Constructing high-throughput industrial and logistics parks across India.',
          alignment: 'center',
          overlayOpacity: 40,
        },
      },
      {
        id: 2,
        section_type: 'text_image',
        name: 'Mechanized Delivery',
        sort_order: 1,
        is_active: true,
        data: {
          heading: 'Advanced Construction Technology',
          subheading: 'MECHANIZED & SCALABLE',
          content: 'Our engineering infrastructure utilizes heavy-capacity tower cranes, computerized batching plants, and precision surveying instrumentation to deliver zero-tolerance structural frameworks on schedule.',
          imagePosition: 'right',
          imageUrl: '/industrial-facility.webp',
        },
      },
    ],
  },
  '/sustainability': {
    id: 2,
    title: 'Sustainable Building Practices',
    slug: 'sustainability',
    full_path: '/sustainability',
    template: 'standard',
    status: 'published',
    seo_title: 'Sustainability & ESG | Bothra Buildtech',
    seo_description: 'Green building initiatives, solar integration, and low-carbon construction methodology.',
    sections: [
      {
        id: 10,
        section_type: 'hero',
        name: 'Sustainability Hero',
        sort_order: 0,
        is_active: true,
        data: {
          title: 'Sustainable Infrastructure',
          tagline: 'GREEN DEVELOPMENT',
          description: 'Building the next generation of eco-certified industrial spaces with zero-carbon objectives.',
          alignment: 'center',
          overlayOpacity: 50,
        },
      },
      {
        id: 11,
        section_type: 'statistics',
        name: 'Impact Numbers',
        sort_order: 1,
        is_active: true,
        data: {
          heading: 'Our Sustainability Footprint',
          stats: [
            { number: '45%', label: 'Energy Reduction', description: 'Through high-performance insulation & rooftop solar arrays' },
            { number: '100%', label: 'Water Recycling', description: 'Zero liquid discharge across all master-planned industrial parks' },
            { number: 'IGBC', label: 'Platinum Ready', description: 'Certified environmental design standards for logistics facilities' },
          ],
        },
      },
    ],
  },
};

export const pagesService = {
  async getPageBySlug(slug) {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('bothra_admin_pages');
        if (stored) {
          const list = JSON.parse(stored);
          const found = list.find((p) => p.slug === slug || (slug === 'home' && (p.path === '/' || p.id === 'page_1')));
          if (found) return { success: true, data: found };
        }
      } catch {}
    }
    const res = await apiClient.get(`/public/pages/${slug}`);
    if (res.success && res.data) return res;
    if (OFFLINE_PAGES[`/${slug}`] || OFFLINE_PAGES[slug]) {
      return { success: true, data: OFFLINE_PAGES[`/${slug}`] || OFFLINE_PAGES[slug] };
    }
    return res;
  },

  async resolvePageByPath(path) {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('bothra_admin_pages');
        if (stored) {
          const list = JSON.parse(stored);
          const found = list.find((p) => p.path === path || (path === '/' && (p.slug === 'home' || p.id === 'page_1')));
          if (found) return { success: true, data: found };
        }
      } catch {}
    }
    const cleanPath = encodeURIComponent(path);
    const res = await apiClient.get(`/public/pages/resolve?path=${cleanPath}`);
    if (res.success && res.data) return res;
    if (OFFLINE_PAGES[path]) {
      return { success: true, data: OFFLINE_PAGES[path] };
    }
    return res;
  },

  async getPreview(token) {
    const res = await apiClient.get(`/public/preview/${token}`);
    return res;
  },
};

export default pagesService;
