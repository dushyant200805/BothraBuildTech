// Comprehensive, authentic CMS fallback dataset
// Preloaded with 100% real content from the live website for all 9 pages and 23 image assets.

export const SEED_MEDIA = [
  { id: 'med_1', title: 'City Office Skyline', url: '/city-office-skyline.jpg', category: 'Commercial', dimensions: '1920 × 1080', size: 57981, usedIn: 'Home Hero, Home Contact Band, Blog 1' },
  { id: 'med_2', title: 'Curved White Facade', url: '/architecture-curved-white-facade.jpg', category: 'Residential', dimensions: '1920 × 1280', size: 266496, usedIn: 'Home Intro, Bothra Residency' },
  { id: 'med_3', title: 'Geometric Architectural Facade', url: '/architecture-geometric-facade.jpg', category: 'Commercial', dimensions: '1200 × 800', size: 17383, usedIn: 'Home Group Preview, Blog 2' },
  { id: 'med_4', title: 'Minimalist Blue Building', url: '/architecture-minimal-blue-building.jpg', category: 'Corporate', dimensions: '1200 × 800', size: 15184, usedIn: 'About Hero, About Story, Founders Hero, Blogs Hero' },
  { id: 'med_5', title: 'White Architectural Tower', url: '/architecture-white-tower.jpg', category: 'Commercial', dimensions: '1920 × 1440', size: 305499, usedIn: 'Projects Hero, Jaipur IT Park' },
  { id: 'med_6', title: 'Blue Glass Tower Angle', url: '/blue-glass-tower-angle.jpg', category: 'Commercial', dimensions: '1200 × 900', size: 27516, usedIn: 'Home Intro Aside' },
  { id: 'med_7', title: 'Dark Corporate Tower', url: '/dark-office-tower.jpg', category: 'Commercial', dimensions: '1400 × 900', size: 48579, usedIn: 'Contact Hero, Legal Hero, Apex Commercial Hub' },
  { id: 'med_8', title: 'Apartment Corner View', url: '/architecture-apartment-corner.jpg', category: 'Residential', dimensions: '1200 × 900', size: 38655, usedIn: 'Other Businesses Hero' },
  { id: 'med_9', title: 'Garden Pavilion Reflection', url: '/garden-pavilion-reflection.jpg', category: 'Heritage', dimensions: '1200 × 800', size: 34667, usedIn: 'Blog: Sustainable Architecture' },
  { id: 'med_10', title: 'Garden Pond Teahouse', url: '/garden-pond-teahouse.jpg', category: 'Heritage', dimensions: '1200 × 800', size: 54505, usedIn: 'Heritage Restoration Showcase' },
  { id: 'med_11', title: 'Office Glass Facade Amber', url: '/office-glass-facade-amber.jpg', category: 'Commercial', dimensions: '1400 × 900', size: 82435, usedIn: 'Blog: Turnkey EPC Projects' },
  { id: 'med_12', title: 'Office Glass Facade Blue', url: '/office-glass-facade-blue.jpg', category: 'Commercial', dimensions: '1200 × 800', size: 15143, usedIn: 'Modern Commercial Towers' },
  { id: 'med_13', title: 'M. C. Bothra - Founder', url: '/owner-1.jpg', category: 'Leadership', dimensions: '800 × 800', size: 28408, usedIn: 'Founders & Leadership' },
  { id: 'med_14', title: 'Rajesh Bothra - Managing Director', url: '/owner-2.jpg', category: 'Leadership', dimensions: '800 × 800', size: 56404, usedIn: 'Founders & Leadership' },
  { id: 'med_15', title: 'Amit Bothra - Director Projects', url: '/owner-3.jpg', category: 'Leadership', dimensions: '800 × 800', size: 51753, usedIn: 'Founders & Leadership' },
  { id: 'med_16', title: 'Ankit Bothra - Finance & Strategy', url: '/owner-4.jpg', category: 'Leadership', dimensions: '800 × 800', size: 49554, usedIn: 'Founders & Leadership' },
  { id: 'med_17', title: 'School Campus Aerial', url: '/school-campus-aerial.jpg', category: 'Institutional', dimensions: '1400 × 900', size: 55271, usedIn: 'Bodhi International School Showcase' },
  { id: 'med_18', title: 'School Campus Courtyard', url: '/school-campus-courtyard.jpg', category: 'Institutional', dimensions: '1200 × 800', size: 34303, usedIn: 'Bodhi School Courtyard' },
  { id: 'med_19', title: 'School Campus Low Rise', url: '/school-campus-low-rise.jpg', category: 'Institutional', dimensions: '1200 × 800', size: 44087, usedIn: 'Academic Block Showcase' },
  { id: 'med_20', title: 'School Entrance Glass Facade', url: '/school-entrance-glass-facade.jpg', category: 'Institutional', dimensions: '1200 × 800', size: 36259, usedIn: 'Campus Reception' },
  { id: 'med_21', title: 'Tea Garden Visitor Panorama', url: '/tea-garden-visitor.webp', category: 'Enterprises', dimensions: '1920 × 1080', size: 1438196, usedIn: 'Bothra Tea Company' },
  { id: 'med_22', title: 'Tea Plantation Fields', url: '/tea-plantation-fields.jpg', category: 'Enterprises', dimensions: '1400 × 900', size: 57542, usedIn: 'Tea Agro-Estate' },
  { id: 'med_23', title: 'Tea Plantation Misty Hills', url: '/tea-plantation-misty-hills.jpg', category: 'Enterprises', dimensions: '1400 × 900', size: 48422, usedIn: 'High-Altitude Plantations' },
];

