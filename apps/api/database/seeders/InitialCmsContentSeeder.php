<?php

namespace Database\Seeders;

use App\Models\Business;
use App\Models\Faq;
use App\Models\Founder;
use App\Models\GroupCompany;
use App\Models\NavigationItem;
use App\Models\NavigationMenu;
use App\Models\Page;
use App\Models\PageSection;
use App\Models\Project;
use App\Models\Testimonial;
use App\Models\User;
use App\Models\WebsiteContent;
use Illuminate\Database\Seeder;

class InitialCmsContentSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::first();

        // 1. Navigation Menus
        $mainMenu = NavigationMenu::updateOrCreate(
            ['menu_key' => 'main'],
            [
                'name' => 'Main Navigation',
                'description' => 'Header navigation across all desktop and mobile screens.',
                'is_published' => true,
            ]
        );

        $footerMenu = NavigationMenu::updateOrCreate(
            ['menu_key' => 'footer'],
            [
                'name' => 'Footer Navigation',
                'description' => 'Links rendered in the global footer.',
                'is_published' => true,
            ]
        );

        $sidebarMenu = NavigationMenu::updateOrCreate(
            ['menu_key' => 'sidebar'],
            [
                'name' => 'Fullscreen Sidebar Menu',
                'description' => 'Full-screen split-panel navigation overlay.',
                'is_published' => true,
            ]
        );

        // 2. Initial CMS Pages
        // Page 1: Our Infrastructure
        $infraPage = Page::updateOrCreate(
            ['slug' => 'our-infrastructure'],
            [
                'title' => 'Our Infrastructure',
                'full_path' => '/our-infrastructure',
                'excerpt' => 'State-of-the-art engineering standards, advanced mechanized construction, and regional logistics network.',
                'template_key' => 'standard',
                'featured_image' => '/office-glass-facade-amber.jpg',
                'status' => 'published',
                'is_indexable' => true,
                'seo_title' => 'Our Infrastructure & Construction Standards | Bothra Buildtech',
                'seo_description' => 'Explore the advanced construction equipment, in-house quality testing laboratories, and project execution methodologies of Bothra Buildtech.',
                'og_image' => '/office-glass-facade-amber.jpg',
                'navigation_label' => 'Infrastructure',
                'show_in_navigation' => true,
                'navigation_menu_id' => $mainMenu->id,
                'navigation_order' => 4,
                'is_system' => false,
                'published_at' => now(),
                'created_by' => $admin?->id,
                'updated_by' => $admin?->id,
            ]
        );

        $infraPage->sections()->delete();

        // Hero Section
        PageSection::create([
            'page_id' => $infraPage->id,
            'section_type' => 'hero',
            'section_data' => [
                'heading' => 'Engineering Benchmarks That Stand the Test of Time',
                'subheading' => 'World-Class Infrastructure',
                'description' => 'From seismically resilient structural designs to German batching plants, Bothra Buildtech invests in cutting-edge construction technology across Eastern India.',
                'backgroundImage' => '/city-office-skyline.jpg',
                'buttonLabel' => 'Explore Landmark Projects',
                'buttonUrl' => '/projects',
                'textAlign' => 'left',
                'overlayStyle' => 'dark',
                'heightPreset' => 'screen',
            ],
            'display_order' => 1,
            'is_enabled' => true,
        ]);

        // Statistics Section
        PageSection::create([
            'page_id' => $infraPage->id,
            'section_type' => 'statistics',
            'section_data' => [
                'heading' => 'Operational Scale & Precision',
                'stats' => [
                    ['number' => '450', 'suffix' => 'K', 'label' => 'Tons of High-Grade Steel Processed'],
                    ['number' => '100', 'suffix' => '%', 'label' => 'In-House Quality Testing'],
                    ['number' => '12', 'suffix' => '+', 'label' => 'Heavy Machinery Units Deployed'],
                    ['number' => '0', 'suffix' => '', 'label' => 'Structural Safety Incidents'],
                ],
            ],
            'display_order' => 2,
            'is_enabled' => true,
        ]);

        // Text & Image Section
        PageSection::create([
            'page_id' => $infraPage->id,
            'section_type' => 'text_image',
            'section_data' => [
                'heading' => 'Mechanized Construction & Batching Precision',
                'content' => 'We deploy computerized concrete batching plants, hydraulic pile rigs, and precision transit mixers. Every cubic meter of reinforced concrete undergoes ultrasonic pulse velocity and compressive strength certification before placement.',
                'imageUrl' => '/architecture-apartment-corner.jpg',
                'imagePlacement' => 'right',
                'buttonLabel' => 'Consult Our Technical Team',
                'buttonUrl' => '/contact',
                'bgStyle' => 'alt',
            ],
            'display_order' => 3,
            'is_enabled' => true,
        ]);

        // Featured Projects Section
        PageSection::create([
            'page_id' => $infraPage->id,
            'section_type' => 'featured_projects',
            'section_data' => [
                'heading' => 'Showcase of Engineering Feats',
                'subtitle' => 'Landmark commercial towers and luxury residential spaces built upon our infrastructure.',
                'count' => 3,
                'categoryFilter' => 'all',
                'featuredOnly' => true,
                'layout' => 'grid',
            ],
            'display_order' => 4,
            'is_enabled' => true,
        ]);

        // Call-to-Action Section
        PageSection::create([
            'page_id' => $infraPage->id,
            'section_type' => 'cta',
            'section_data' => [
                'heading' => 'Partner With a Builder Who Prioritizes Structural Excellence',
                'description' => 'Schedule a walkthrough of our ongoing construction sites or meet our engineering leadership team.',
                'primaryBtnLabel' => 'Schedule a Site Visit',
                'primaryBtnUrl' => '/contact',
                'secondaryBtnLabel' => 'Browse Portfolio',
                'secondaryBtnUrl' => '/projects',
                'bgTheme' => 'indigo',
            ],
            'display_order' => 5,
            'is_enabled' => true,
        ]);

        // Page 2: Sustainable Practices
        $sustainPage = Page::updateOrCreate(
            ['slug' => 'sustainability'],
            [
                'title' => 'Sustainable Building',
                'full_path' => '/sustainability',
                'excerpt' => 'Our commitment to eco-conscious construction, rainwater harvesting, solar integration, and low-embodied carbon materials.',
                'template_key' => 'standard',
                'featured_image' => '/tea-garden-visitor.webp',
                'status' => 'published',
                'is_indexable' => true,
                'seo_title' => 'Sustainable Architecture & Green Initiatives | Bothra Buildtech',
                'seo_description' => 'Learn how Bothra Buildtech integrates solar arrays, rainwater harvesting systems, and recycled construction materials in modern real-estate development.',
                'og_image' => '/tea-garden-visitor.webp',
                'navigation_label' => 'Sustainability',
                'show_in_navigation' => true,
                'navigation_menu_id' => $footerMenu->id,
                'navigation_order' => 3,
                'is_system' => false,
                'published_at' => now(),
                'created_by' => $admin?->id,
                'updated_by' => $admin?->id,
            ]
        );

        $sustainPage->sections()->delete();

        PageSection::create([
            'page_id' => $sustainPage->id,
            'section_type' => 'hero',
            'section_data' => [
                'heading' => 'Green Architecture Harmonized with Nature',
                'subheading' => 'Ecological Responsibility',
                'description' => 'With roots in agricultural and tea estate stewardship, we design developments that minimize ecological disruption and prioritize resource circularity.',
                'backgroundImage' => '/tea-garden-visitor.webp',
                'buttonLabel' => 'Our Green Ethos',
                'buttonUrl' => '#practices',
                'textAlign' => 'left',
                'overlayStyle' => 'dark',
                'heightPreset' => 'screen',
            ],
            'display_order' => 1,
            'is_enabled' => true,
        ]);

        PageSection::create([
            'page_id' => $sustainPage->id,
            'section_type' => 'text_image',
            'section_data' => [
                'heading' => 'Energy Efficiency & Renewable Adoption',
                'content' => 'All commercial and residential towers built since 2020 incorporate rooftop solar arrays providing up to 40% of common-area energy requirements. Passive thermal ventilation strategies reduce HVAC cooling loads throughout hot humid months.',
                'imageUrl' => '/architecture-apartment-corner.jpg',
                'imagePlacement' => 'left',
                'buttonLabel' => 'Discover More',
                'buttonUrl' => '/about-us',
                'bgStyle' => 'default',
            ],
            'display_order' => 2,
            'is_enabled' => true,
        ]);

        PageSection::create([
            'page_id' => $sustainPage->id,
            'section_type' => 'faq',
            'section_data' => [
                'heading' => 'Green Building Inquiries',
                'category' => 'Sustainability',
            ],
            'display_order' => 3,
            'is_enabled' => true,
        ]);

        PageSection::create([
            'page_id' => $sustainPage->id,
            'section_type' => 'cta',
            'section_data' => [
                'heading' => 'Build a Greener Tomorrow with Bothra Buildtech',
                'description' => 'Discover residential and commercial properties designed with sustainable longevity.',
                'primaryBtnLabel' => 'Contact Our Green Team',
                'primaryBtnUrl' => '/contact',
                'secondaryBtnLabel' => 'View Projects',
                'secondaryBtnUrl' => '/projects',
                'bgTheme' => 'sandstone',
            ],
            'display_order' => 4,
            'is_enabled' => true,
        ]);

        // 3. Populate Main Navigation Items
        $mainMenu->allItems()->delete();
        $navItems = [
            ['label' => 'Home', 'destination_type' => 'internal_route', 'url' => '/', 'display_order' => 1],
            ['label' => 'About Us', 'destination_type' => 'internal_route', 'url' => '/about-us', 'display_order' => 2],
            ['label' => 'Projects', 'destination_type' => 'internal_route', 'url' => '/projects', 'display_order' => 3],
            ['label' => 'Our Infrastructure', 'destination_type' => 'cms_page', 'page_id' => $infraPage->id, 'url' => '/our-infrastructure', 'display_order' => 4],
            ['label' => 'Founders', 'destination_type' => 'internal_route', 'url' => '/founders', 'display_order' => 5],
            ['label' => 'Group Businesses', 'destination_type' => 'internal_route', 'url' => '/businesses', 'display_order' => 6],
            ['label' => 'Contact', 'destination_type' => 'internal_route', 'url' => '/contact', 'display_order' => 7],
        ];
        foreach ($navItems as $item) {
            $item['menu_id'] = $mainMenu->id;
            NavigationItem::create($item);
        }

        // 4. Populate Footer Navigation Items
        $footerMenu->allItems()->delete();
        $footerNavItems = [
            ['label' => 'About Bothra Group', 'destination_type' => 'internal_route', 'url' => '/about-us', 'display_order' => 1],
            ['label' => 'Residential & Commercial Projects', 'destination_type' => 'internal_route', 'url' => '/projects', 'display_order' => 2],
            ['label' => 'Our Infrastructure', 'destination_type' => 'cms_page', 'page_id' => $infraPage->id, 'url' => '/our-infrastructure', 'display_order' => 3],
            ['label' => 'Sustainable Building', 'destination_type' => 'cms_page', 'page_id' => $sustainPage->id, 'url' => '/sustainability', 'display_order' => 4],
            ['label' => 'Legal & Terms', 'destination_type' => 'internal_route', 'url' => '/legal', 'display_order' => 5],
            ['label' => 'Contact Us', 'destination_type' => 'internal_route', 'url' => '/contact', 'display_order' => 6],
        ];
        foreach ($footerNavItems as $item) {
            $item['menu_id'] = $footerMenu->id;
            NavigationItem::create($item);
        }

        // 5. Populate Sidebar Navigation Items
        $sidebarMenu->allItems()->delete();
        foreach ($navItems as $item) {
            $item['menu_id'] = $sidebarMenu->id;
            NavigationItem::create($item);
        }

        // 6. Seed Projects
        $projects = [
            [
                'title' => 'Bothra Heights',
                'slug' => 'bothra-heights',
                'category' => 'completed',
                'location' => 'Sevoke Road, Siliguri',
                'area' => '180,000 sq.ft',
                'completion_year' => '2023',
                'description' => 'A premier residential tower with panoramic views of the Eastern Himalayas, featuring 3 and 4 BHK luxury residences with integrated clubhouse amenities.',
                'image_url' => '/architecture-apartment-corner.jpg',
                'is_featured' => true,
                'status' => 'published',
                'display_order' => 1,
                'gallery' => ['/architecture-apartment-corner.jpg', '/architecture-curved-white-facade.jpg'],
                'features' => ['Rooftop infinity swimming pool', 'Multi-tier earthquake resistance', 'Centralized water purification', '24/7 biometric security'],
            ],
            [
                'title' => 'Bothra Commercial Hub',
                'slug' => 'bothra-commercial-hub',
                'category' => 'ongoing',
                'location' => 'Hill Cart Road, Siliguri',
                'area' => '250,000 sq.ft',
                'completion_year' => '2026',
                'description' => 'An Grade-A corporate office hub engineered for modern multinational firms, retail flagships, and banking institutions.',
                'image_url' => '/office-glass-facade-amber.jpg',
                'is_featured' => true,
                'status' => 'published',
                'display_order' => 2,
                'gallery' => ['/office-glass-facade-amber.jpg', '/dark-office-tower.jpg'],
                'features' => ['Double-height air-conditioned entrance lobby', 'High-speed destination-controlled elevators', '100% DG power backup', 'Integrated multi-level car parking'],
            ],
            [
                'title' => 'Tea Estate Luxury Villas',
                'slug' => 'tea-estate-villas',
                'category' => 'upcoming',
                'location' => 'Darjeeling Foothills',
                'area' => '120,000 sq.ft',
                'completion_year' => '2027',
                'description' => 'Eco-luxury boutique villas nestled within ancestral tea garden acreage, offering serene hill living combined with metropolitan comforts.',
                'image_url' => '/tea-garden-visitor.webp',
                'is_featured' => true,
                'status' => 'published',
                'display_order' => 3,
                'gallery' => ['/tea-garden-visitor.webp', '/tea-plantation-misty-hills.jpg'],
                'features' => ['Private plunge pools', 'Organic garden provisions', 'Solar radiant heating', 'Private forest access trails'],
            ],
        ];
        foreach ($projects as $proj) {
            Project::updateOrCreate(['slug' => $proj['slug']], $proj);
        }

        // 7. Seed Group Companies
        $companies = [
            [
                'name' => 'Bothra Tea Estates',
                'slug' => 'bothra-tea-estates',
                'category' => 'Agri-Business & Plantations',
                'description' => 'Cultivating premium orthodox and CTC teas across expansive heritage estates in North Bengal for over four decades.',
                'logo_url' => '/tea-garden-visitor.webp',
                'website_url' => 'https://bothratea.com',
                'image_url' => '/tea-garden-visitor.webp',
                'display_order' => 1,
                'is_published' => true,
            ],
            [
                'name' => 'Bothra Warehousing & Logistics',
                'slug' => 'bothra-logistics',
                'category' => 'Supply Chain Infrastructure',
                'description' => 'Strategic fulfillment centers and cold chain solutions bridging Northeast India with mainland commercial corridors.',
                'logo_url' => '/commercial-complex.webp',
                'website_url' => 'https://bothralogistics.com',
                'image_url' => '/commercial-complex.webp',
                'display_order' => 2,
                'is_published' => true,
            ],
        ];
        foreach ($companies as $comp) {
            GroupCompany::updateOrCreate(['slug' => $comp['slug']], $comp);
        }

        // 8. Seed Founders
        $founders = [
            [
                'name' => 'Shri M. C. Bothra',
                'designation' => 'Founder & Chairman Emeritus',
                'biography' => 'Pioneered the family enterprise in 1978 with unyielding commitment to honest trade, industrial ethics, and regional economic upliftment.',
                'image_url' => '/owner-1.jpg',
                'display_order' => 1,
                'social_links' => ['linkedin' => 'https://linkedin.com'],
                'is_published' => true,
            ],
            [
                'name' => 'Rajesh Bothra',
                'designation' => 'Managing Director',
                'biography' => 'Spearheaded modern civil engineering expansion, transforming Bothra Buildtech into one of North Bengal’s premier real estate leaders.',
                'image_url' => '/owner-2.jpg',
                'display_order' => 2,
                'social_links' => ['linkedin' => 'https://linkedin.com'],
                'is_published' => true,
            ],
            [
                'name' => 'Amit Bothra',
                'designation' => 'Director - Infrastructure & Projects',
                'biography' => 'Oversees project site execution, heavy machinery logistics, and structural compliance with modern engineering guidelines.',
                'image_url' => '/owner-3.jpg',
                'display_order' => 3,
                'social_links' => ['linkedin' => 'https://linkedin.com'],
                'is_published' => true,
            ],
            [
                'name' => 'Ankit Bothra',
                'designation' => 'Director - Finance & Business Strategy',
                'biography' => 'Drives capital allocation, institutional partnerships, and digital modernization initiatives across the group entities.',
                'image_url' => '/owner-4.jpg',
                'display_order' => 4,
                'social_links' => ['linkedin' => 'https://linkedin.com'],
                'is_published' => true,
            ],
        ];
        foreach ($founders as $f) {
            Founder::updateOrCreate(['name' => $f['name']], $f);
        }

        // 9. Seed Businesses
        $businesses = [
            [
                'name' => 'Bothra Agro Industries',
                'slug' => 'bothra-agro',
                'description' => 'Modern automated tea packaging, spice processing, and bio-fertilizer manufacturing units.',
                'logo_url' => '/tea-garden-visitor.webp',
                'image_url' => '/tea-garden-visitor.webp',
                'website_url' => 'https://bothragroup.com/agro',
                'display_order' => 1,
                'is_published' => true,
            ],
            [
                'name' => 'Bothra Commercial Parks',
                'slug' => 'bothra-commercial-parks',
                'description' => 'Industrial warehouse leasing, heavy transport terminals, and custom build-to-suit logistics facilities.',
                'logo_url' => '/dark-office-tower.jpg',
                'image_url' => '/office-glass-facade-blue.jpg',
                'website_url' => 'https://bothragroup.com/logistics',
                'display_order' => 2,
                'is_published' => true,
            ],
        ];
        foreach ($businesses as $b) {
            Business::updateOrCreate(['slug' => $b['slug']], $b);
        }

        // 10. Seed Testimonials
        $testimonials = [
            [
                'author_name' => 'Dr. S. K. Mukherjee',
                'role' => 'Resident, Bothra Heights',
                'content' => 'The construction quality and earthquake-resistant detailing in Bothra Heights is exceptional. Handover was executed precisely on schedule with zero documentation hassle.',
                'rating' => 5,
                'project_tag' => 'Bothra Heights',
                'display_order' => 1,
                'is_published' => true,
            ],
            [
                'author_name' => 'Ananya Sen',
                'role' => 'Managing Partner, Sen & Associates',
                'content' => 'Operating our corporate office at Bothra Commercial Hub has drastically improved our team productivity. The backup power and facility maintenance are unmatched.',
                'rating' => 5,
                'project_tag' => 'Commercial Hub',
                'display_order' => 2,
                'is_published' => true,
            ],
        ];
        foreach ($testimonials as $t) {
            Testimonial::updateOrCreate(['author_name' => $t['author_name']], $t);
        }

        // 11. Seed FAQs
        $faqs = [
            [
                'question' => 'Are all Bothra Buildtech projects approved by the relevant municipal and RERA authorities?',
                'answer' => 'Yes, 100% of our ongoing and upcoming developments hold strict compliance approvals, environmental clearances, and state RERA registration numbers.',
                'category' => 'Compliance',
                'display_order' => 1,
                'is_published' => true,
            ],
            [
                'question' => 'What construction materials and testing standards are implemented?',
                'answer' => 'We exclusively source Fe-550D grade TMT steel from premier primary producers and employ German computerized batching plants with third-party cylinder crush tests for every pour.',
                'category' => 'Engineering',
                'display_order' => 2,
                'is_published' => true,
            ],
            [
                'question' => 'How can I schedule an in-person site inspection or meet the sales advisors?',
                'answer' => 'You can request an appointment through our Contact page or call our central relationship desk directly at +91 353 250 0000.',
                'category' => 'General',
                'display_order' => 3,
                'is_published' => true,
            ],
        ];
        foreach ($faqs as $faq) {
            Faq::updateOrCreate(['question' => $faq['question']], $faq);
        }

        // 12. Seed Website Content
        $contents = [
            [
                'key' => 'company_info',
                'group' => 'general',
                'value' => [
                    'company_name' => 'Bothra Buildtech Pvt. Ltd.',
                    'tagline' => 'Engineering Benchmarks. Enduring Trust.',
                    'established' => '1988',
                    'headquarters' => 'Siliguri, West Bengal, India',
                    'corporate_statement' => 'Bothra Buildtech is the flagship construction arm of the four-decade-old Bothra Group.',
                ],
                'description' => 'General corporate information and overview.',
            ],
            [
                'key' => 'contact_details',
                'group' => 'contact',
                'value' => [
                    'primary_phone' => '+91 353 250 0000',
                    'support_phone' => '+91 353 250 1111',
                    'primary_email' => 'info@bothrabuildtech.com',
                    'sales_email' => 'sales@bothrabuildtech.com',
                    'registered_address' => 'Bothra Towers, Sevoke Road, Siliguri, West Bengal 734001',
                    'working_hours' => 'Monday to Saturday: 9:30 AM - 6:30 PM IST',
                ],
                'description' => 'Global contact numbers, addresses, and inquiry routing emails.',
            ],
            [
                'key' => 'social_links',
                'group' => 'social',
                'value' => [
                    'linkedin' => 'https://linkedin.com/company/bothra-buildtech',
                    'facebook' => 'https://facebook.com/bothrabuildtech',
                    'instagram' => 'https://instagram.com/bothrabuildtech',
                    'youtube' => 'https://youtube.com/@bothrabuildtech',
                ],
                'description' => 'Official verified social media destinations.',
            ],
        ];
        foreach ($contents as $content) {
            WebsiteContent::updateOrCreate(['key' => $content['key']], $content);
        }
    }
}
