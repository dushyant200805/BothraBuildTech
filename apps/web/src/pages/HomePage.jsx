import React, { useRef, useState, useMemo, useEffect, Fragment } from 'react'
import { ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cubicBezier, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Button from '../components/ui/Button.jsx'
import ParallaxRevealImage from '../components/ui/ParallaxRevealImage.jsx'
import TestimonialMarquee from '../components/sections/TestimonialMarquee.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import useReveal from '../animations/useReveal.js'
import useTypewriter from '../animations/useTypewriter.js'
import { bgColorStyle } from '../utils/color.js'
import { groupBusinesses } from '../data/groupBusinesses.js'
import { faqItems as defaultFaqItems } from '../data/faq.js'
import { projects as defaultProjects } from '../data/projects.js'
import { resolveImageUrl, normalizeImageField } from '../utils/url.js'
import useCmsPage, { mergePageSections } from '../hooks/useCmsPage.js'

const cinematicEase = cubicBezier(0.25, 0.1, 0.25, 1)

const DEFAULT_HOME_SECTIONS = [
  { id: 'sec_home_hero', section_type: 'hero', is_enabled: true },
  { id: 'sec_home_intro', section_type: 'text_image', is_enabled: true },
  { id: 'sec_home_statement', section_type: 'cta', is_enabled: true },
  { id: 'sec_home_projects', section_type: 'featured_projects', is_enabled: true },
  { id: 'sec_home_process', section_type: 'timeline', is_enabled: true },
  { id: 'sec_home_group', section_type: 'business_showcase', is_enabled: true },
  { id: 'sec_home_testimonials', section_type: 'testimonials', is_enabled: true },
  { id: 'sec_home_cta', section_type: 'cta', is_enabled: true },
]

export default function HomePage() {
  useReveal()
  const [openFaq, setOpenFaq] = useState(0)
  const heroRef = useRef(null)
  const prefersReducedMotion = useReducedMotion()
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  // Dynamic CMS Hydration Hook
  const {
    page,
    getSectionData,
    isSectionVisible,
    dynamicProjects,
    dynamicFaqs,
    dynamicAssets,
  } = useCmsPage('/', { includeAssets: true, includeProjects: true })

  // Section 1: Hero
  const heroSec = getSectionData('sec_home_hero', {
    heading: 'BUILDING SPACES. SHAPING TOMORROW.',
    subheading: 'A construction & development brand',
    description: 'Thoughtful places begin with a clear vision. Discover the next chapter of Bothra Buildtech.',
    buttonLabel: 'Explore projects',
    buttonUrl: '/projects',
    secondaryBtnLabel: 'Discover our story',
    secondaryBtnUrl: '/about-us',
    backgroundImage: '/city-office-skyline.jpg',
  })

  // Section 2: Intro
  const introSec = getSectionData('sec_home_intro', {
    heading: 'Good spaces start with good questions.',
    subheading: 'A considered beginning',
    description: 'Bothra Buildtech is a construction and real-estate development brand. Company history, capabilities and project information will be added here once approved details are available.',
    imageUrl: '/architecture-curved-white-facade.jpg',
    secondaryImageUrl: '/blue-glass-tower-angle.jpg',
    buttonLabel: 'Discover more',
    buttonUrl: '/about-us',
  })

  // Section 3: Statement
  const statementSec = getSectionData('sec_home_statement', {
    heading: 'Place, purpose and possibility.',
    subheading: 'Our approach',
    description: 'We believe the built environment should feel considered at every scale. Our specific approach and services are being confirmed.',
    primaryBtnUrl: '/about-us',
  })

  // Section 4: Projects
  const projectsSec = getSectionData('sec_home_projects', {
    heading: 'Our projects',
    subheading: 'Selected work',
    subtitle: 'A look across completed, ongoing and upcoming developments. Project details are being verified before final publication.',
    buttonLabel: 'View all projects',
    buttonUrl: '/projects',
  })

  // Section 5: Process
  const processSec = getSectionData('sec_home_process', getSectionData('sec_process', {
    heading: 'Thoughtful at every step.',
    subheading: 'From idea to place',
    description: 'A clear framework helps every decision feel connected. Company-specific processes are pending approval.',
  }))

  // Section 6: Group Businesses
  const groupSec = getSectionData('sec_home_group', {
    heading: 'A broader point of view.',
    subheading: 'Business references',
    description: 'The following names and official references were supplied for review. Their relationship to Bothra Buildtech has not been confirmed.',
    buttonLabel: 'View all business references',
    buttonUrl: '/other-businesses',
    imageUrl: '/architecture-geometric-facade.jpg',
  })

  // Section 7: FAQs
  const faqSec = getSectionData('sec_home_faq', {
    heading: 'Good to know.',
    subheading: 'A few answers',
    description: 'We’ll add company-specific answers as information is confirmed.',
    buttonLabel: 'Ask a question',
    buttonUrl: '/contact',
  })

  // Section 8: Testimonials
  const testimonialsSec = getSectionData('sec_home_testimonials', {
    heading: 'What Clients Say',
    subheading: 'Client perspectives',
    subtitle: 'Shared with permission.',
  })

  // Section 9: CTA
  const contactSec = getSectionData('sec_home_cta', {
    heading: 'Let’s build what’s next.',
    subheading: 'Start a conversation',
    description: 'For project or company inquiries, reach out to our team.',
    buttonLabel: 'Contact us',
    buttonUrl: '/contact',
  })

  // Parse hero heading lines
  const heroHeadingLines = useMemo(() => {
    const rawHeading = heroSec.heading ?? 'BUILDING SPACES. SHAPING TOMORROW.'
    if (rawHeading.includes('\n')) {
      return rawHeading.split('\n').filter(Boolean)
    }
    if (rawHeading.includes('BUILDING SPACES. SHAPING TOMORROW.')) {
      return ['BUILDING SPACES.', 'SHAPING TOMORROW.']
    }
    const words = rawHeading.split(' ')
    if (words.length <= 3) return words
    const mid = Math.ceil(words.length / 2)
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')]
  }, [heroSec.heading])

  const { visibleText, isTyping } = useTypewriter(heroHeadingLines.join(''))

  const heroBgUrl = resolveImageUrl(heroSec.backgroundImage || '/city-office-skyline.jpg')
  const introImg1 = resolveImageUrl(introSec.imageUrl || '/architecture-curved-white-facade.jpg')
  const introImg2 = resolveImageUrl(introSec.secondaryImageUrl || '/blue-glass-tower-angle.jpg')
  const groupImg = resolveImageUrl(groupSec.imageUrl || '/architecture-geometric-facade.jpg')

  // Reusable active projects
  const activeProjects = useMemo(() => {
    // Check if section explicitly assigned projects/assets from the CMS
    if (Array.isArray(projectsSec.assignedAssetIds) && projectsSec.assignedAssetIds.length > 0) {
      const assigned = projectsSec.assignedAssetIds
        .map((id) => {
          const proj = Array.isArray(dynamicProjects)
            ? dynamicProjects.find((p) => p.id === id || p._id === id || p.slug === id)
            : null;
          if (proj) {
            return {
              ...proj,
              id: proj.id || proj._id || proj.slug,
              slug: proj.slug || proj.id || proj._id,
              name: proj.name || proj.title,
              image: normalizeImageField(proj),
            };
          }
          const asset = Array.isArray(dynamicAssets)
            ? dynamicAssets.find((a) => (a.id === id || a._id === id || a.slug === id) && a.isActive !== false)
            : null;
          if (asset) {
            return {
              id: asset.id,
              slug: asset.slug || asset.data?.slug || asset.id,
              name: asset.title,
              category: asset.category || asset.data?.category || 'Commercial',
              location: asset.location || asset.data?.location || 'Rajasthan, India',
              status: asset.data?.status || 'Completed',
              image: normalizeImageField(asset),
              href: asset.url || asset.data?.url || '/projects',
              scope: asset.data?.scope || asset.description || 'Architectural Execution',
              year: asset.data?.year || '2025',
            };
          }
          return null;
        })
        .filter(Boolean);
      const hasExplicitStatuses = Array.isArray(projectsSec.visibleStatuses);
      const allowedStatusSet = hasExplicitStatuses
        ? new Set(projectsSec.visibleStatuses.map((s) => String(s).toLowerCase().trim()).filter(Boolean))
        : null;
      const filteredAssigned = allowedStatusSet
        ? assigned.filter((p) => allowedStatusSet.has((p.status || 'ongoing').toLowerCase().trim()))
        : assigned;
      if (filteredAssigned.length > 0 || (hasExplicitStatuses && allowedStatusSet.size === 0)) {
        return filteredAssigned;
      }
    }
    if (dynamicProjects && Array.isArray(dynamicProjects) && dynamicProjects.length > 0) {
      const hasExplicitStatuses = Array.isArray(projectsSec.visibleStatuses);
      const targetStatuses = hasExplicitStatuses
        ? projectsSec.visibleStatuses.map((s) => String(s).toLowerCase().trim()).filter(Boolean)
        : ['completed', 'ongoing', 'upcoming'];
      if (hasExplicitStatuses && targetStatuses.length === 0) {
        return [];
      }
      const picked = [];
      const seenIds = new Set();
      const getProjKey = (p) => p.id || p._id || p.slug;
      const getStatus = (p) => (p.status || 'ongoing').toLowerCase().trim();

      for (const status of targetStatuses) {
        const chosenId = projectsSec.selectedProjectsByStatus?.[status];
        const chosen = chosenId
          ? dynamicProjects.find((p) => p.id === chosenId || p._id === chosenId || p.slug === chosenId)
          : null;
        const match =
          chosen ||
          dynamicProjects.find((p) => getStatus(p) === status && p.featured === true) ||
          dynamicProjects.find((p) => getStatus(p) === status);
        if (match && !seenIds.has(getProjKey(match))) {
          picked.push(match);
          seenIds.add(getProjKey(match));
        }
      }

      if (!hasExplicitStatuses) {
        // Include any extra statuses beyond the 3 defaults if present
        for (const p of dynamicProjects) {
          const status = getStatus(p);
          if (!targetStatuses.includes(status) && !picked.some((x) => getStatus(x) === status)) {
            picked.push(p);
            seenIds.add(getProjKey(p));
          }
        }

        // If fewer than 3 projects matched (e.g. a status has no projects yet), fill up to 3
        if (picked.length < 3) {
          const pool = [
            ...dynamicProjects.filter((p) => p.featured === true),
            ...dynamicProjects,
          ];
          for (const p of pool) {
            if (picked.length >= 3) break;
            const key = getProjKey(p);
            if (!seenIds.has(key)) {
              picked.push(p);
              seenIds.add(key);
            }
          }
        }
      }

      return picked;
    }
    return [];
  }, [projectsSec.assignedAssetIds, projectsSec.visibleStatuses, projectsSec.selectedProjectsByStatus, dynamicAssets, dynamicProjects]);

  // Active FAQs
  const activeFaqs = useMemo(() => {
    const inlineFaqs = Array.isArray(faqSec.items) && faqSec.items.length > 0
      ? faqSec.items
      : (Array.isArray(faqSec.faqs) && faqSec.faqs.length > 0 ? faqSec.faqs : null);
    if (inlineFaqs) {
      return inlineFaqs
        .filter((f) => f && (f.question || f.answer))
        .map((f) => [f.question || '', f.answer || '']);
    }
    if (faqSec.assignedAssetIds && Array.isArray(faqSec.assignedAssetIds) && dynamicAssets) {
      const assigned = faqSec.assignedAssetIds
        .map((id) => dynamicAssets.find((a) => a.id === id && a.isActive !== false))
        .filter(Boolean)
        .map((a) => [a.title || a.data?.question, a.description || a.data?.answer]);
      if (assigned.length > 0) return assigned;
    }
    if (dynamicFaqs && Array.isArray(dynamicFaqs) && dynamicFaqs.length > 0) {
      return dynamicFaqs.map((f) => [f.question, f.answer]);
    }
    return defaultFaqItems;
  }, [faqSec.items, faqSec.faqs, faqSec.assignedAssetIds, dynamicAssets, dynamicFaqs]);

  // Active Testimonials — let TestimonialMarquee fetch live /public/testimonials directly
  const activeTestimonials = undefined;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  // 1. Hero background image slowly scales from 1 to 1.08
  const bgScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1, 1.08],
    { ease: cinematicEase }
  )

  // 2. Background blur increases from 0px to 8px
  const bgBlur = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['blur(0px)', 'blur(0px)'] : ['blur(0px)', 'blur(8px)'],
    { ease: cinematicEase }
  )

  // 3. Hero content moves upward smoothly (disabled on mobile to avoid header overlap)
  const contentY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion || isMobile ? ['0px', '0px'] : ['0px', '-90px'],
    { ease: cinematicEase }
  )

  // 4. Hero text opacity fades from 1 to 0
  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.7],
    [1, 0],
    { ease: cinematicEase }
  )

  // Subtle darkening of overlay as user scrolls down
  const overlayOpacity = useTransform(
    scrollYProgress,
    [0, 1],
    [0.55, 0.88],
    { ease: cinematicEase }
  )

  // Built-in specialized section renderers
  const renderHeroSection = () => (
    <section className="home-hero" ref={heroRef} style={{ '--hero-image': `url(${heroBgUrl})`, ...bgColorStyle(heroSec.bgColor) }}>
      <motion.div
        className="home-hero__media"
        style={{
          scale: bgScale,
          filter: bgBlur,
        }}
        aria-hidden="true"
      >
        {heroBgUrl && (
          <img
            src={heroBgUrl}
            alt=""
            fetchPriority="high"
            decoding="async"
            aria-hidden="true"
            style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
          />
        )}
        <div
          className="home-hero__bg-image"
          style={{ backgroundImage: `url(${heroBgUrl})` }}
        />
        <motion.div
          className="home-hero__overlay"
          style={{ opacity: overlayOpacity }}
        />
      </motion.div>

      <motion.div
        className="hero-grid-mark"
        aria-hidden="true"
        style={{ opacity: contentOpacity }}
      />

      <motion.div
        className="wrap hero-content"
        style={{
          y: contentY,
          opacity: contentOpacity,
        }}
      >
        {(heroSec.subheading ?? 'A construction & development brand') && (
          <span className="eyebrow">{heroSec.subheading ?? 'A construction & development brand'}</span>
        )}
        <h1 aria-label={heroHeadingLines.join(' ')} style={{ maxWidth: 'none' }}>
          {heroHeadingLines.map((line, index) => {
            const lineStart = heroHeadingLines.slice(0, index).reduce((len, prev) => len + prev.length, 0)
            const text = visibleText.slice(lineStart, lineStart + line.length)
            const isTypingLine =
              isTyping &&
              visibleText.length >= lineStart &&
              (visibleText.length < lineStart + line.length ||
                (index === heroHeadingLines.length - 1 && visibleText.length === lineStart + line.length))
            return (
              <span
                className="home-hero__typed-line"
                key={line + index}
                aria-hidden="true"
                style={{ display: 'inline' }}
              >
                {index > 0 ? ' ' : ''}{index === 1 ? <em>{text}</em> : text}
                {isTypingLine && <span className="typewriter-cursor" />}
              </span>
            )
          })}
        </h1>

        <div className="hero-bottom">
          {(heroSec.description ?? 'Thoughtful places begin with a clear vision. Discover the next chapter of Bothra Buildtech.') && (
            <p>{heroSec.description ?? 'Thoughtful places begin with a clear vision. Discover the next chapter of Bothra Buildtech.'}</p>
          )}
          <div className="hero-actions">
            {(heroSec.buttonLabel || heroSec.primaryBtnLabel) && (
              <Button to={heroSec.buttonUrl || heroSec.primaryBtnUrl || '/projects'}>
                {heroSec.buttonLabel || heroSec.primaryBtnLabel}
              </Button>
            )}
            {(heroSec.secondaryBtnLabel || heroSec.secondaryButtonText) && (
              <Button to={heroSec.secondaryBtnUrl || heroSec.secondaryDestinationUrl || '/about-us'} variant="outline">
                {heroSec.secondaryBtnLabel || heroSec.secondaryButtonText}
              </Button>
            )}
          </div>
        </div>
      </motion.div>

      <div className="home-hero__bottom-feather" aria-hidden="true" />
    </section>
  );

  const renderIntroSection = () => (
    <section className="section intro-section" id="introduction" style={bgColorStyle(introSec.bgColor)}>
      <div className="wrap intro-grid">
        <div data-reveal>
          {(introSec.subheading ?? 'A considered beginning') && (
            <span className="eyebrow">{introSec.subheading ?? 'A considered beginning'}</span>
          )}
          <h2>{introSec.heading ?? 'Good spaces start with good questions.'}</h2>
          {(introSec.description ?? introSec.content) && <p>{introSec.description ?? introSec.content}</p>}
          {(introSec.buttonLabel ?? 'Discover more') && (
            <Button to={introSec.buttonUrl || '/about-us'} variant="outline">
              {introSec.buttonLabel ?? 'Discover more'}
            </Button>
          )}
        </div>
        <ParallaxRevealImage
          src={introImg1}
          alt="Curving white architectural facade"
          className="intro-image image-frame"
          parallaxStrength={70}
          data-reveal
        >
          <span className="image-caption">Spaces shaped by intention</span>
        </ParallaxRevealImage>
        <div className="intro-aside" data-reveal>
          <span>Design, construction and development</span>
          <ParallaxRevealImage
            src={introImg2}
            alt="Blue glass tower seen from below"
            className="image-frame"
            parallaxStrength={40}
          />
        </div>
      </div>
    </section>
  );

  const renderStatementSection = () => (
    <section className="statement-band" style={bgColorStyle(statementSec.bgColor)}>
      <div className="wrap statement-grid">
        {(statementSec.subheading ?? 'Our approach') && (
          <span className="eyebrow">{statementSec.subheading ?? 'Our approach'}</span>
        )}
        <h2>{statementSec.heading ?? 'Place, purpose and possibility.'}</h2>
        <p>{statementSec.description}</p>
        <Link className="round-link" to={statementSec.primaryBtnUrl || '/about-us'} aria-label="Read about our approach">
          <ArrowUpRight />
        </Link>
      </div>
    </section>
  );

  const renderProjectsSection = () => (
    <section className="section project-preview" style={bgColorStyle(projectsSec.bgColor)}>
      <div className="wrap">
        <div className="section-heading project-preview-heading" data-reveal>
          <div>
            {(projectsSec.subheading ?? 'Selected work') && (
              <span className="eyebrow">{projectsSec.subheading ?? 'Selected work'}</span>
            )}
            <h2>{projectsSec.heading ?? 'Our projects'}</h2>
            {(projectsSec.subtitle ?? projectsSec.description) && (
              <p>{projectsSec.subtitle ?? projectsSec.description}</p>
            )}
          </div>
          {(projectsSec.buttonLabel ?? 'View all projects') && (
            <Button to={projectsSec.buttonUrl || '/projects'} variant="outline">
              {projectsSec.buttonLabel ?? 'View all projects'}
            </Button>
          )}
        </div>
        <div className="home-project-grid">
          {activeProjects.map((project) => (
            <Link
              className="home-project-card"
              to={`/projects/${project.slug}`}
              key={project.slug || project.id}
              data-reveal
            >
              <div className="home-project-card__media">
                <img
                  src={resolveImageUrl(project.image)}
                  alt={project.name}
                  loading="lazy"
                  decoding="async"
                />
                <span className={`project-status-tag project-status-tag--${(project.status || 'ongoing').toLowerCase()}`}>
                  {project.status}
                </span>
              </div>
              <div className="home-project-card__body">
                <span className="home-project-card__meta">
                  {project.category}, {project.location}
                </span>
                <h3>{project.name}</h3>
                <p>{project.tagline}</p>
                <span className="home-project-card__cta">
                  View project <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );

  const renderProcessSection = () => (
    <section className="section process-section" style={bgColorStyle(processSec.bgColor)}>
      <div className="wrap">
        <div className="section-heading" data-reveal>
          {(processSec.subheading ?? 'From idea to place') && (
            <span className="eyebrow">{processSec.subheading ?? 'From idea to place'}</span>
          )}
          <h2>{processSec.heading ?? 'Thoughtful at every step.'}</h2>
          <p>{processSec.description}</p>
        </div>
        <div className="process-grid">
          {(Array.isArray(processSec.steps) && processSec.steps.length > 0
            ? processSec.steps.map((s, idx) => [
                s.number || String(idx + 1).padStart(2, '0'),
                s.title || '',
                s.description || s.copy || '',
              ])
            : [
                ['01', 'Plan', 'Start with place, people and purpose.'],
                ['02', 'Build', 'Bring the vision into physical form.'],
                ['03', 'Deliver', 'Create a lasting sense of place.'],
              ]
          ).map(([number, title, copy]) => (
            <article className="process-item" key={number} data-reveal>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
              <div className="process-line" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );

  const renderGroupSection = () => (
    <section className="group-preview" style={bgColorStyle(groupSec.bgColor)}>
      <ParallaxRevealImage
        src={groupImg}
        alt="Geometric architectural facade"
        className="group-photo"
        parallaxStrength={65}
      />
      <div className="group-copy">
        <div className="section-heading" data-reveal>
          {(groupSec.subheading ?? 'Business references') && (
            <span className="eyebrow">{groupSec.subheading ?? 'Business references'}</span>
          )}
          <h2>{groupSec.heading ?? 'A broader point of view.'}</h2>
          <p>{groupSec.description}</p>
        </div>
        <div className="group-link-list">
          {groupBusinesses.map((business, index) => (
            <Link to="/other-businesses" key={business.slug}>
              <span>0{index + 1}</span>
              <b>{business.name}</b>
              <ArrowUpRight size={18} />
            </Link>
          ))}
        </div>
        {(groupSec.buttonLabel ?? 'View all business references') && (
          <Button to={groupSec.buttonUrl || '/other-businesses'} variant="outline">
            {groupSec.buttonLabel ?? 'View all business references'}
          </Button>
        )}
      </div>
    </section>
  );

  const renderFaqSection = () => (
    <section className="section faq-section" style={bgColorStyle(faqSec.bgColor)}>
      <div className="wrap faq-layout">
        <div className="section-heading" data-reveal>
          {(faqSec.subheading ?? 'A few answers') && (
            <span className="eyebrow">{faqSec.subheading ?? 'A few answers'}</span>
          )}
          <h2>{faqSec.heading ?? 'Good to know.'}</h2>
          {faqSec.description && <p style={{ marginBottom: '24px' }}>{faqSec.description}</p>}
          {(faqSec.buttonLabel ?? 'Ask a question') && (
            <div style={{ marginTop: faqSec.description ? 0 : '20px' }}>
              <Button to={faqSec.buttonUrl || '/contact'} variant="outline">
                {faqSec.buttonLabel ?? 'Ask a question'}
              </Button>
            </div>
          )}
        </div>
        <div className="faq-list">
          {activeFaqs.map(([question, answer], index) => (
            <article className="faq-item" key={question}>
              <button
                type="button"
                aria-expanded={openFaq === index}
                onClick={() => setOpenFaq((curr) => (curr === index ? -1 : index))}
              >
                <span>{question}</span>
                <Plus size={18} aria-hidden="true" />
              </button>
              {openFaq === index && <p>{answer}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );

  const renderTestimonialsSection = () => (
    <TestimonialMarquee
      items={activeTestimonials}
      title={testimonialsSec.heading || 'What Clients Say'}
      bgColor={testimonialsSec.bgColor}
    />
  );

  const renderCtaSection = () => (
    <section className="contact-band" style={bgColorStyle(contactSec.bgColor)}>
      <div
        className="wrap contact-band-inner"
        style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '24px' }}
      >
        <div>
          {(contactSec.subheading ?? 'Start a conversation') && (
            <span className="eyebrow">{contactSec.subheading ?? 'Start a conversation'}</span>
          )}
          <h2>{contactSec.heading ?? 'Let’s build what’s next.'}</h2>
          {(contactSec.description ?? 'For project or company inquiries, reach out to our team.') && (
            <p style={{ margin: '12px 0 0' }}>{contactSec.description ?? 'For project or company inquiries, reach out to our team.'}</p>
          )}
        </div>
        {(contactSec.buttonLabel ?? 'Contact us') && (
          <Button to={contactSec.buttonUrl || '/contact'} variant="light">
            {contactSec.buttonLabel ?? 'Contact us'}
          </Button>
        )}
      </div>
    </section>
  );

  // Dynamic section dispatcher: renders specialized components for built-in sections,
  // or dynamically configured CMS components for any inserted/custom sections.
  const renderSectionItem = (section, index) => {
    const secId = section.id || section._id || '';
    switch (secId) {
      case 'sec_home_hero':
      case 'sec_hero':
      case 'sec_1':
        return renderHeroSection();
      case 'sec_home_intro':
      case 'sec_intro':
      case 'sec_2':
        return renderIntroSection();
      case 'sec_home_statement':
      case 'sec_approach':
      case 'sec_statement':
      case 'sec_3':
        return renderStatementSection();
      case 'sec_home_projects':
      case 'sec_featured':
      case 'sec_4':
        return renderProjectsSection();
      case 'sec_home_process':
      case 'sec_process':
      case 'sec_5':
        return renderProcessSection();
      case 'sec_home_group':
      case 'sec_group':
      case 'sec_6':
        return renderGroupSection();
      case 'sec_home_faq':
      case 'sec_faq':
      case 'sec_7':
        return null;
      case 'sec_home_testimonials':
      case 'sec_testimonials':
      case 'sec_8':
        return renderTestimonialsSection();
      case 'sec_home_cta':
      case 'sec_home_contact':
      case 'sec_cta':
      case 'sec_9':
        return renderCtaSection();
      default: {
        const sType = String(section.section_type || section.type || '').toLowerCase();
        const sHeading = String((section.data || section.section_data || {}).heading || '').toLowerCase();
        if (sType === 'statistics' || sType === 'stats' || sHeading.includes('our impact in numbers')) {
          return null;
        }
        // Any newly inserted or custom section from CMS
        return <SectionRenderer section={section} index={index} />;
      }
    }
  };

  const sectionsToRender = useMemo(() => {
    return mergePageSections(page?.sections, DEFAULT_HOME_SECTIONS, isSectionVisible);
  }, [page?.sections, isSectionVisible]);

  return (
    <>
      {sectionsToRender.map((section, idx) => {
        const bgTheme = (section.data || section.section_data || {}).backgroundTheme
        const bgClass = bgTheme && bgTheme !== 'default' ? `section-bg-${bgTheme}` : ''
        const content = renderSectionItem(section, idx)
        if (!bgClass) {
          return <Fragment key={section.id || `home_sec_${idx}`}>{content}</Fragment>
        }
        return (
          <div key={section.id || `home_sec_${idx}`} className={bgClass}>
            {content}
          </div>
        )
      })}
    </>
  )
}