export const SEED_PROJECTS = [
  {
    id: 'prj_1',
    slug: 'bothra-horizon-tower',
    name: 'Bothra Horizon Tower',
    status: 'Completed',
    category: 'Commercial',
    location: 'Jaipur',
    image: '/city-office-skyline.jpg',
    year: '2023',
    area: '420,000 sq.ft.',
    tagline: 'Grade-A Corporate Headquarters',
    description: 'A premier corporate tower combining modern high-performance glass architecture, sustainable environmental standards, and panoramic city views.',
    features: ['LEED Gold standard efficiency', 'Column-free flexible floorplates', 'Advanced multi-tier security and smart automation'],
    tags: ['Commercial', 'LEED Gold', 'Jaipur', 'Smart Building'],
    details: `Bothra Horizon Tower sets a benchmark for Grade-A commercial architecture in Jaipur, combining high-performance double-glazed curtain walls with passive solar shading tailored for Rajasthan's climate.

### Architectural & Structural Engineering

The tower's post-tensioned flat-slab structural system enables column-free floorplates, giving enterprise tenants complete flexibility for open-plan workspaces, executive suites, and collaborative zones.

- High-performance double-glazed facade reducing solar heat gain
- Seismic Zone-II compliant reinforced concrete core
- Integrated building management system (BMS) for real-time energy optimization

### Sustainability & Tenant Experience

Designed to meet LEED Gold efficiency standards, the development incorporates rainwater harvesting, greywater recycling, and high-efficiency HVAC systems alongside dedicated EV charging bays and high-speed destination-control elevators.`,
    published: true,
    featured: true,
    order: 1,
  },
  {
    id: 'prj_2',
    slug: 'bothra-sky-villas',
    name: 'Bothra Sky Villas',
    status: 'Completed',
    category: 'Residential',
    location: 'Jodhpur',
    image: '/architecture-white-tower.jpg',
    year: '2024',
    area: '320,000 sq.ft.',
    tagline: 'Ultra-Luxury High-Rise Residences',
    description: 'Exclusive high-rise residential sanctuary offering bespoke penthouse residences, panoramic sun terraces, and private wellness club.',
    features: ['Double-height living spaces', 'Infinity pool and rooftop lounge', 'Custom European interior finishes'],
    tags: ['Residential', 'Luxury', 'Jodhpur', 'Sky Villas'],
    details: `Bothra Sky Villas redefines vertical luxury living in Jodhpur, pairing expansive double-height residences with private sky terraces overlooking the city's historic skyline.

### Architectural & Structural Engineering

Each residence is engineered around wide-span structural framing to maximize natural daylight and cross-ventilation while maintaining acoustic privacy between homes.

- Double-height living volumes with floor-to-ceiling low-emissivity glazing
- Private cantilevered sun decks with integrated planter systems
- Dedicated high-speed private elevator lobbies

### Lifestyle & Wellness Amenities

Residents enjoy exclusive access to a rooftop infinity pool, private wellness spa, landscaped meditation decks, and 24/7 concierge and multi-tier security services.`,
    published: true,
    featured: true,
    order: 2,
  },
  {
    id: 'prj_3',
    slug: 'bothra-aurum-residences',
    name: 'Bothra Aurum Residences',
    status: 'Ongoing',
    category: 'Residential',
    location: 'Jaipur',
    image: '/architecture-apartment-corner.jpg',
    year: '2025',
    area: '580,000 sq.ft.',
    tagline: 'Urban Lifestyle Enclave',
    description: 'A thoughtfully crafted community living space with expansive landscaped central courtyards, sporting facilities, and contemporary architecture.',
    features: ['80% open landscaped greens', 'Full-spectrum fitness and clubhouse', 'EV charging infrastructure for every residence'],
    tags: ['Residential', 'Community', 'Jaipur', 'EV Ready'],
    details: `Bothra Aurum Residences is designed as a low-density urban sanctuary in Jaipur, dedicating 80% of its site area to landscaped courtyards, walking trails, and community greens.

### Master Planning & Landscape Integration

Vehicular movement is routed along the perimeter and subterranean levels, keeping the central podium completely pedestrian-friendly and safe for families.

- 80% open landscaped greens with native drought-tolerant flora
- Permeable paving and rainwater recharge pits across the campus
- Dedicated EV charging infrastructure at every residential parking bay

### Community & Clubhouse

A multi-level clubhouse anchors the development with a full-spectrum fitness center, indoor sports courts, co-working lounges, and multipurpose banquet spaces.`,
    published: true,
    featured: true,
    order: 3,
  },
  {
    id: 'prj_4',
    slug: 'bothra-corporate-park',
    name: 'Bothra Corporate Park',
    status: 'Ongoing',
    category: 'Commercial',
    location: 'Jodhpur',
    image: '/blue-glass-tower-angle.jpg',
    year: '2025',
    area: '750,000 sq.ft.',
    tagline: 'Integrated Commercial Boulevard',
    description: 'Next-generation tech and business campus featuring collaborative workspaces, conference auditoriums, and curated retail promenades.',
    features: ['Integrated retail and dining avenue', 'High-speed destination-control elevators', 'Solar-powered common amenities'],
    tags: ['Commercial', 'Tech Park', 'Jodhpur', 'Solar'],
    details: `Bothra Corporate Park is an integrated commercial boulevard in Jodhpur built for modern enterprises, technology teams, and curated retail experiences.

### Workplace Engineering & Connectivity

The campus combines large, efficient floorplates with breakout terraces, high-capacity fiber backbones, and destination-control vertical transit.

- High-speed destination-control elevators for minimal wait times
- Rooftop solar arrays powering common-area lighting and HVAC loads
- Integrated retail, banking, and dining avenue at the ground plaza

### Turnkey Execution Standards

Delivered with strict quality assurance protocols, the development features 100% power backup, smart access control, and ample multi-level basement parking.`,
    published: true,
    featured: true,
    order: 4,
  },
  {
    id: 'prj_5',
    slug: 'bothra-zenith-heights',
    name: 'Bothra Zenith Heights',
    status: 'Upcoming',
    category: 'Residential',
    location: 'Udaipur',
    image: '/architecture-curved-white-facade.jpg',
    year: '2026',
    area: '390,000 sq.ft.',
    tagline: 'Organic Lake-View Architecture',
    description: 'An architectural tribute to nature with sculptural flowing facades, cascading private terraces, and uninterrupted lakeside panoramas.',
    features: ['Private plunge pools on select sky decks', 'Biophilic garden balconies', 'Private marina and leisure promenade'],
    tags: ['Residential', 'Lake-View', 'Udaipur', 'Biophilic'],
    details: `Bothra Zenith Heights brings organic, flowing architecture to Udaipur's lakeside landscape, with sculpted terraces that frame uninterrupted water and hill views.

### Biophilic & Climate-Responsive Design

Stepped balconies and deep cantilevered overhangs shade the facade from intense afternoon sun while creating lush private garden decks.

- Private plunge pools on select sky-deck residences
- Biophilic garden balconies with automated drip irrigation
- Natural stone and timber finishes harmonizing with the lakeside setting

### Waterfront Leisure

Residents have direct access to a private lakeside promenade, viewing pavilions, and curated leisure spaces designed for tranquil year-round living.`,
    published: true,
    featured: true,
    order: 5,
  },
  {
    id: 'prj_6',
    slug: 'bothra-metropolis-hub',
    name: 'Bothra Metropolis Hub',
    status: 'Upcoming',
    category: 'Mixed-Use',
    location: 'Jaipur',
    image: '/office-glass-facade-amber.jpg',
    year: '2027',
    area: '890,000 sq.ft.',
    tagline: 'Iconic Mixed-Use Landmark',
    description: 'A vibrant urban nexus uniting luxury retail promenades, Michelin-caliber dining destinations, and prime corporate offices.',
    features: ['Triple-height experiential atrium', 'Direct metro link and transit hub', 'Dynamic architectural lighting facade'],
    tags: ['Mixed-Use', 'Transit-Oriented', 'Jaipur', 'Retail'],
    details: `Bothra Metropolis Hub is a landmark mixed-use destination in Jaipur, uniting flagship retail promenades, fine dining, and Grade-A corporate offices in a single transit-connected complex.

### Urban Connectivity & Spatial Flow

Designed around a triple-height experiential atrium, the hub seamlessly separates retail footfall from private corporate elevator banks.

- Direct pedestrian link to the adjacent metro and transit hub
- Dynamic programmable architectural lighting facade
- Dedicated loading bays and subterranean service corridors

### Commercial & Retail Synergy

With high-visibility storefront glazing, flexible office suites, and curated public plazas, Bothra Metropolis Hub is engineered to be a vibrant 24/7 urban destination.`,
    published: true,
    featured: true,
    order: 6,
  },
];

