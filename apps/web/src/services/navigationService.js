import apiClient from './apiClient';

const FALLBACK_MENUS = {
  main: {
    items: [
      { id: 1, label: 'Home', url: '/', destination_type: 'internal_route' },
      { id: 2, label: 'About Us', url: '/about-us', destination_type: 'internal_route' },
      { id: 3, label: 'Projects', url: '/projects', destination_type: 'internal_route' },
      { id: 4, label: 'Our Infrastructure', url: '/our-infrastructure', destination_type: 'cms_page' },
      { id: 5, label: 'Founders', url: '/founders', destination_type: 'internal_route' },
      { id: 6, label: 'Group Businesses', url: '/businesses', destination_type: 'internal_route' },
      { id: 7, label: 'Contact', url: '/contact', destination_type: 'internal_route' },
    ],
  },
  footer: {
    items: [
      { id: 1, label: 'About Bothra Group', url: '/about-us' },
      { id: 2, label: 'Featured Portfolio', url: '/projects' },
      { id: 3, label: 'Our Infrastructure', url: '/our-infrastructure' },
      { id: 4, label: 'Sustainable Building', url: '/sustainability' },
      { id: 5, label: 'Legal & Terms', url: '/legal' },
      { id: 6, label: 'Contact Us', url: '/contact' },
    ],
  },
};

export const navigationService = {
  async getMenu(menuKey = 'main') {
    const res = await apiClient.get(`/public/navigation/${menuKey}`);
    if (res.success && res.data) {
      return res.data;
    }
    // Return fallback menu if backend is offline or menu not yet configured
    return FALLBACK_MENUS[menuKey] || { items: [] };
  },
};

export default navigationService;
