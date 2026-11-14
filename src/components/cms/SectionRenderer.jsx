import React from 'react';
import HeroSection from './HeroSection';
import TextImageSection from './TextImageSection';
import FullWidthImageSection from './FullWidthImageSection';
import RichTextSection from './RichTextSection';
import StatisticsSection from './StatisticsSection';
import FeaturedProjectsSection from './FeaturedProjectsSection';
import ProjectGridSection from './ProjectGridSection';
import ProjectCarouselSection from './ProjectCarouselSection';
import GroupCompaniesSection from './GroupCompaniesSection';
import FoundersSection from './FoundersSection';
import BusinessShowcaseSection from './BusinessShowcaseSection';
import TestimonialsSection from './TestimonialsSection';
import FaqSection from './FaqSection';
import CallToActionSection from './CallToActionSection';
import ImageGallerySection from './ImageGallerySection';
import VideoSection from './VideoSection';
import TimelineSection from './TimelineSection';
import ContactInfoSection from './ContactInfoSection';
import ContactFormSection from './ContactFormSection';
import SpacerSection from './SpacerSection';

const SECTION_COMPONENTS = {
  hero: HeroSection,
  text_image: TextImageSection,
  full_image: FullWidthImageSection,
  rich_text: RichTextSection,
  statistics: StatisticsSection,
  featured_projects: FeaturedProjectsSection,
  project_grid: ProjectGridSection,
  project_carousel: ProjectCarouselSection,
  group_companies: GroupCompaniesSection,
  founders: FoundersSection,
  business_showcase: BusinessShowcaseSection,
  testimonials: TestimonialsSection,
  faq: FaqSection,
  cta: CallToActionSection,
  image_gallery: ImageGallerySection,
  video: VideoSection,
  timeline: TimelineSection,
  contact_info: ContactInfoSection,
  contact_form: ContactFormSection,
  spacer: SpacerSection,
};

const TYPE_ALIASES = {
  'hero-banner': 'hero',
  'horizontal-projects': 'featured_projects',
  'project-preview': 'featured_projects',
  'testimonial-marquee': 'testimonials',
  'contact-band': 'cta',
  'statement-band': 'cta',
  'process-steps': 'timeline',
  'process-section': 'timeline',
  'group-preview': 'business_showcase',
  'faq-accordion': 'faq',
  'faq-section': 'faq',
};

export default function SectionRenderer({ sections = [] }) {
  if (!sections || !Array.isArray(sections) || sections.length === 0) {
    return null;
  }

  return (
    <div className="cms-sections-container">
      {sections.map((section, index) => {
        // Only render enabled / visible sections
        const isEnabled = section.is_enabled !== false && section.is_active !== false && section.isVisible !== false;
        if (!isEnabled) return null;

        const rawType = section.section_type || section.type || '';
        const normalizedType = TYPE_ALIASES[rawType] || rawType;
        const Component = SECTION_COMPONENTS[normalizedType];
        if (!Component) {
          console.warn(`[CMS] Unknown section type: ${rawType}`);
          return null;
        }

        const data = section.section_data || section.config || section.data || {};
        return (
          <div
            key={section.id || index}
            className={`cms-section cms-section--${normalizedType}`}
            data-section-index={index}
            data-section-type={normalizedType}
          >
            <Component data={data} index={index} />
          </div>
        );
      })}
    </div>
  );
}