export const SEED_TESTIMONIALS = [
  {
    id: 'test_1',
    author: 'Vikramaditya Rathore',
    role: 'Managing Director',
    company: 'Rathore Industrial Park',
    content: 'Bothra Buildtech delivered our 300,000 sq.ft industrial facility ahead of schedule. The structural sandstone cladding and seismic engineering are world class.',
    rating: 5,
    project: 'Jaipur IT Park',
    approved: true,
    featured: true,
    order: 1,
  },
  {
    id: 'test_2',
    author: 'Ananya Singhania',
    role: 'Director of Infrastructure',
    company: 'Bodhi Education Foundation',
    content: 'The execution quality on our international school campus set a new benchmark in Rajasthan. Their team was professional, responsive, and detail-oriented.',
    rating: 5,
    project: 'Bodhi International School',
    approved: true,
    featured: true,
    order: 2,
  },
  {
    id: 'test_3',
    author: 'Harshvardhan Mehta',
    role: 'Resident Owner',
    company: 'Bothra Residency',
    content: 'The passive cooling and haveli-inspired stone screens keep our residence comfortable throughout Jaipur summers without excessive HVAC load. Exquisite craftsmanship.',
    rating: 5,
    project: 'Bothra Residency',
    approved: true,
    featured: true,
    order: 3,
  },
  {
    id: 'test_4',
    author: 'Sunil Chordia',
    role: 'COO',
    company: 'Marwar Logistics Group',
    content: 'From site leveling to final occupancy certification, Bothra Buildtech demonstrated uncompromising technical rigor and transparent weekly reporting.',
    rating: 5,
    project: 'Apex Commercial Hub',
    approved: true,
    featured: true,
    order: 4,
  },
];

export const SEED_FAQS = [
  {
    id: 'faq_1',
    question: 'Where can I find approved project details?',
    answer: 'Project details and current status are published on our Projects page as they are verified. Reach out directly to our team for institutional brochures.',
    category: 'Projects',
    order: 1,
  },
  {
    id: 'faq_2',
    question: 'How can I contact Bothra Buildtech?',
    answer: 'You can use the inquiry form on our Contact page or reach out directly to our leadership desk at info@bothrabuildtech.com or +91 141 278 0000.',
    category: 'General',
    order: 2,
  },
  {
    id: 'faq_3',
    question: 'Are the listed businesses part of the group?',
    answer: 'The companies and references shown on this site represent Bothra Group ventures and affiliated initiatives across real estate, agriculture, and education.',
    category: 'Corporate',
    order: 3,
  },
  {
    id: 'faq_4',
    question: 'What architectural styles do you specialize in?',
    answer: 'We specialize in contemporary international commercial architecture integrated with timeless Rajasthan sandstone masonry, passive cooling, and sustainable engineering.',
    category: 'Architecture',
    order: 4,
  },
];

export const SEED_FOUNDERS = [
  {
    id: 'fnd_1',
    name: 'M. C. Bothra',
    role: 'Founder & Chairman Emeritus',
    bio: 'Pioneered Bothra Group operations with foundational values of uncompromising integrity, regional craftsmanship, and disciplined enterprise stewardship.',
    image: '/owner-1.jpg',
    order: 1,
  },
  {
    id: 'fnd_2',
    name: 'Rajesh Bothra',
    role: 'Managing Director',
    bio: 'Leads strategic growth and large-scale EPC construction execution across commercial corridors, educational campuses, and industrial infrastructure.',
    image: '/owner-2.jpg',
    order: 2,
  },
  {
    id: 'fnd_3',
    name: 'Amit Bothra',
    role: 'Director of Projects & Engineering',
    bio: 'Directs on-site structural engineering, seismic resilience planning, and integration of sustainable building technologies across turnkey projects.',
    image: '/owner-3.jpg',
    order: 3,
  },
  {
    id: 'fnd_4',
    name: 'Ankit Bothra',
    role: 'Director of Finance & Strategy',
    bio: 'Oversees capital allocation, enterprise risk management, institutional investor relations, and strategic expansion across western India.',
    image: '/owner-4.jpg',
    order: 4,
  },
];

export const SEED_BUSINESSES = [
  {
    id: 'biz_1',
    name: 'Bothra International',
    slug: 'bothra-international',
    category: 'Global Trade & Logistics',
    description: 'International export-import operations and cross-border commercial trading networks spanning key global markets.',
    image: '/office-glass-facade-blue.jpg',
    order: 1,
  },
  {
    id: 'biz_2',
    name: 'Bothra Tea Company',
    slug: 'bothra-tea-company',
    category: 'Agro-Commodities',
    description: 'Specialty high-altitude tea cultivation, processing, and bulk blending operations delivering premium teas worldwide.',
    image: '/tea-garden-visitor.webp',
    order: 2,
  },
  {
    id: 'biz_3',
    name: 'Bodhi International School',
    slug: 'bodhi-international-school',
    category: 'Education',
    description: 'Premier CBSE/IB accredited academic campus offering world-class infrastructure, sports facilities, and holistic education.',
    image: '/school-campus-aerial.jpg',
    order: 3,
  },
];

export const SEED_BLOGS = [
  {
    id: 'blg_1',
    title: 'The Enduring Strength of Jodhpur Sandstone in Modern High-Rise Engineering',
    slug: 'strength-of-jodhpur-sandstone-in-modern-engineering',
    excerpt: 'How contemporary structural engineering integrates regional Rajasthani stone for thermal resilience, seismic stability, and timeless aesthetic power.',
    content: `Jodhpur sandstone has sustained Rajasthan architectural legacy across centuries. Today, structural engineers pair this ancient material with modern post-tensioned concrete frames to achieve superior diurnal thermal insulation, reducing cooling loads by up to 35% in arid climates.`,
    coverImage: '/architecture-minimal-blue-building.jpg',
    author: 'Dushyant Bothra',
    category: 'Engineering',
    tags: ['Sandstone', 'Engineering', 'Architecture', 'Sustainability'],
    readTime: '5 min read',
    status: 'published',
    publishedAt: '2026-11-01',
    featured: true,
  },
  {
    id: 'blg_2',
    title: 'Sustainable Construction in Arid Climates: Lessons from Ancient Stepwells',
    slug: 'sustainable-construction-arid-climates-stepwells',
    excerpt: 'Exploring passive cooling principles, subterranean air channels, and high-efficiency masonry techniques refined for commercial campuses.',
    content: `Traditional water architecture and stepwells (baoris) of western Rajasthan offer invaluable passive cooling lessons. By integrating subterranean courtyard ventilation and double-envelope facades, commercial campuses achieve comfortable thermal environments naturally.`,
    coverImage: '/garden-pavilion-reflection.jpg',
    author: 'Architectural Team',
    category: 'Architecture',
    tags: ['Architecture', 'Sustainability', 'Green Building'],
    readTime: '7 min read',
    status: 'published',
    publishedAt: '2026-10-18',
    featured: false,
  },
];

