import apiClient from './apiClient';

const OFFLINE_PAGES = {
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
    const res = await apiClient.get(`/public/pages/${slug}`);
    if (res.isNetworkError && OFFLINE_PAGES[`/${slug}`]) {
      return { success: true, data: OFFLINE_PAGES[`/${slug}`] };
    }
    return res;
  },

  async resolvePageByPath(path) {
    const cleanPath = encodeURIComponent(path);
    const res = await apiClient.get(`/public/pages/resolve?path=${cleanPath}`);
    if (res.isNetworkError && OFFLINE_PAGES[path]) {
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
