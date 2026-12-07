/**
 * Bothra Buildtech CMS - Section Type Definitions and Validation Schemas
 */

export const SECTION_TYPES = {
  HERO: 'hero',
  TEXT_IMAGE: 'text_image',
  FULL_IMAGE: 'full_image',
  RICH_TEXT: 'rich_text',
  STATISTICS: 'statistics',
  FEATURED_PROJECTS: 'featured_projects',
  PROJECT_GRID: 'project_grid',
  PROJECT_CAROUSEL: 'project_carousel',
  GROUP_COMPANIES: 'group_companies',
  FOUNDERS: 'founders',
  BUSINESS_SHOWCASE: 'business_showcase',
  TESTIMONIALS: 'testimonials',
  FAQ: 'faq',
  CTA: 'cta',
  IMAGE_GALLERY: 'image_gallery',
  VIDEO: 'video',
  TIMELINE: 'timeline',
  CONTACT_INFO: 'contact_info',
  CONTACT_FORM: 'contact_form',
  SPACER: 'spacer',
  LOGO_SHOWCASE: 'logo_showcase',
};

export const SECTION_DEFINITIONS = [
  {
    type: SECTION_TYPES.HERO,
    label: 'Hero Section',
    description: 'Impactful full-screen or prominent hero header with title, subtitle, and CTA.',
    defaultData: {
      heading: 'Building Tomorrow, Today',
      subheading: 'Welcome to Bothra Buildtech',
      description: 'Engineering excellence and sustainable real-estate developments across Eastern India.',
      backgroundImage: '/residential-project.webp',
      buttonLabel: 'Explore Projects',
      buttonUrl: '/projects',
      textAlign: 'left', // left, center
      overlayStyle: 'dark', // dark, gradient, light, none
      heightPreset: 'screen', // screen, large, medium
    },
  },
  {
    type: SECTION_TYPES.TEXT_IMAGE,
    label: 'Text and Image Section',
    description: 'Two-column layout balancing descriptive prose with high-resolution imagery.',
    defaultData: {
      heading: 'Crafting Lasting Legacies',
      content: 'Every project is anchored in precision planning, high-grade structural integrity, and architectural balance.',
      imageUrl: '/commercial-complex.webp',
      imagePlacement: 'right', // left, right
      buttonLabel: 'Read More',
      buttonUrl: '/about-us',
      bgStyle: 'default', // default, alt, indigo
    },
  },
  {
    type: SECTION_TYPES.FULL_IMAGE,
    label: 'Full-Width Image Section',
    description: 'Immersive edge-to-edge photography banner with optional caption.',
    defaultData: {
      imageUrl: '/tea-garden-visitor.webp',
      caption: 'Sustainable development integrated with natural topography.',
      overlayText: '',
      aspectRatio: '21/9', // 16/9, 21/9, auto
    },
  },
  {
    type: SECTION_TYPES.RICH_TEXT,
    label: 'Rich Text Section',
    description: 'Formatted editorial content with headings, paragraphs, and lists.',
    defaultData: {
      heading: '',
      content: 'We adhere to the highest benchmark of engineering standards...',
      maxWidth: 'prose', // prose, full, compact
      align: 'left',
    },
  },
  {
    type: SECTION_TYPES.STATISTICS,
    label: 'Statistics Section',
    description: 'Highlighted numeric achievements and key metrics in grid format.',
    defaultData: {
      heading: 'Our Impact in Numbers',
      stats: [
        { number: '35', suffix: '+', label: 'Years of Trust' },
        { number: '1.2', suffix: 'M', label: 'Sq. Ft. Delivered' },
        { number: '18', suffix: '+', label: 'Landmark Projects' },
        { number: '100', suffix: '%', label: 'On-Time Completion' },
      ],
    },
  },
  {
    type: SECTION_TYPES.FEATURED_PROJECTS,
    label: 'Featured Projects Section',
    description: 'Showcase curated flagship projects directly from the projects repository.',
    defaultData: {
      heading: 'Flagship Developments',
      subtitle: 'A selection of our landmark residential and commercial spaces.',
      count: 3,
      categoryFilter: 'all', // all, completed, ongoing, upcoming
      featuredOnly: true,
      layout: 'grid', // grid, carousel
    },
  },
  {
    type: SECTION_TYPES.PROJECT_GRID,
    label: 'Project Grid Section',
    description: 'Complete multi-column display of projects with category tabs.',
    defaultData: {
      heading: 'Our Portfolio',
      categoryFilter: 'all',
      columns: 3,
    },
  },
  {
    type: SECTION_TYPES.PROJECT_CAROUSEL,
    label: 'Project Carousel Section',
    description: 'Horizontal sliding showcase of project highlights.',
    defaultData: {
      heading: 'Featured Properties',
      autoPlay: false,
    },
  },
  {
    type: SECTION_TYPES.GROUP_COMPANIES,
    label: 'Group Companies Section',
    description: 'Showcase the subsidiaries and allied ventures under Bothra Group.',
    defaultData: {
      heading: 'The Bothra Group',
      subtitle: 'Diversified industrial presence spanning tea cultivation, logistics, and infrastructure.',
    },
  },
  {
    type: SECTION_TYPES.FOUNDERS,
    label: 'Founders Section',
    description: 'Executive profiles, leadership vision, and directorial leadership.',
    defaultData: {
      heading: 'Leadership & Vision',
      subtitle: 'Decades of entrepreneurial heritage and dedication to ethical infrastructure.',
    },
  },
  {
    type: SECTION_TYPES.BUSINESS_SHOWCASE,
    label: 'Business Showcase Section',
    description: 'Highlight other business sectors and subsidiaries.',
    defaultData: {
      heading: 'Diversified Enterprises',
      subtitle: 'From tea estates to modern logistics hubs.',
    },
  },
  {
    type: SECTION_TYPES.TESTIMONIALS,
    label: 'Testimonials Section',
    description: 'Client quotes, buyer reviews, and institutional feedback.',
    defaultData: {
      heading: 'What Clients Say',
      style: 'marquee', // marquee, grid, cards
    },
  },
  {
    type: SECTION_TYPES.FAQ,
    label: 'FAQ Section',
    description: 'Interactive collapsible accordion addressing common buyer inquiries.',
    defaultData: {
      heading: 'Frequently Asked Questions',
      category: 'General',
    },
  },
  {
    type: SECTION_TYPES.CTA,
    label: 'Call-to-Action Section',
    description: 'Prominent high-conversion banner encouraging visitor action.',
    defaultData: {
      heading: 'Ready to build your next landmark?',
      description: 'Speak with our infrastructure consultants and property specialists today.',
      primaryBtnLabel: 'Contact Us',
      primaryBtnUrl: '/contact',
      secondaryBtnLabel: 'View Portfolio',
      secondaryBtnUrl: '/projects',
      bgTheme: 'indigo', // indigo, sandstone, dark
    },
  },
  {
    type: SECTION_TYPES.IMAGE_GALLERY,
    label: 'Image Gallery Section',
    description: 'Curated photo grid with lightbox inspection capability.',
    defaultData: {
      heading: 'Visual Retrospective',
      columns: 3,
      images: [],
    },
  },
  {
    type: SECTION_TYPES.VIDEO,
    label: 'Video Section',
    description: 'Embedded video player or cinematic background reel.',
    defaultData: {
      heading: 'Aerial Site Tour',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      posterImage: '/residential-project.webp',
      autoplay: false,
      aspectRatio: '16/9',
    },
  },
  {
    type: SECTION_TYPES.TIMELINE,
    label: 'Timeline Section',
    description: 'Chronological progression of company milestones and foundation.',
    defaultData: {
      heading: 'Our Journey',
      items: [
        { year: '1988', title: 'Foundation', description: 'Established initial civil construction roots.' },
        { year: '2004', title: 'Commercial Expansion', description: 'Delivered landmark commercial towers.' },
        { year: '2016', title: 'Modern Urban Living', description: 'Launched flagship residential communities.' },
        { year: '2026', title: 'Sustainable Infrastructure', description: 'Adopting net-zero and smart construction technologies.' },
      ],
    },
  },
  {
    type: SECTION_TYPES.CONTACT_INFO,
    label: 'Contact Information Section',
    description: 'Corporate headquarters, contact numbers, email, and location maps.',
    defaultData: {
      heading: 'Get In Touch',
      address: 'Bothra Towers, Sevoke Road, Siliguri, West Bengal 734001',
      phone: '+91 353 250 0000',
      email: 'info@bothrabuildtech.com',
      workingHours: 'Mon - Sat: 9:30 AM - 6:30 PM',
      mapUrl: '',
    },
  },
  {
    type: SECTION_TYPES.CONTACT_FORM,
    label: 'Contact Form Section',
    description: 'Secure validated inquiry form directly submitting to backend API.',
    defaultData: {
      heading: 'Send Us An Inquiry',
      description: 'Our client relations team responds within one business day.',
      submitLabel: 'Submit Inquiry',
      recipientEmail: 'inquiries@bothrabuildtech.com',
    },
  },
  {
    type: SECTION_TYPES.SPACER,
    label: 'Spacer / Divider Section',
    description: 'Clean spatial separator with optional visual rule.',
    defaultData: {
      height: 'md', // sm, md, lg, xl
      showDivider: true,
      dividerStyle: 'solid', // solid, dashed, muted
    },
  },
  {
    type: SECTION_TYPES.LOGO_SHOWCASE,
    label: 'Logo Showcase & Partner Grid',
    description: 'Continuous marquee or responsive grid showcasing partner, client, accreditation, or brand logos.',
    defaultData: {
      heading: 'Industry Alliances, Accreditations & Client Partners',
      subheading: 'Verified Standards & Guild Partners',
      description: 'Engineering landmarks developed in compliance with world-class environmental, safety, and structural benchmarks.',
      layoutStyle: 'marquee', // marquee, grid
      speed: 'normal',
      logos: [
        { id: 'logo_igbc', name: 'IGBC Green Building', subtitle: 'Platinum Certification Partner', imageUrl: '/favicon.svg', link: '#' },
        { id: 'logo_credai', name: 'CREDAI Rajasthan', subtitle: 'Apex Real Estate Guild Member', imageUrl: '/favicon.svg', link: '#' },
        { id: 'logo_leed', name: 'LEED Certified', subtitle: 'Gold Rating Sustainable Standard', imageUrl: '/favicon.svg', link: '#' },
        { id: 'logo_iso', name: 'ISO 9001:2015', subtitle: 'Structural Quality Management', imageUrl: '/favicon.svg', link: '#' },
        { id: 'logo_rera', name: 'RERA Rajasthan', subtitle: 'Verified Infrastructure Compliance', imageUrl: '/favicon.svg', link: '#' },
        { id: 'logo_bothra_intl', name: 'Bothra International', subtitle: 'Global Agro & EPC Alliance', imageUrl: '/favicon.svg', link: '#' },
      ],
    },
  },
];