// All 9 website pages preloaded with 100% actual content and structured sections
export const SEED_PAGES = [
  {
    id: 'pg_home',
    title: 'Home Page',
    slug: 'home',
    path: '/',
    template_key: 'standard',
    status: 'published',
    is_indexable: true,
    seo: {
      title: 'Bothra Buildtech | Building spaces. Shaping tomorrow.',
      description: 'A construction and real-estate development brand shaped by architectural rigor, sustainable engineering, and 40 years of Rajasthan heritage.',
      canonicalUrl: 'https://bothrabuildtech-mxx9-ten.vercel.app/',
      ogImage: '/city-office-skyline.jpg',
    },
    sections: [
      {
        id: 'sec_home_hero',
        section_type: 'hero',
        label: 'Hero Section (Typewriter & Parallax)',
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
          secondaryImageUrl: '/blue-glass-tower-angle.jpg',
          imagePlacement: 'right',
          buttonLabel: 'Discover more',
          buttonUrl: '/about-us',
        },
      },
      {
        id: 'sec_home_statement',
        section_type: 'cta',
        label: 'Architectural Statement Band',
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
        label: 'Selected Projects Portfolio Grid',
        is_enabled: true,
        display_order: 4,
        section_data: {
          heading: 'Our projects',
          subheading: 'Selected work',
          subtitle: 'A look across completed, ongoing and upcoming developments. Project details are being verified before final publication.',
          buttonLabel: 'View all projects',
          buttonUrl: '/projects',
          count: 3,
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
          imageUrl: '/architecture-geometric-facade.jpg',
          buttonLabel: 'View all business references',
          buttonUrl: '/other-businesses',
        },
      },
      {
        id: 'sec_home_faq',
        section_type: 'faq',
        label: 'Frequently Asked Questions',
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
          subheading: 'Client perspectives',
          subtitle: 'Shared with permission.',
        },
      },
      {
        id: 'sec_home_cta',
        section_type: 'cta',
        label: 'Call to Action Band',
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
  },
  {
    id: 'pg_about',
    title: 'About Us',
    slug: 'about-us',
    path: '/about-us',
    template_key: 'standard',
    status: 'published',
    is_indexable: true,
    seo: {
      title: 'About Bothra Buildtech | Architectural Heritage & Story',
      description: 'An introduction to Bothra Buildtech, our Rajasthan craftsmanship heritage, and core engineering philosophy.',
      canonicalUrl: 'https://bothrabuildtech-mxx9-ten.vercel.app/about-us',
      ogImage: '/architecture-minimal-blue-building.jpg',
    },
    sections: [
      {
        id: 'sec_about_hero',
        section_type: 'hero',
        label: 'Hero Banner',
        is_enabled: true,
        display_order: 1,
        section_data: {
          heading: 'A place to begin. A purpose to build.',
          subheading: 'About Bothra Buildtech',
          description: 'An introduction to the brand, its story and the principles behind its work.',
          backgroundImage: '/architecture-minimal-blue-building.jpg',
          textAlign: 'left',
        },
      },
      {
        id: 'sec_about_story',
        section_type: 'text_image',
        label: 'Our Story & Heritage',
        is_enabled: true,
        display_order: 2,
        section_data: {
          heading: 'Building with clarity, from the ground up.',
          subheading: 'Our story',
          content: 'Bothra Buildtech is a construction and real-estate development brand. Verified company history, operating locations, project experience and service details are pending approval and will be added here without unsupported claims. For now, this page provides a framework for the company’s story rather than presenting unconfirmed milestones as fact.',
          imageUrl: '/architecture-minimal-blue-building.jpg',
          buttonLabel: 'Connect with us',
          buttonUrl: '/contact',
        },
      },
      {
        id: 'sec_about_vision',
        section_type: 'cta',
        label: 'Vision & Mission Statement',
        is_enabled: true,
        display_order: 3,
        section_data: {
          heading: 'Grounded in a point of view.',
          subheading: 'Vision & mission',
          description: 'Approved vision and mission statements have not yet been provided. This space is reserved for the company’s own words.',
          primaryBtnLabel: 'Company statement pending',
          primaryBtnUrl: '/contact',
        },
      },
      {
        id: 'sec_about_values',
        section_type: 'rich_text',
        label: 'Core Values & Principles',
        is_enabled: true,
        display_order: 4,
        section_data: {
          heading: 'Core values',
          subheading: 'What matters',
          content: '01 Approved company values pending.\n02 Quality philosophy pending approval.\n03 Leadership principles pending approval.',
        },
      },
      {
        id: 'sec_about_next',
        section_type: 'cta',
        label: 'Leadership Callout Band',
        is_enabled: true,
        display_order: 5,
        section_data: {
          heading: 'Meet the people behind the work.',
          subheading: 'Next',
          description: 'Explore our leadership team and founding partners.',
          primaryBtnLabel: 'Founders information',
          primaryBtnUrl: '/about-us/founders',
        },
      },
    ],
  },
  {
    id: 'pg_founders',
    title: 'Founders & Leadership',
    slug: 'founders',
    path: '/about-us/founders',
    template_key: 'standard',
    status: 'published',
    is_indexable: true,
    seo: {
      title: 'Founders & Leadership | Bothra Buildtech',
      description: 'Meet the founders, executive directors, and engineering minds guiding Bothra Buildtech.',
      canonicalUrl: 'https://bothrabuildtech-mxx9-ten.vercel.app/about-us/founders',
      ogImage: '/owner-1.jpg',
    },
    sections: [
      {
        id: 'sec_fnd_hero',
        section_type: 'hero',
        label: 'Hero Banner',
        is_enabled: true,
        display_order: 1,
        section_data: {
          heading: 'The people behind the vision.',
          subheading: 'Leadership',
          description: 'Meet the founders, directors and architects shaping our developments and guiding our principles.',
          backgroundImage: '/architecture-minimal-blue-building.jpg',
        },
      },
      {
        id: 'sec_fnd_talent',
        section_type: 'cta',
        label: 'Partnership & Talent Callout',
        is_enabled: true,
        display_order: 2,
        section_data: {
          heading: 'Looking for the right partners for your vision?',
          subheading: 'Executive Advisory',
          description: 'Connect with the leadership and engineering minds behind Bothra Buildtech. We bring decades of architectural mastery, precision execution, and disciplined governance to shape spaces with purpose.',
          primaryBtnLabel: 'Connect with leadership',
          primaryBtnUrl: '/contact',
        },
      },
      {
        id: 'sec_fnd_grid',
        section_type: 'founders',
        label: 'Executive Leadership Profiles',
        is_enabled: true,
        display_order: 3,
        section_data: {
          heading: 'Meet the founders',
          subheading: 'Executive leadership',
          description: 'Visionary guidance driving our construction standards, architectural integrity, and client trust.',
        },
      },
      {
        id: 'sec_fnd_showcase',
        section_type: 'full_image',
        label: 'Architectural Governance Showcase',
        is_enabled: true,
        display_order: 4,
        section_data: {
          heading: 'Built on integrity. Guided by experience.',
          subheading: 'Architectural governance',
          description: 'Our founders unite strategic capital allocation with architectural and civil engineering rigor. Every square foot is planned to maximize longevity, community value, and capital efficiency.',
          backgroundImage: '/dark-office-tower.jpg',
        },
      },
      {
        id: 'sec_fnd_metrics',
        section_type: 'statistics',
        label: 'Milestones & Delivery Metrics',
        is_enabled: true,
        display_order: 5,
        section_data: {
          heading: 'Milestones that define our standard',
          subheading: 'Operational scale',
          stats: [
            { label: 'Sq.Ft Developed', value: '2.5M+' },
            { label: 'Completed Developments', value: '18+' },
            { label: 'Years of Rajasthan Heritage', value: '40+' },
            { label: 'On-Time Handover Rate', value: '98%' },
          ],
        },
      },
    ],
  },
  {
    id: 'pg_projects',
    title: 'Projects Portfolio',
    slug: 'projects',
    path: '/projects',
    template_key: 'standard',
    status: 'published',
    is_indexable: true,
    seo: {
      title: 'Projects Portfolio | Bothra Buildtech',
      description: 'Explore commercial, residential, and institutional developments engineered with Rajasthan sandstone craftsmanship.',
      canonicalUrl: 'https://bothrabuildtech-mxx9-ten.vercel.app/projects',
      ogImage: '/architecture-white-tower.jpg',
    },
    sections: [
      {
        id: 'sec_prj_hero',
        section_type: 'hero',
        label: 'Hero Banner',
        is_enabled: true,
        display_order: 1,
        section_data: {
          heading: 'Projects, with purpose.',
          subheading: 'Our work',
          description: 'Browse our portfolio of developments and landmark projects built with architectural rigor and sustainable engineering.',
          backgroundImage: '/architecture-white-tower.jpg',
        },
      },
      {
        id: 'sec_prj_overview',
        section_type: 'text_image',
        label: 'Portfolio Overview Banner',
        is_enabled: true,
        display_order: 2,
        section_data: {
          heading: 'A directory of developments across commercial, residential, education and hospitality.',
          subheading: 'Portfolio overview',
          content: 'Verified developments by Bothra Buildtech. Filter projects by status or category with real-time keyword search.',
        },
      },
      {
        id: 'sec_prj_directory',
        section_type: 'featured_projects',
        label: 'Interactive Projects Showcase',
        is_enabled: true,
        display_order: 3,
        section_data: {
          heading: 'All Developments',
          subheading: 'Commercial, Residential & Heritage',
          description: 'Comprehensive directory of past and active projects.',
        },
      },
      {
        id: 'sec_prj_testimonials',
        section_type: 'testimonials',
        label: 'Client Perspectives Marquee',
        is_enabled: true,
        display_order: 4,
        section_data: {
          heading: 'Client Perspectives',
          subheading: 'Trust & Reputation',
        },
      },
    ],
  },
  {
    id: 'pg_businesses',
    title: 'Other Businesses',
    slug: 'other-businesses',
    path: '/other-businesses',
    template_key: 'standard',
    status: 'published',
    is_indexable: true,
    seo: {
      title: 'Other Businesses | Bothra Group Ecosystem',
      description: 'Explore Bothra Group affiliated enterprises across international trade, tea agriculture, and education.',
      canonicalUrl: 'https://bothrabuildtech-mxx9-ten.vercel.app/other-businesses',
      ogImage: '/architecture-apartment-corner.jpg',
    },
    sections: [
      {
        id: 'sec_biz_hero',
        section_type: 'hero',
        label: 'Hero Banner',
        is_enabled: true,
        display_order: 1,
        section_data: {
          heading: 'Different disciplines. Distinct identities.',
          subheading: 'Business directory',
          description: 'Explore the broader business ecosystem, affiliated ventures and enterprise initiatives associated with Bothra Group.',
          backgroundImage: '/architecture-apartment-corner.jpg',
        },
      },
      {
        id: 'sec_biz_overview',
        section_type: 'text_image',
        label: 'Enterprise Portfolio Banner',
        is_enabled: true,
        display_order: 2,
        section_data: {
          heading: 'Diversified operations spanning international trade, tea agriculture, and world-class education.',
          subheading: 'Enterprise portfolio',
          content: '3 group businesses · affiliation pending confirmation.',
        },
      },
      {
        id: 'sec_biz_showcase',
        section_type: 'business_showcase',
        label: 'Affiliated Enterprises Grid',
        is_enabled: true,
        display_order: 3,
        section_data: {
          heading: 'Affiliated Enterprise Portfolio',
          subheading: 'Cross-sector leadership',
          description: 'Diversified business entities operating across international supply chains, agro-plantations, and accredited academic institutions.',
        },
      },
      {
        id: 'sec_biz_vision',
        section_type: 'cta',
        label: 'Scale & Governance Statement',
        is_enabled: true,
        display_order: 4,
        section_data: {
          heading: 'Integrated Scale Across Industry Sectors.',
          subheading: 'Multidisciplinary strength',
          description: 'Each independent enterprise operates with autonomous operational rigor while adhering to unified corporate governance and quality benchmarks.',
          primaryBtnLabel: 'Inquire with Bothra Group',
          primaryBtnUrl: '/contact',
        },
      },
    ],
  },
  {
    id: 'pg_blogs',
    title: 'Insights & Articles',
    slug: 'blogs',
    path: '/blogs',
    template_key: 'standard',
    status: 'published',
    is_indexable: true,
    seo: {
      title: 'Insights & Articles | Bothra Buildtech',
      description: 'Essays, research, and technical breakdowns on Rajasthani stonecraft, sustainable cooling, and high-rise engineering.',
      canonicalUrl: 'https://bothrabuildtech-mxx9-ten.vercel.app/blogs',
      ogImage: '/architecture-minimal-blue-building.jpg',
    },
    sections: [
      {
        id: 'sec_blg_hero',
        section_type: 'hero',
        label: 'Hero Banner',
        is_enabled: true,
        display_order: 1,
        section_data: {
          heading: 'Perspectives on engineering & stonecraft.',
          subheading: 'Insights & Articles',
          description: 'Explore essays, structural analyses, and sustainability research from our construction and architectural team.',
          backgroundImage: '/architecture-minimal-blue-building.jpg',
        },
      },
      {
        id: 'sec_blg_featured',
        section_type: 'text_image',
        label: 'Featured Architectural Essay',
        is_enabled: true,
        display_order: 2,
        section_data: {
          heading: 'The Enduring Strength of Jodhpur Sandstone in Modern High-Rise Engineering',
          subheading: 'Featured Essay',
          content: 'How contemporary structural engineering integrates regional Rajasthani stone for thermal resilience, seismic stability, and timeless aesthetic power.',
          imageUrl: '/architecture-minimal-blue-building.jpg',
          buttonLabel: 'Read full article',
          buttonUrl: '/blogs/strength-of-jodhpur-sandstone-in-modern-engineering',
        },
      },
      {
        id: 'sec_blg_feed',
        section_type: 'rich_text',
        label: 'All Articles Directory',
        is_enabled: true,
        display_order: 3,
        section_data: {
          heading: 'Recent Publications',
          subheading: 'Engineering & Construction Insights',
          content: 'Browse our complete catalog of architectural and engineering research publications.',
        },
      },
    ],
  },
  {
    id: 'pg_contact',
    title: 'Contact Us',
    slug: 'contact',
    path: '/contact',
    template_key: 'standard',
    status: 'published',
    is_indexable: true,
    seo: {
      title: 'Contact Us | Bothra Buildtech Headquarters',
      description: 'Connect with Bothra Buildtech leadership, structural consultants, and commercial sales desk in Jaipur, Rajasthan.',
      canonicalUrl: 'https://bothrabuildtech-mxx9-ten.vercel.app/contact',
      ogImage: '/dark-office-tower.jpg',
    },
    sections: [
      {
        id: 'sec_cnt_hero',
        section_type: 'hero',
        label: 'Hero Banner',
        is_enabled: true,
        display_order: 1,
        section_data: {
          heading: 'Let’s start a conversation.',
          subheading: 'Contact',
          description: 'Fill out the inquiry form below to connect with our architectural and development leadership.',
          backgroundImage: '/dark-office-tower.jpg',
        },
      },
      {
        id: 'sec_cnt_channels',
        section_type: 'text_image',
        label: 'Headquarters & Relationship Desk',
        is_enabled: true,
        display_order: 2,
        section_data: {
          heading: 'Get in touch with our team.',
          subheading: 'Communication channels',
          content: 'Bothra Buildtech welcomes inquiries from property owners, institutional investors, architects, and corporate tenants.',
          address: 'Tonk Road, Jaipur, Rajasthan 302015',
          email: 'info@bothrabuildtech.com',
          phone: '+91 141 278 0000',
        },
      },
      {
        id: 'sec_cnt_form',
        section_type: 'cta',
        label: 'Inquiry Submission Form',
        is_enabled: true,
        display_order: 3,
        section_data: {
          heading: 'Send us a message',
          subheading: 'Direct inquiry',
          description: 'Our project desk will review your inquiry and respond within 24 business hours.',
          primaryBtnLabel: 'Submit inquiry',
          primaryBtnUrl: '/contact',
        },
      },
      {
        id: 'sec_cnt_testimonials',
        section_type: 'testimonials',
        label: 'Client Perspectives Marquee',
        is_enabled: true,
        display_order: 4,
        section_data: {
          heading: 'What Clients Say',
          subheading: 'Client perspectives',
        },
      },
    ],
  },
  {
    id: 'pg_privacy',
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    path: '/privacy-policy',
    template_key: 'standard',
    status: 'published',
    is_indexable: false,
    seo: {
      title: 'Privacy Policy | Bothra Buildtech',
      description: 'Privacy policy, data protection governance, and information handling for Bothra Buildtech visitors.',
      canonicalUrl: 'https://bothrabuildtech-mxx9-ten.vercel.app/privacy-policy',
      ogImage: '/dark-office-tower.jpg',
    },
    sections: [
      {
        id: 'sec_priv_hero',
        section_type: 'hero',
        label: 'Hero Banner',
        is_enabled: true,
        display_order: 1,
        section_data: {
          heading: 'Privacy policy.',
          subheading: 'Legal information',
          description: 'This page is a placeholder pending review and approval of the applicable legal terms.',
          backgroundImage: '/dark-office-tower.jpg',
        },
      },
      {
        id: 'sec_priv_body',
        section_type: 'rich_text',
        label: 'Policy Content & Legal Provisions',
        is_enabled: true,
        display_order: 2,
        section_data: {
          heading: 'Privacy information pending.',
          subheading: 'Draft status',
          content: 'No personal data is stored or sent to an unauthorized third party by this frontend. Inquiries submitted through our forms are strictly handled by authorized relationship directors.',
        },
      },
    ],
  },
  {
    id: 'pg_terms',
    title: 'Terms of Use',
    slug: 'terms-of-use',
    path: '/terms-of-use',
    template_key: 'standard',
    status: 'published',
    is_indexable: false,
    seo: {
      title: 'Terms of Use | Bothra Buildtech',
      description: 'Website usage terms, intellectual property ownership, and disclaimer of liability for Bothra Buildtech.',
      canonicalUrl: 'https://bothrabuildtech-mxx9-ten.vercel.app/terms-of-use',
      ogImage: '/dark-office-tower.jpg',
    },
    sections: [
      {
        id: 'sec_trm_hero',
        section_type: 'hero',
        label: 'Hero Banner',
        is_enabled: true,
        display_order: 1,
        section_data: {
          heading: 'Terms of use.',
          subheading: 'Legal information',
          description: 'This page is a placeholder pending review and approval of the applicable legal terms.',
          backgroundImage: '/dark-office-tower.jpg',
        },
      },
      {
        id: 'sec_trm_body',
        section_type: 'rich_text',
        label: 'Terms Content & Conditions',
        is_enabled: true,
        display_order: 2,
        section_data: {
          heading: 'Terms pending.',
          subheading: 'Draft status',
          content: 'These terms have not been reviewed or approved for publication. All architectural renderings, photos, trademarks, and design drawings on this website are protected intellectual property of Bothra Buildtech.',
        },
      },
    ],
  },
];

