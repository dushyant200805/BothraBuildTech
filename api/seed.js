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
    ],
    pages: [
  {
    "id": "pg_home",
    "title": "Home Page",
    "slug": "home",
    "path": "/",
    "templateKey": "standard",
    "status": "published",
    "isIndexable": true,
    "seo": {
      "title": "Bothra Buildtech | Building spaces. Shaping tomorrow.",
      "description": "A construction and real-estate development brand shaped by architectural rigor, sustainable engineering, and 40 years of Rajasthan heritage."
    },
    "sections": [
      {
        "id": "sec_hero",
        "type": "hero",
        "section_type": "hero",
        "order": 1,
        "display_order": 1,
        "isVisible": true,
        "is_enabled": true,
        "data": {
          "heading": "BUILDING SPACES. SHAPING TOMORROW.",
          "subheading": "A construction & development brand",
          "description": "Thoughtful places begin with a clear vision. Discover the next chapter of Bothra Buildtech.",
          "backgroundImage": "/city-office-skyline.jpg",
          "buttonLabel": "Explore Projects",
          "buttonUrl": "/projects",
          "secondaryBtnLabel": "Discover our story",
          "secondaryBtnUrl": "/about-us"
        },
        "section_data": {
          "heading": "BUILDING SPACES. SHAPING TOMORROW.",
          "subheading": "A construction & development brand",
          "description": "Thoughtful places begin with a clear vision. Discover the next chapter of Bothra Buildtech.",
          "backgroundImage": "/city-office-skyline.jpg",
          "buttonLabel": "Explore Projects",
          "buttonUrl": "/projects",
          "secondaryBtnLabel": "Discover our story",
          "secondaryBtnUrl": "/about-us"
        }
      },
      {
        "id": "sec_intro",
        "type": "text_image",
        "section_type": "text_image",
        "order": 2,
        "display_order": 2,
        "isVisible": true,
        "is_enabled": true,
        "data": {
          "heading": "Good spaces start with good questions.",
          "subheading": "A considered beginning",
          "content": "Bothra Buildtech is a construction and real-estate development brand. Company history, capabilities and project information will be added here once approved details are available.",
          "imageUrl": "/architecture-curved-white-facade.jpg",
          "imagePlacement": "right",
          "buttonLabel": "Discover more",
          "buttonUrl": "/about-us"
        },
        "section_data": {
          "heading": "Good spaces start with good questions.",
          "subheading": "A considered beginning",
          "content": "Bothra Buildtech is a construction and real-estate development brand. Company history, capabilities and project information will be added here once approved details are available.",
          "imageUrl": "/architecture-curved-white-facade.jpg",
          "imagePlacement": "right",
          "buttonLabel": "Discover more",
          "buttonUrl": "/about-us"
        }
      },
      {
        "id": "sec_approach",
        "type": "cta",
        "section_type": "cta",
        "order": 3,
        "display_order": 3,
        "isVisible": true,
        "is_enabled": true,
        "data": {
          "heading": "Place, purpose and possibility.",
          "subheading": "Our approach",
          "description": "We believe the built environment should feel considered at every scale. Our specific approach and services are being confirmed.",
          "primaryBtnLabel": "Read about our approach",
          "primaryBtnUrl": "/about-us",
          "bgTheme": "indigo"
        },
        "section_data": {
          "heading": "Place, purpose and possibility.",
          "subheading": "Our approach",
          "description": "We believe the built environment should feel considered at every scale. Our specific approach and services are being confirmed.",
          "primaryBtnLabel": "Read about our approach",
          "primaryBtnUrl": "/about-us",
          "bgTheme": "indigo"
        }
      },
      {
        "id": "sec_featured",
        "type": "featured_projects",
        "section_type": "featured_projects",
        "order": 4,
        "display_order": 4,
        "isVisible": true,
        "is_enabled": true,
        "data": {
          "heading": "Our projects",
          "subheading": "Selected work",
          "subtitle": "A look across completed, ongoing and upcoming developments.",
          "count": 3
        },
        "section_data": {
          "heading": "Our projects",
          "subheading": "Selected work",
          "subtitle": "A look across completed, ongoing and upcoming developments.",
          "count": 3
        }
      },
      {
        "id": "sec_process",
        "type": "timeline",
        "section_type": "timeline",
        "order": 5,
        "display_order": 5,
        "isVisible": true,
        "is_enabled": true,
        "data": {
          "heading": "Thoughtful at every step.",
          "subheading": "From idea to place",
          "description": "A clear framework helps every decision feel connected.",
          "items": [
            {
              "year": "01",
              "title": "Plan",
              "description": "Start with place, people and purpose."
            },
            {
              "year": "02",
              "title": "Build",
              "description": "Bring the vision into physical form."
            },
            {
              "year": "03",
              "title": "Deliver",
              "description": "Create a lasting sense of place."
            }
          ]
        },
        "section_data": {
          "heading": "Thoughtful at every step.",
          "subheading": "From idea to place",
          "description": "A clear framework helps every decision feel connected.",
          "items": [
            {
              "year": "01",
              "title": "Plan",
              "description": "Start with place, people and purpose."
            },
            {
              "year": "02",
              "title": "Build",
              "description": "Bring the vision into physical form."
            },
            {
              "year": "03",
              "title": "Deliver",
              "description": "Create a lasting sense of place."
            }
          ]
        }
      },
      {
        "id": "sec_group",
        "type": "business_showcase",
        "section_type": "business_showcase",
        "order": 6,
        "display_order": 6,
        "isVisible": true,
        "is_enabled": true,
        "data": {
          "heading": "A broader point of view.",
          "subheading": "Business references",
          "subtitle": "The following names and official references were supplied for review."
        },
        "section_data": {
          "heading": "A broader point of view.",
          "subheading": "Business references",
          "subtitle": "The following names and official references were supplied for review."
        }
      },
      {
        "id": "sec_faq",
        "type": "faq",
        "section_type": "faq",
        "order": 7,
        "display_order": 7,
        "isVisible": true,
        "is_enabled": true,
        "data": {
          "heading": "Good to know.",
          "subheading": "A few answers"
        },
        "section_data": {
          "heading": "Good to know.",
          "subheading": "A few answers"
        }
      },
      {
        "id": "sec_testimonials",
        "type": "testimonials",
        "section_type": "testimonials",
        "order": 8,
        "display_order": 8,
        "isVisible": true,
        "is_enabled": true,
        "data": {
          "heading": "Client Perspectives",
          "subheading": "Trust & Reputation"
        },
        "section_data": {
          "heading": "Client Perspectives",
          "subheading": "Trust & Reputation"
        }
      },
      {
        "id": "sec_cta",
        "type": "cta",
        "section_type": "cta",
        "order": 9,
        "display_order": 9,
        "isVisible": true,
        "is_enabled": true,
        "data": {
          "heading": "Let’s build what’s next.",
          "subheading": "Start a conversation",
          "description": "For project or company inquiries, reach out to our architectural and engineering team.",
          "primaryBtnLabel": "Contact us",
          "primaryBtnUrl": "/contact"
        },
        "section_data": {
          "heading": "Let’s build what’s next.",
          "subheading": "Start a conversation",
          "description": "For project or company inquiries, reach out to our architectural and engineering team.",
          "primaryBtnLabel": "Contact us",
          "primaryBtnUrl": "/contact"
        }
      },
      {
        "id": "sec_statistics_1795589930738",
        "section_type": "statistics",
        "label": "Statistics Section",
        "is_enabled": true,
        "display_order": 10,
        "section_data": {
          "heading": "Our Impact in Numbers",
          "subheading": "",
          "description": "Section descriptive text...",
          "content": "Section descriptive text...",
          "buttonLabel": "",
          "buttonUrl": "",
          "stats": [
            {
              "number": "35",
              "suffix": "+",
              "label": "Years of Trust"
            },
            {
              "number": "1.2",
              "suffix": "M",
              "label": "Sq. Ft. Delivered"
            },
            {
              "number": "18",
              "suffix": "+",
              "label": "Landmark Projects"
            },
            {
              "number": "100",
              "suffix": "%",
              "label": "On-Time Completion"
            }
          ]
        }
      }
    ],
    "updatedAt": "2026-11-25T06:58:57.327Z"
  },
  {
    "id": "pg_about",
    "title": "About Us",
    "slug": "about-us",
    "path": "/about-us",
    "templateKey": "standard",
    "status": "published",
    "isIndexable": true,
    "seo": {
      "title": "About Bothra Buildtech | History & Vision",
      "description": "An introduction to Bothra Buildtech, our Rajasthan craftsmanship heritage, and core engineering philosophy."
    },
    "sections": [
      {
        "id": "sec_about_hero",
        "type": "hero",
        "order": 1,
        "isVisible": true,
        "data": {
          "heading": "A place to begin. A purpose to build.",
          "subheading": "About Bothra Buildtech",
          "description": "An introduction to the brand, its story and the principles behind its work.",
          "backgroundImage": "/architecture-minimal-blue-building.jpg"
        }
      },
      {
        "id": "sec_about_story",
        "type": "text_image",
        "order": 2,
        "isVisible": true,
        "data": {
          "heading": "Building with clarity, from the ground up.",
          "subheading": "Our story",
          "description": "For now, this page provides a framework for the company’s story rather than presenting unconfirmed milestones as fact.",
          "imageUrl": "/architecture-minimal-blue-building.jpg",
          "buttonLabel": "Connect with us",
          "buttonUrl": "/contact"
        }
      },
      {
        "id": "sec_about_vision",
        "type": "rich_text",
        "order": 3,
        "isVisible": true,
        "data": {
          "heading": "Grounded in a point of view.",
          "subheading": "Vision & mission",
          "description": "Vision and mission statement awaiting confirmation."
        }
      },
      {
        "id": "sec_about_values",
        "type": "rich_text",
        "order": 4,
        "isVisible": true,
        "data": {
          "heading": "Core values",
          "subheading": "What matters",
          "description": "Approved company values, quality philosophy, and leadership principles."
        }
      },
      {
        "id": "sec_about_founders_link",
        "type": "cta",
        "order": 5,
        "isVisible": true,
        "data": {
          "heading": "Meet the people behind the work.",
          "subheading": "Next",
          "buttonLabel": "Founders information",
          "buttonUrl": "/about-us/founders"
        }
      }
    ]
  },
  {
    "id": "pg_founders",
    "title": "Founders & Our Story",
    "slug": "founders",
    "path": "/about-us/founders",
    "templateKey": "standard",
    "status": "published",
    "isIndexable": true,
    "seo": {
      "title": "Founders & Leadership | Bothra Buildtech",
      "description": "Meet the executive leadership and founders of Bothra Buildtech guiding four decades of excellence."
    },
    "sections": [
      {
        "id": "sec_founders_hero",
        "type": "hero",
        "order": 1,
        "isVisible": true,
        "data": {
          "heading": "The people behind the vision.",
          "subheading": "Leadership",
          "description": "Meet the founders, directors and architects shaping our developments and guiding our principles.",
          "backgroundImage": "/architecture-minimal-blue-building.jpg"
        }
      },
      {
        "id": "sec_fnd_talent",
        "type": "cta",
        "order": 2,
        "isVisible": true,
        "data": {
          "heading": "Looking for the right partners for your vision?",
          "subheading": "Executive Partnerships",
          "description": "Connect with the leadership and engineering minds behind Bothra Buildtech.",
          "buttonLabel": "Connect with leadership",
          "buttonUrl": "/contact"
        }
      },
      {
        "id": "sec_fnd_grid",
        "type": "founders",
        "order": 3,
        "isVisible": true,
        "data": {
          "heading": "Meet the founders",
          "subheading": "Executive leadership",
          "description": "Visionary guidance driving our construction standards, architectural integrity, and client trust."
        }
      },
      {
        "id": "sec_fnd_showcase",
        "type": "full_image",
        "order": 4,
        "isVisible": true,
        "data": {
          "heading": "Built on integrity. Guided by experience.",
          "subheading": "Architectural governance",
          "description": "Our founders unite strategic capital allocation with architectural and civil engineering rigor.",
          "backgroundImage": "/dark-office-tower.jpg"
        }
      },
      {
        "id": "sec_fnd_metrics",
        "type": "statistics",
        "order": 5,
        "isVisible": true,
        "data": {
          "heading": "Our skills & track record",
          "subheading": "Verified metrics",
          "description": "Leading with architectural discipline, precision engineering, and modern sustainable design across large-scale developments."
        }
      }
    ]
  },
  {
    "id": "pg_projects",
    "title": "Projects Portfolio",
    "slug": "projects",
    "path": "/projects",
    "templateKey": "standard",
    "status": "published",
    "isIndexable": true,
    "seo": {
      "title": "Selected Projects | Bothra Buildtech Developments",
      "description": "Discover landmark commercial towers, luxury residences, and sustainable industrial parks."
    },
    "sections": [
      {
        "id": "sec_projects_hero",
        "type": "hero",
        "order": 1,
        "isVisible": true,
        "data": {
          "heading": "Projects, with purpose.",
          "subheading": "Our work",
          "description": "Browse our portfolio of developments and landmark projects built with architectural rigor.",
          "backgroundImage": "/architecture-white-tower.jpg"
        }
      },
      {
        "id": "sec_prj_overview",
        "type": "rich_text",
        "order": 2,
        "isVisible": true,
        "data": {
          "heading": "Status & Verification Overview",
          "subheading": "Current Portfolio",
          "description": "Verified development phases across luxury residential and commercial hubs."
        }
      },
      {
        "id": "sec_prj_directory",
        "type": "featured_projects",
        "order": 3,
        "isVisible": true,
        "data": {
          "heading": "Landmark Developments",
          "subheading": "Directory",
          "description": "Completed, ongoing, and upcoming developments."
        }
      },
      {
        "id": "sec_prj_testimonials",
        "type": "testimonials",
        "order": 4,
        "isVisible": true,
        "data": {
          "heading": "Projects built on trust.",
          "subheading": "Endorsements",
          "description": "What our institutional partners and homeowners say."
        }
      }
    ]
  },
  {
    "id": "pg_businesses",
    "title": "Other Businesses",
    "slug": "other-businesses",
    "path": "/other-businesses",
    "templateKey": "standard",
    "status": "published",
    "isIndexable": true,
    "seo": {
      "title": "Group Companies & Affiliated Businesses | Bothra Group",
      "description": "Bothra Group enterprise ecosystem spanning international trade, tea agriculture, and world-class education."
    },
    "sections": [
      {
        "id": "sec_businesses_hero",
        "type": "hero",
        "order": 1,
        "isVisible": true,
        "data": {
          "heading": "Different disciplines. Distinct identities.",
          "subheading": "Business directory",
          "description": "Explore the broader business ecosystem, affiliated ventures and enterprise initiatives associated with Bothra Group.",
          "backgroundImage": "/architecture-apartment-corner.jpg"
        }
      },
      {
        "id": "sec_biz_overview",
        "type": "rich_text",
        "order": 2,
        "isVisible": true,
        "data": {
          "heading": "Diversified Operations",
          "subheading": "Enterprise Portfolio",
          "description": "Diversified operations spanning international trade, tea agriculture, and world-class education."
        }
      },
      {
        "id": "sec_biz_showcase",
        "type": "business_showcase",
        "order": 3,
        "isVisible": true,
        "data": {
          "heading": "Affiliated Enterprise Portfolio",
          "subheading": "Cross-sector leadership",
          "description": "Diversified business entities operating across international supply chains, agro-plantations, and accredited academic institutions."
        }
      },
      {
        "id": "sec_biz_vision",
        "type": "text_image",
        "order": 4,
        "isVisible": true,
        "data": {
          "heading": "Integrated scale across industry sectors.",
          "subheading": "Multidisciplinary strength",
          "description": "From large-scale real-estate developments to international trade and academic institutions.",
          "imageUrl": "/tea-plantation-misty-hills.jpg"
        }
      },
      {
        "id": "sec_biz_gallery",
        "type": "image_gallery",
        "order": 5,
        "isVisible": true,
        "data": {
          "heading": "Enterprise & Asset Gallery",
          "subheading": "Visual Archive",
          "description": "A curated visual index of facilities, plantations, and architectural sites."
        }
      }
    ]
  },
  {
    "id": "pg_blogs",
    "title": "Insights & Articles",
    "slug": "blogs",
    "path": "/blogs",
    "templateKey": "standard",
    "status": "published",
    "isIndexable": true,
    "seo": {
      "title": "Architectural Insights & Engineering Perspectives | Bothra Buildtech",
      "description": "Articles on Rajasthani sandstone structural engineering, passive cooling in arid climates, and lifecycle construction planning."
    },
    "sections": [
      {
        "id": "sec_blogs_hero",
        "type": "hero",
        "order": 1,
        "isVisible": true,
        "data": {
          "heading": "Insights, research & perspective.",
          "subheading": "The journal",
          "description": "Critical thinking on architecture, engineering standards, urban density, and sustainable construction.",
          "backgroundImage": "/garden-pavilion-reflection.jpg"
        }
      },
      {
        "id": "sec_blg_feed",
        "type": "rich_text",
        "order": 2,
        "isVisible": true,
        "data": {
          "heading": "Latest Insights & Articles",
          "subheading": "Verified Feed",
          "description": "In-depth perspectives from our structural engineers and architectural leads."
        }
      }
    ]
  },
  {
    "id": "pg_contact",
    "title": "Contact Us",
    "slug": "contact",
    "path": "/contact",
    "templateKey": "standard",
    "status": "published",
    "isIndexable": true,
    "seo": {
      "title": "Contact Bothra Buildtech | Inquiries & Consultation",
      "description": "Get in touch with Bothra Buildtech for commercial leasing, residential purchases, or joint venture development opportunities."
    },
    "sections": [
      {
        "id": "sec_contact_hero",
        "type": "hero",
        "order": 1,
        "isVisible": true,
        "data": {
          "heading": "Start the conversation.",
          "subheading": "Get in touch",
          "description": "Whether you are inquiring about a project, partnership, or general information, we welcome your inquiry.",
          "backgroundImage": "/architecture-curved-white-facade.jpg"
        }
      },
      {
        "id": "sec_cnt_form",
        "type": "contact_form",
        "order": 2,
        "isVisible": true,
        "data": {
          "heading": "Direct Inquiry Desk",
          "subheading": "Connect",
          "description": "Send a message directly to our relationship and engineering desk."
        }
      },
      {
        "id": "sec_cnt_testimonials",
        "type": "testimonials",
        "order": 3,
        "isVisible": true,
        "data": {
          "heading": "A conversation starts here.",
          "subheading": "Client Trust",
          "description": "Endorsements from our partners."
        }
      }
    ]
  },
  {
    "id": "pg_privacy",
    "title": "Privacy Policy",
    "slug": "privacy-policy",
    "path": "/privacy-policy",
    "templateKey": "standard",
    "status": "published",
    "isIndexable": false,
    "seo": {
      "title": "Privacy Policy | Bothra Buildtech",
      "description": "Official privacy statement and data protection policy for Bothra Buildtech."
    },
    "sections": []
  },
  {
    "id": "pg_terms",
    "title": "Terms of Use",
    "slug": "terms-of-use",
    "path": "/terms-of-use",
    "templateKey": "standard",
    "status": "published",
    "isIndexable": false,
    "seo": {
      "title": "Terms of Use | Bothra Buildtech",
      "description": "Official terms and conditions for Bothra Buildtech."
    },
    "sections": []
  }
],
    inquiries: [],
  };
}
