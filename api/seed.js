import bcrypt from 'bcryptjs';

export async function getSeedData() {
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('admin123', salt);

  return {
    users: [
      {
        id: 'usr_admin',
        name: 'Administrator',
        email: 'admin@bothrabuildtech.com',
        passwordHash,
        role: 'super_admin',
        permissions: ['*'],
      },
    ],
    projects: [
      {
        id: 'prj_1',
        name: 'Jaipur IT Park',
        slug: 'jaipur-it-park',
        category: 'Commercial',
        status: 'Completed',
        location: 'Sitapura, Jaipur',
        year: '2023',
        tagline: 'A 250,000 sq.ft state-of-the-art tech campus with LEED Gold certification.',
        description: 'Engineered for high-density tech operations, featuring seismic-resilient frame engineering, double-glazed energy facades, and integrated solar microgrids.',
        image: '/city-office-skyline.jpg',
        gallery: ['/city-office-skyline.jpg', '/blue-glass-tower-angle.jpg', '/architecture-geometric-facade.jpg'],
        specs: {
          'Total Area': '250,000 sq.ft',
          'Floors': 'G + 14',
          'Structural Consultant': 'Bothra Engineering Guild',
          'Completion': 'Q4 2023',
          'Certification': 'IGBC Gold',
        },
        published: true,
        featured: true,
        order: 1,
      },
      {
        id: 'prj_2',
        name: 'Bothra Residency',
        slug: 'bothra-residency',
        category: 'Residential',
        status: 'Ongoing',
        location: 'Civil Lines, Jaipur',
        year: '2025',
        tagline: 'Ultra-luxury architectural living blending Rajasthan sandstone with modern minimalism.',
        description: 'Bespoke low-density residential towers incorporating passive courtyard cooling, rainwater recharge wells, and private cantilever balconies.',
        image: '/architecture-curved-white-facade.jpg',
        gallery: ['/architecture-curved-white-facade.jpg', '/architecture-apartment-corner.jpg'],
        specs: {
          'Units': '48 Exclusive Residences',
          'Floors': 'G + 10',
          'Architect': 'Studio Vistas Jaipur',
          'Target Delivery': 'Q3 2025',
        },
        published: true,
        featured: true,
        order: 2,
      },
      {
        id: 'prj_3',
        name: 'Apex Commercial Hub',
        slug: 'apex-commercial-hub',
        category: 'Commercial',
        status: 'Upcoming',
        location: 'Tonk Road, Jaipur',
        year: '2026',
        tagline: 'Next-generation Grade-A retail and corporate suites situated on Jaipur arterial corridor.',
        description: 'A multi-modal mixed commercial hub featuring pillarless trade halls, multi-level automated parking, and high-speed fiber backbone.',
        image: '/dark-office-tower.jpg',
        gallery: ['/dark-office-tower.jpg', '/architecture-minimal-blue-building.jpg'],
        specs: {
          'Built-up Area': '420,000 sq.ft',
          'Status': 'Site Excavation Underway',
          'Architectural Style': 'Contemporary International',
        },
        published: true,
        featured: true,
        order: 3,
      },
      {
        id: 'prj_4',
        name: 'Heritage Court',
        slug: 'heritage-court',
        category: 'Heritage Restoration',
        status: 'Completed',
        location: 'Walled City, Jaipur',
        year: '2022',
        tagline: 'Careful structural stabilization and adaptive reuse of historic stone arcades.',
        description: 'Precision heritage conservation utilizing original lime-mortar craftsmanship combined with subterranean structural underpinning.',
        image: '/architecture-white-tower.jpg',
        gallery: ['/architecture-white-tower.jpg'],
        specs: {
          'Conservation Guild': 'Bothra Heritage Guild',
          'Scope': 'Restoration & Adaptive Retrofit',
          'Completed': '2022',
        },
        published: true,
        featured: false,
        order: 4,
      },
      {
        id: 'prj_5',
        name: 'Riverside Corporate Towers',
        slug: 'riverside-corporate-towers',
        category: 'Infrastructure',
        status: 'Ongoing',
        location: 'Mansarovar Extension, Jaipur',
        year: '2025',
        tagline: 'Twin corporate monoliths engineered with post-tensioned flat slabs.',
        description: 'Corporate headquarters campus featuring wind-tunnel tested aerodynamic profiles, zero-discharge water treatment, and high thermal mass concrete.',
        image: '/blue-glass-tower-angle.jpg',
        gallery: ['/blue-glass-tower-angle.jpg', '/city-office-skyline.jpg'],
        specs: {
          'Height': '68 Metres',
          'Structural System': 'PT Slabs & Shear Walls',
          'Anticipated Handover': '2025',
        },
        published: true,
        featured: false,
        order: 5,
      },
      {
        id: 'prj_6',
        name: 'Skyline Business Centre',
        slug: 'skyline-business-centre',
        category: 'Commercial',
        status: 'Upcoming',
        location: 'Ajmer Road Highway, Jaipur',
        year: '2026',
        tagline: 'Logistics and enterprise command center serving Delhi-Mumbai Industrial Corridor.',
        description: 'Heavy-duty industrial and corporate park offering heavy floor loadings, wide vehicular turning radials, and intelligent building BMS.',
        image: '/architecture-geometric-facade.jpg',
        gallery: ['/architecture-geometric-facade.jpg'],
        specs: {
          'Land Extent': '12.5 Acres',
          'Zoning': 'Industrial / Enterprise Commercial',
        },
        published: true,
        featured: false,
        order: 6,
      },
    ],
    reviews: [
      {
        id: 'rev_1',
        author: 'Rahul Sharma',
        role: 'Director of Facilities',
        company: 'Horizon Corp India',
        content: 'Bothra Buildtech delivered our 250,000 sq.ft campus 3 weeks ahead of schedule. Their structural discipline and transparent milestone accounting set an industry benchmark.',
        rating: 5,
        project: 'Jaipur IT Park',
        approved: true,
        featured: true,
        order: 1,
      },
      {
        id: 'rev_2',
        author: 'Priya Patel',
        role: 'Chief Operating Officer',
        company: 'Apex Retail Ventures',
        content: 'From soil testing to final facade glazing, the engineering rigor demonstrated by the Bothra team was exemplary. A partner who genuinely values long-term structural integrity.',
        rating: 5,
        project: 'Apex Commercial Hub',
        approved: true,
        featured: true,
        order: 2,
      },
      {
        id: 'rev_3',
        author: 'Amit Singhania',
        role: 'Managing Partner',
        company: 'Rajasthan Logistics & Infra',
        content: 'High-quality stonecraft combined with modern MEP systems. Bothra Buildtech brought rare architectural poise to our regional command headquarters.',
        rating: 5,
        project: 'Skyline Business Centre',
        approved: true,
        featured: true,
        order: 3,
      },
      {
        id: 'rev_4',
        author: 'Vikram Mehta',
        role: 'VP Infrastructure',
        company: 'Silverline Group',
        content: 'Zero compromise on construction quality. Every structural inspection passed first-time with flying colors. Highly recommended for enterprise projects.',
        rating: 5,
        project: 'Riverside Corporate Towers',
        approved: true,
        featured: true,
        order: 4,
      },
      {
        id: 'rev_5',
        author: 'Sunita Roy',
        role: 'Chief Architect',
        company: 'Studio Vistas Design',
        content: 'Working with Bothra Buildtech as an architectural consultant has been seamless. They treat design drawings with reverence and execute cantilever details with flawless precision.',
        rating: 5,
        project: 'Bothra Residency',
        approved: true,
        featured: true,
        order: 5,
      },
    ],
    blogs: [
      {
        id: 'blg_1',
        title: 'The Future of Sustainable Urban Infrastructure in Rajasthan',
        slug: 'future-sustainable-urban-infrastructure-rajasthan',
        excerpt: 'How arid zone architecture, thermal mass engineering, and localized rainwater harvesting are redefining contemporary commercial developments.',
        content: `### The Arid Climate Imperative

Developing large-scale commercial real estate across Rajasthan requires a fundamental understanding of diurnal temperature swings, solar insolation, and groundwater conservation. 

At Bothra Buildtech, sustainable engineering is not an afterthought added to marketing brochures—it is the governing axis of our structural design.

#### Key Engineering Strategies:
1. **High-Thermal Mass Stone Facades:** Utilizing regional sandstone claddings to naturally retard peak solar heat gain during daytime hours.
2. **Subterranean Rain Harvesting:** Deep subterranean recharge wells capturing 100% of seasonal monsoon precipitation.
3. **Passive Aerodynamic Orientation:** Shaping floor plates along dominant wind corridors to facilitate low-energy stack ventilation.

As Jaipur expands into a premier north-Indian tech corridor, commercial architecture must marry modern glass elegance with timeless regional climatology.`,
        coverImage: '/city-office-skyline.jpg',
        author: 'Rajesh Bothra, MD',
        tags: ['Sustainability', 'Engineering', 'Architecture'],
        readTime: '4 min read',
        status: 'published',
        publishedAt: new Date('2026-08-15'),
      },
      {
        id: 'blg_2',
        title: 'Integrating Traditional Stonecraft with Modern High-Rise Engineering',
        slug: 'integrating-traditional-stonecraft-modern-high-rise',
        excerpt: 'Examining the structural mechanics of marrying hand-hewn Jodhpur stone masonry with post-tensioned concrete structural frames.',
        content: `### 40 Years of Rajasthan Craftsmanship Meets Modern FEA

Rajasthan's stonecraft tradition is recognized globally for its endurance and monumental beauty. However, integrating natural sandstone into multi-storey commercial frames requires sophisticated structural analysis.

In our recent projects, we have successfully developed stainless-steel dry-cladding pin brackets that isolate natural stone panels from structural frame deflections, allowing the masonry to breathe without risk of thermal stress fractures.

#### Benefits of Modern Stone Integration:
- **Zero Paint Maintenance:** Natural stone matures gracefully across decades without synthetic re-coatings.
- **Acoustic Dampening:** High density provides unmatched interior acoustic attenuation against urban traffic.
- **Cultural Identity:** Buildings that belong proudly to their landscape rather than mimicking generic glass boxes.`,
        coverImage: '/architecture-geometric-facade.jpg',
        author: 'Amit Bothra, Director of Projects',
        tags: ['Craftsmanship', 'Innovation', 'Construction'],
        readTime: '5 min read',
        status: 'published',
        publishedAt: new Date('2026-09-20'),
      },
      {
        id: 'blg_3',
        title: 'How Precision Structural Planning Maximizes Lifecycle Property Value',
        slug: 'precision-structural-planning-property-value',
        excerpt: 'Why investing in higher-grade concrete mix designs and MEP conduit planning reduces long-term operational costs by over 40%.',
        content: `### Beyond First-Day Construction Cost

When evaluating real-estate development ROI, the initial construction capital expenditure represents only 20% to 25% of total 30-year lifecycle expenditure. The remaining 75% is dictated by facility operations, HVAC energy consumption, and structural maintenance.

By implementing strict BIM coordination, anti-corrosive epoxy rebar coatings, and oversized service chases during the foundation phase, Bothra Buildtech projects safeguard commercial tenants and institutional owners against premature obsolescence.`,
        coverImage: '/dark-office-tower.jpg',
        author: 'Ankit Bothra, Finance & Strategy',
        tags: ['Real Estate', 'Value Engineering', 'Leadership'],
        readTime: '3 min read',
        status: 'published',
        publishedAt: new Date('2026-10-10'),
      },
    ],
    media: [
      { id: 'med_1', title: 'City Office Skyline', url: '/city-office-skyline.jpg', category: 'Commercial' },
      { id: 'med_2', title: 'Curved White Facade', url: '/architecture-curved-white-facade.jpg', category: 'Residential' },
      { id: 'med_3', title: 'Blue Glass Tower Angle', url: '/blue-glass-tower-angle.jpg', category: 'Commercial' },
      { id: 'med_4', title: 'Geometric Facade', url: '/architecture-geometric-facade.jpg', category: 'Commercial' },
      { id: 'med_5', title: 'White Tower Detail', url: '/architecture-white-tower.jpg', category: 'Heritage' },
      { id: 'med_6', title: 'Minimalist Blue Building', url: '/architecture-minimal-blue-building.jpg', category: 'Commercial' },
    ],
    pages: [
      {
        id: 'pg_home',
        title: 'Home',
        slug: 'home',
        path: '/',
        templateKey: 'standard',
        status: 'published',
        isIndexable: true,
        seo: {
          title: 'Bothra Buildtech | Building spaces. Shaping tomorrow.',
          description: 'A construction and real-estate development brand shaped by architectural rigor, sustainable engineering, and 40 years of Rajasthan heritage.',
        },
        sections: [
          {
            id: 'sec_hero',
            type: 'hero',
            order: 1,
            isVisible: true,
            data: {
              heading: 'BUILDING SPACES. SHAPING TOMORROW.',
              subheading: 'A construction & development brand',
              description: 'Thoughtful places begin with a clear vision. Discover the next chapter of Bothra Buildtech.',
              backgroundImage: '/city-office-skyline.jpg',
              buttonLabel: 'Explore Projects',
              buttonUrl: '/projects',
            },
          },
          {
            id: 'sec_featured',
            type: 'featured_projects',
            order: 2,
            isVisible: true,
            data: {
              heading: 'Flagship Developments',
              subheading: 'Selected Work',
              description: 'A look across completed, ongoing and upcoming developments.',
            },
          },
          {
            id: 'sec_testimonials',
            type: 'testimonials',
            order: 3,
            isVisible: true,
            data: {
              heading: 'Client Perspectives',
              subheading: 'Trust & Reputation',
            },
          },
          {
            id: 'sec_cta',
            type: 'cta',
            order: 4,
            isVisible: true,
            data: {
              heading: 'Let’s build what’s next.',
              subheading: 'Start a conversation',
              description: 'For project or company inquiries, reach out to our architectural and engineering team.',
              primaryBtnLabel: 'Contact us',
              primaryBtnUrl: '/contact',
            },
          },
        ],
      },
      {
        id: 'pg_about',
        title: 'About Us',
        slug: 'about-us',
        path: '/about-us',
        templateKey: 'standard',
        status: 'published',
        isIndexable: true,
        seo: {
          title: 'About Bothra Buildtech | History & Vision',
          description: 'An introduction to Bothra Buildtech, our Rajasthan craftsmanship heritage, and core engineering philosophy.',
        },
        sections: [
          {
            id: 'sec_about_hero',
            type: 'hero',
            order: 1,
            isVisible: true,
            data: {
              heading: 'A place to begin. A purpose to build.',
              subheading: 'About Bothra Buildtech',
              description: 'An introduction to the brand, its story and the principles behind its work.',
              backgroundImage: '/architecture-minimal-blue-building.jpg',
            },
          },
        ],
      },
    ],
    inquiries: [],
  };
}