// Seed Historical Version Snapshots
export const SEED_VERSIONS = {
  pg_home: [
    {
      id: 'ver_home_3',
      pageId: 'pg_home',
      pageTitle: 'Home Page',
      versionNumber: 3,
      status: 'published',
      summary: 'Updated hero copy and aligned project showcase gallery',
      author: 'Administrator',
      createdAt: '2026-11-14T06:30:00Z',
      changes: [
        { field: 'heading', sectionId: 'sec_home_hero', sectionLabel: 'Hero Section', changeType: 'modified', oldValue: 'BUILDING SPACES FOR RAJASTHAN', newValue: 'BUILDING SPACES. SHAPING TOMORROW.' },
        { field: 'backgroundImage', sectionId: 'sec_home_hero', sectionLabel: 'Hero Section', changeType: 'modified', oldValue: '/dark-office-tower.jpg', newValue: '/city-office-skyline.jpg' },
        { field: 'buttonLabel', sectionId: 'sec_home_hero', sectionLabel: 'Hero Section', changeType: 'modified', oldValue: 'Our Work', newValue: 'Explore projects' },
        { field: 'is_enabled', sectionId: 'sec_home_statement', sectionLabel: 'Architectural Statement Band', changeType: 'modified', oldValue: true, newValue: true },
      ],
      snapshot: null, // loaded dynamically from active
    },
    {
      id: 'ver_home_2',
      pageId: 'pg_home',
      pageTitle: 'Home Page',
      versionNumber: 2,
      status: 'published',
      summary: 'Added testimonial marquee and FAQ accordion sections',
      author: 'Administrator',
      createdAt: '2026-11-12T15:45:00Z',
      changes: [
        { field: 'sections', sectionId: 'sec_home_faq', sectionLabel: 'FAQ Accordion', changeType: 'added', oldValue: null, newValue: 'Good to know FAQ section added with 4 entries' },
        { field: 'sections', sectionId: 'sec_home_testimonials', sectionLabel: 'Client Testimonials', changeType: 'added', oldValue: null, newValue: 'Testimonial marquee enabled with verified reviews' },
      ],
      snapshot: null,
    },
    {
      id: 'ver_home_1',
      pageId: 'pg_home',
      pageTitle: 'Home Page',
      versionNumber: 1,
      status: 'published',
      summary: 'Initial baseline publication of Home Page',
      author: 'System Initializer',
      createdAt: '2026-11-10T10:00:00Z',
      changes: [
        { field: 'page', sectionId: 'root', sectionLabel: 'Home Page', changeType: 'added', oldValue: null, newValue: 'Initial structured page creation with 8 standard sections' },
      ],
      snapshot: null,
    },
  ],
  pg_about: [
    {
      id: 'ver_about_2',
      pageId: 'pg_about',
      pageTitle: 'About Us',
      versionNumber: 2,
      status: 'published',
      summary: 'Refined Rajasthan heritage craftsmanship narrative',
      author: 'Administrator',
      createdAt: '2026-11-13T14:20:00Z',
      changes: [
        { field: 'heading', sectionId: 'sec_about_story', sectionLabel: 'Our Story', changeType: 'modified', oldValue: 'Building with clarity.', newValue: 'Building with clarity, from the ground up.' },
      ],
      snapshot: null,
    },
    {
      id: 'ver_about_1',
      pageId: 'pg_about',
      pageTitle: 'About Us',
      versionNumber: 1,
      status: 'published',
      summary: 'Initial baseline publication',
      author: 'System Initializer',
      createdAt: '2026-11-10T10:00:00Z',
      changes: [
        { field: 'page', sectionId: 'root', sectionLabel: 'About Us', changeType: 'added', oldValue: null, newValue: 'Initial page creation' },
      ],
      snapshot: null,
    },
  ],
  pg_founders: [
    {
      id: 'ver_fnd_1',
      pageId: 'pg_founders',
      pageTitle: 'Founders & Our Story',
      versionNumber: 1,
      status: 'published',
      summary: 'Initial leadership roster baseline',
      author: 'System Initializer',
      createdAt: '2026-11-10T10:00:00Z',
      changes: [
        { field: 'page', sectionId: 'root', sectionLabel: 'Founders Page', changeType: 'added', oldValue: null, newValue: 'Initial page with 4 founder executive profiles' },
      ],
      snapshot: null,
    },
  ],
  pg_projects: [
    {
      id: 'ver_prj_1',
      pageId: 'pg_projects',
      pageTitle: 'Projects Portfolio',
      versionNumber: 1,
      status: 'published',
      summary: 'Initial project directory baseline',
      author: 'System Initializer',
      createdAt: '2026-11-10T10:00:00Z',
      changes: [
        { field: 'page', sectionId: 'root', sectionLabel: 'Projects Page', changeType: 'added', oldValue: null, newValue: 'Initial portfolio with Jaipur IT Park, Bothra Residency, Apex Hub' },
      ],
      snapshot: null,
    },
  ],
};

