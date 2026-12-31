import React from 'react';
import { bgColorStyle } from '../../utils/color.js';
import HeroSection from './HeroSection';
import TextImageSection from './TextImageSection';
import FullWidthImageSection from './FullWidthImageSection';
import RichTextSection from './RichTextSection';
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
import LogoShowcaseSection from './LogoShowcaseSection';
import FamilyLegacyTimeline from '../sections/FamilyLegacyTimeline';

const SECTION_COMPONENTS = {
  hero: HeroSection,
  text_image: TextImageSection,
  full_image: FullWidthImageSection,
  rich_text: RichTextSection,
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
  logo_showcase: LogoShowcaseSection,
  family_legacy: FamilyLegacyTimeline,
};

const TYPE_ALIASES = {
  'hero-banner': 'hero',
  'text-image': 'text_image',
  'text_and_image': 'text_image',
  'full-image': 'full_image',
  'full-width-image': 'full_image',
  'full_width_image': 'full_image',
  'rich-text': 'rich_text',
  'horizontal-projects': 'featured_projects',
  'project-preview': 'featured_projects',
  'featured-projects': 'featured_projects',
  'project-grid': 'project_grid',
  'project-carousel': 'project_carousel',
  'group-companies': 'group_companies',
  'group-preview': 'business_showcase',
  'business-showcase': 'business_showcase',
  'testimonial-marquee': 'testimonials',
  'faq-accordion': 'faq',
  'faq-section': 'faq',
  'contact-band': 'cta',
  'statement-band': 'cta',
  'call-to-action': 'cta',
  'image-gallery': 'image_gallery',
  'process-steps': 'timeline',
  'process-section': 'timeline',
  'contact-info': 'contact_info',
  'contact-form': 'contact_form',
  'logo-showcase': 'logo_showcase',
  'logos': 'logo_showcase',
  'partners': 'logo_showcase',
  'clients': 'logo_showcase',
  'client-logos': 'logo_showcase',
  'brand-logos': 'logo_showcase',
};

export default function SectionRenderer({ sections = null, section = null }) {
  const list = sections ? (Array.isArray(sections) ? sections : [sections]) : (section ? [section] : []);

  if (!list || list.length === 0) {
    return null;
  }

  const rendered = list.map((sec, index) => {
    // Only render enabled / visible sections
    const isEnabled = sec.is_enabled !== false && sec.is_active !== false && sec.isVisible !== false;
    if (!isEnabled) return null;

    const rawType = sec.section_type || sec.type || '';
    const cleanType = String(rawType).trim().toLowerCase();
    const normalizedType = TYPE_ALIASES[cleanType] || TYPE_ALIASES[cleanType.replace(/-/g, '_')] || cleanType.replace(/-/g, '_');
    const Component = SECTION_COMPONENTS[normalizedType];
    if (!Component) {
      console.warn(`[CMS] Unknown section type: ${rawType}`);
      return null;
    }

    const data = sec.section_data || sec.config || sec.data || {};
    if (normalizedType === 'family_legacy' || normalizedType === 'logo_showcase') {
      return <Component key={sec.id || index} section={sec} data={data} index={index} />;
    }
    const bgClass = data.backgroundTheme && data.backgroundTheme !== 'default' ? `section-bg-${data.backgroundTheme}` : '';
    return (
      <section
        key={sec.id || index}
        className={`cms-section cms-section--${normalizedType} ${bgClass}`.trim()}
        data-section-index={index}
        data-section-type={normalizedType}
        style={bgColorStyle(data.bgColor)}
      >
        <Component data={data} index={index} />
      </section>
    );
  }).filter(Boolean);

  if (rendered.length === 0) return null;
  if (rendered.length === 1 && !sections) return rendered[0];

  return <div className="cms-sections-container">{rendered}</div>;
}