export const PAGE_TEMPLATES = [
  {
    key: 'standard',
    name: 'Standard Content Page',
    description: 'Flexible section-based page suitable for any general content.',
    allowedSections: Object.values(SECTION_TYPES),
  },
  {
    key: 'about',
    name: 'About Us Page',
    description: 'Company heritage, ethos, milestones, and corporate values.',
    allowedSections: [
      SECTION_TYPES.HERO,
      SECTION_TYPES.TEXT_IMAGE,
      SECTION_TYPES.STATISTICS,
      SECTION_TYPES.TIMELINE,
      SECTION_TYPES.GROUP_COMPANIES,
      SECTION_TYPES.FOUNDERS,
      SECTION_TYPES.LOGO_SHOWCASE,
      SECTION_TYPES.CTA,
    ],
  },
  {
    key: 'projects',
    name: 'Projects Listing Page',
    description: 'Portfolio overview with dynamic filters and category views.',
    allowedSections: [
      SECTION_TYPES.HERO,
      SECTION_TYPES.FEATURED_PROJECTS,
      SECTION_TYPES.PROJECT_GRID,
      SECTION_TYPES.CTA,
    ],
  },
  {
    key: 'leadership',
    name: 'Leadership & Founders Page',
    description: 'Dedicated executive profiles and founding directors.',
    allowedSections: [
      SECTION_TYPES.HERO,
      SECTION_TYPES.FOUNDERS,
      SECTION_TYPES.RICH_TEXT,
      SECTION_TYPES.CTA,
    ],
  },
  {
    key: 'businesses',
    name: 'Group Businesses Page',
    description: 'Allied commercial operations across the corporate conglomerate.',
    allowedSections: [
      SECTION_TYPES.HERO,
      SECTION_TYPES.GROUP_COMPANIES,
      SECTION_TYPES.BUSINESS_SHOWCASE,
      SECTION_TYPES.CTA,
    ],
  },
  {
    key: 'contact',
    name: 'Contact Page',
    description: 'Office locations, interactive inquiries, and emergency contacts.',
    allowedSections: [
      SECTION_TYPES.HERO,
      SECTION_TYPES.CONTACT_INFO,
      SECTION_TYPES.CONTACT_FORM,
      SECTION_TYPES.FAQ,
    ],
  },
  {
    key: 'landing',
    name: 'Landing Page',
    description: 'High-conversion promotion page with focused call-to-actions.',
    allowedSections: [
      SECTION_TYPES.HERO,
      SECTION_TYPES.STATISTICS,
      SECTION_TYPES.TEXT_IMAGE,
      SECTION_TYPES.FEATURED_PROJECTS,
      SECTION_TYPES.TESTIMONIALS,
      SECTION_TYPES.CTA,
    ],
  },
];