export const SEED_SERVICES = [
  {
    id: 'srv_1',
    title: 'Turnkey EPC Contracting & Civil Infrastructure',
    slug: 'turnkey-epc-contracting',
    category: 'Commercial & Civil',
    description: 'End-to-end engineering, procurement, and construction for high-density tech campuses, corporate headquarters, and institutional infrastructure.',
    image: '/office-glass-facade-amber.jpg',
    icon: 'Building2',
    url: '/contact',
    buttonLabel: 'Inquire EPC',
    buttonLink: '/contact',
    order: 1,
    isActive: true,
    assignedPages: ['Home', 'Services'],
  },
  {
    id: 'srv_2',
    title: 'Heritage Sandstone Architecture & Jali Screens',
    slug: 'heritage-sandstone-architecture',
    category: 'Regional Craftsmanship',
    description: 'Bespoke hand-carved Jodhpur and Jaisalmer sandstone masonry, intricate solar-shading jali envelopes, and passive diurnal cooling architectures.',
    image: '/architecture-curved-white-facade.jpg',
    icon: 'Sparkles',
    url: '/contact',
    buttonLabel: 'Explore Craft',
    buttonLink: '/contact',
    order: 2,
    isActive: true,
    assignedPages: ['Home', 'Services'],
  },
  {
    id: 'srv_3',
    title: 'LEED-Certified Green Campuses & Microgrids',
    slug: 'leed-certified-green-campuses',
    category: 'Sustainability',
    description: 'IGBC Gold & LEED Platinum sustainable development incorporating subterranean airflow conduits, rainwater harvesting reservoirs, and rooftop solar microgrids.',
    image: '/architecture-minimal-blue-building.jpg',
    icon: 'Leaf',
    url: '/contact',
    buttonLabel: 'Sustainability Specs',
    buttonLink: '/contact',
    order: 3,
    isActive: true,
    assignedPages: ['Services'],
  },
  {
    id: 'srv_4',
    title: 'Pre-Engineered Steel Structures & Industrial PEB',
    slug: 'pre-engineered-steel-structures',
    category: 'Industrial',
    description: 'Long-span pillarless logistics hubs, automated warehousing sheds, and heavy industrial fabrication with rapid turnkey assembly schedules.',
    image: '/city-office-skyline.jpg',
    icon: 'Factory',
    url: '/contact',
    buttonLabel: 'Industrial Details',
    buttonLink: '/contact',
    order: 4,
    isActive: true,
    assignedPages: ['Services'],
  },
  {
    id: 'srv_5',
    title: 'Residential Luxury Haveli Estates',
    slug: 'residential-luxury-haveli-estates',
    category: 'Luxury Residential',
    description: 'Custom multi-generational residences combining courtyards, thermal-mass stone walls, acoustic-damped concrete frames, and private landscaped terraces.',
    image: '/architecture-apartment-corner.jpg',
    icon: 'Home',
    url: '/contact',
    buttonLabel: 'Bespoke Inquiries',
    buttonLink: '/contact',
    order: 5,
    isActive: true,
    assignedPages: ['Services'],
  },
  {
    id: 'srv_6',
    title: 'Architectural Advisory & Structural Engineering',
    slug: 'architectural-advisory-structural-engineering',
    category: 'Consulting',
    description: 'Seismic resilience audits, value engineering, structural peer review, and authority sanction approvals across Rajasthan and western India.',
    image: '/dark-office-tower.jpg',
    icon: 'Compass',
    url: '/contact',
    buttonLabel: 'Advisory Consultation',
    buttonLink: '/contact',
    order: 6,
    isActive: true,
    assignedPages: ['Services'],
  },
];

