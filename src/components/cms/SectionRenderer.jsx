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

export default function SectionRenderer({ sections = [] }) {
  if (!sections || !Array.isArray(sections) || sections.length === 0) {
    return null;
  }

  return (
    <div className="cms-sections-container">
      {sections.map((section, index) => {
        // Only render enabled sections
        if (section.is_enabled === false) return null;

        const Component = SECTION_COMPONENTS[section.section_type];
        if (!Component) {
          console.warn(`[CMS] Unknown section type: ${section.section_type}`);
          return null;
        }

        const data = section.section_data || {};
        return (
          <section
            key={section.id || index}
            className={`cms-section cms-section--${section.section_type}`}
            data-section-index={index}
            data-section-type={section.section_type}
          >
            <Component data={data} index={index} />
          </section>
        );
      })}
    </div>
  );
}