export const RESERVED_ROUTES = [
  'admin',
  'api',
  'login',
  'logout',
  'projects',
  'founders',
  'businesses',
  'contact',
  'about-us',
  'legal',
  'dashboard',
  'storage',
  'assets',
  'media',
  'sitemap.xml',
  'robots.txt',
];

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  EDITOR: 'editor',
  VIEWER: 'viewer',
};

export const PERMISSIONS = {
  PAGES_VIEW: 'pages.view',
  PAGES_CREATE: 'pages.create',
  PAGES_EDIT: 'pages.edit',
  PAGES_PUBLISH: 'pages.publish',
  PAGES_ARCHIVE: 'pages.archive',
  PAGES_DELETE: 'pages.delete',
  NAVIGATION_MANAGE: 'navigation.manage',
  PROJECTS_MANAGE: 'projects.manage',
  COMPANIES_MANAGE: 'companies.manage',
  FOUNDERS_MANAGE: 'founders.manage',
  BUSINESSES_MANAGE: 'businesses.manage',
  TESTIMONIALS_MANAGE: 'testimonials.manage',
  FAQS_MANAGE: 'faqs.manage',
  INQUIRIES_MANAGE: 'inquiries.manage',
  MEDIA_MANAGE: 'media.manage',
  CONTENT_MANAGE: 'content.manage',
  USERS_MANAGE: 'users.manage',
  SETTINGS_MANAGE: 'settings.manage',
  LOGS_VIEW: 'logs.view',
};