export const SEED_STATS = [
  {
    id: 'stat_1',
    value: '40+',
    label: 'Years of Engineering Heritage',
    category: 'Legacy',
    order: 1,
    isActive: true,
    assignedPages: ['Home', 'About Us'],
  },
  {
    id: 'stat_2',
    value: '1.2M+',
    label: 'Sq.Ft Built & Under Construction',
    category: 'Scale',
    order: 2,
    isActive: true,
    assignedPages: ['Home', 'Projects'],
  },
  {
    id: 'stat_3',
    value: '25+',
    label: 'Landmark Turnkey Projects Delivered',
    category: 'Execution',
    order: 3,
    isActive: true,
    assignedPages: ['Home', 'Projects'],
  },
  {
    id: 'stat_4',
    value: '100%',
    label: 'Structural Safety & Regulatory Compliance',
    category: 'Quality',
    order: 4,
    isActive: true,
    assignedPages: ['Home', 'About Us', 'Services'],
  },
];

export const SEED_SLIDERS = [
  {
    id: 'slider_1',
    title: 'Architectural Rigor & Engineering Heritage',
    caption: '40+ Years of Crafting Landmark Structures Across Rajasthan',
    image: '/architecture-white-tower.jpg',
    category: 'Hero Showcase',
    buttonLabel: 'Explore Projects',
    buttonUrl: '/projects',
    order: 1,
    isActive: true,
    assignedPages: ['Home', 'About Us'],
  },
  {
    id: 'slider_2',
    title: 'Next-Generation Commercial Landmarks',
    caption: 'Sustainable Turnkey Commercial & Institutional Developments',
    image: '/architecture-minimal-blue-building.jpg',
    category: 'Commercial',
    buttonLabel: 'View Portfolio',
    buttonUrl: '/projects',
    order: 2,
    isActive: true,
    assignedPages: ['Home'],
  },
  {
    id: 'slider_3',
    title: 'Transforming Horizons Across Sectors',
    caption: 'From Modern Urban Architecture to Global Enterprises',
    image: '/city-office-skyline.jpg',
    category: 'Enterprises',
    buttonLabel: 'Our Businesses',
    buttonUrl: '/other-businesses',
    order: 3,
    isActive: true,
    assignedPages: ['Home', 'Other Businesses'],
  },
];

// Unified Centralized Reusable Assets Registry
export const SEED_ASSETS = [
  // 1. Sliders & Carousels
  ...SEED_SLIDERS.map((sl) => ({
    id: sl.id,
    type: 'slider',
    title: sl.title,
    slug: sl.id,
    category: sl.category || 'Hero Slider',
    description: sl.caption || '',
    image: sl.image || '',
    isActive: sl.isActive !== false,
    order: sl.order || 0,
    assignedPages: sl.assignedPages || ['Home'],
    data: {
      caption: sl.caption,
      buttonLabel: sl.buttonLabel || 'Learn More',
      buttonUrl: sl.buttonUrl || '/projects',
    },
  })),
  // 1. Projects
  ...SEED_PROJECTS.map((p) => ({
    id: p.id,
    type: 'project',
    title: p.name,
    slug: p.slug,
    category: p.category,
    description: p.description || p.tagline,
    image: p.image,
    gallery: p.gallery || [],
    isActive: p.published !== false,
    order: p.order || 0,
    assignedPages: ['Home', 'Projects'],
    data: {
      location: p.location,
      year: p.year,
      status: p.status,
      tagline: p.tagline,
      specs: p.specs || {},
      buttonLabel: 'View Project Details',
      buttonLink: `/projects/${p.slug}`,
    },
  })),

  // 2. Testimonials
  ...SEED_TESTIMONIALS.map((t) => ({
    id: t.id,
    type: 'testimonial',
    title: t.author,
    slug: t.id,
    category: t.company || 'Client Review',
    description: t.content,
    image: '',
    isActive: t.approved !== false,
    order: t.order || 0,
    assignedPages: t.id === 'test_1' ? ['Home', 'About Us'] : ['Home'],
    data: {
      author: t.author,
      role: t.role,
      company: t.company,
      rating: t.rating || 5,
      project: t.project,
    },
  })),

  // 3. FAQs
  ...SEED_FAQS.map((f) => ({
    id: f.id,
    type: 'faq',
    title: f.question,
    slug: f.id,
    category: f.category,
    description: f.answer,
    image: '',
    isActive: true,
    order: f.order || 0,
    assignedPages: f.id === 'faq_1' ? ['Home', 'Projects'] : f.id === 'faq_2' ? ['Home', 'Contact Us'] : ['Home'],
    data: {
      question: f.question,
      answer: f.answer,
    },
  })),

  // 4. Services
  ...SEED_SERVICES.map((s) => ({
    id: s.id,
    type: 'service',
    title: s.title,
    slug: s.slug,
    category: s.category,
    description: s.description,
    image: s.image,
    isActive: s.isActive !== false,
    order: s.order || 0,
    assignedPages: s.assignedPages,
    data: {
      icon: s.icon,
      url: s.url,
      buttonLabel: s.buttonLabel,
      buttonLink: s.buttonLink,
    },
  })),

  // 5. Founders & Leadership
  ...SEED_FOUNDERS.map((f) => ({
    id: f.id,
    type: 'founder',
    title: f.name,
    slug: f.id,
    category: 'Leadership',
    description: f.bio,
    image: f.image,
    isActive: true,
    order: f.order || 0,
    assignedPages: ['About Us', 'Founders'],
    data: {
      role: f.role,
      bio: f.bio,
    },
  })),

  // 6. Group Ventures & Affiliates
  ...SEED_BUSINESSES.map((b) => ({
    id: b.id,
    type: 'business',
    title: b.name,
    slug: b.slug,
    category: b.category,
    description: b.description,
    image: b.image,
    isActive: true,
    order: b.order || 0,
    assignedPages: ['Home', 'Other Businesses'],
    data: {
      link: `/other-businesses`,
    },
  })),
];

export const SEED_INQUIRIES = [];

export const SEED_FALLBACK = {
  projects: SEED_PROJECTS,
  testimonials: SEED_TESTIMONIALS,
  faqs: SEED_FAQS,
  founders: SEED_FOUNDERS,
  businesses: SEED_BUSINESSES,
  services: SEED_SERVICES,
  sliders: SEED_SLIDERS,
  assets: SEED_ASSETS,
  blogs: SEED_BLOGS,
  media: SEED_MEDIA,
  pages: SEED_PAGES,
  inquiries: [],
  navigation: [
    {
      id: 'menu_main',
      name: 'Main Header Navigation',
      location: 'header',
      items: [
        { id: 'nav_1', label: 'Home', url: '/', is_active: true, order: 1 },
        { id: 'nav_2', label: 'About Us', url: '/about-us', is_active: true, order: 2 },
        { id: 'nav_3', label: 'Projects', url: '/projects', is_active: true, order: 3 },
        { id: 'nav_4', label: 'Other Businesses', url: '/other-businesses', is_active: true, order: 4 },
        { id: 'nav_5', label: 'Insights', url: '/blogs', is_active: true, order: 5 },
        { id: 'nav_6', label: 'Contact', url: '/contact', is_active: true, order: 6 },
      ],
    },
  ],
  activityLogs: [],
};
