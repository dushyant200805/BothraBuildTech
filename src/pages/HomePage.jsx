import { ArrowUpRight, Plus } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { cubicBezier, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Button from '../components/ui/Button.jsx'
import ParallaxRevealImage from '../components/ui/ParallaxRevealImage.jsx'
import TestimonialMarquee from '../components/sections/TestimonialMarquee.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import pagesService from '../services/pagesService.js'
import projectsService from '../services/projectsService.js'
import companiesService from '../services/companiesService.js'
import useReveal from '../animations/useReveal.js'
import useTypewriter from '../animations/useTypewriter.js'
import { groupBusinesses as defaultBusinesses } from '../data/groupBusinesses.js'
import { faqItems as defaultFaqs } from '../data/faq.js'
import { projects as defaultProjects } from '../data/projects.js'
import { resolveImageUrl } from '../utils/url.js'

const photos = {
  hero: resolveImageUrl('/city-office-skyline.jpg'),
  detail: resolveImageUrl('/architecture-curved-white-facade.jpg'),
  structure: resolveImageUrl('/blue-glass-tower-angle.jpg'),
  horizon: resolveImageUrl('/architecture-white-tower.jpg'),
}

const cinematicEase = cubicBezier(0.25, 0.1, 0.25, 1)

const CORE_SECTION_IDS = new Set([
  'sec_1', 'sec_2', 'sec_3', 'sec_4', 'sec_5', 'sec_6', 'sec_7', 'sec_8', 'sec_9'
])

export default function HomePage() {
  useReveal()
  const [openFaq, setOpenFaq] = useState(0)
  const [cmsPage, setCmsPage] = useState(null)
  const [liveProjects, setLiveProjects] = useState(null)
  const [liveFaqs, setLiveFaqs] = useState(null)
  const [liveBusinesses, setLiveBusinesses] = useState(null)
  const heroRef = useRef(null)
  const prefersReducedMotion = useReducedMotion()

  // Load dynamic data from CMS and APIs while retaining the authentic UI
  useEffect(() => {
    let isMounted = true

    const loadData = async () => {
      try {
        const pageRes = await pagesService.getPageBySlug('home')
        if (isMounted && pageRes?.success && pageRes.data) {
          setCmsPage(pageRes.data)
        }
      } catch {}

      try {
        const prjRes = await projectsService.getProjects()
        if (isMounted && Array.isArray(prjRes) && prjRes.length > 0) {
          setLiveProjects(prjRes)
        }
      } catch {}

      try {
        const faqRes = await companiesService.getFaqs()
        if (isMounted && Array.isArray(faqRes) && faqRes.length > 0) {
          setLiveFaqs(faqRes)
        }
      } catch {}

      try {
        const bizRes = await companiesService.getBusinesses()
        if (isMounted && Array.isArray(bizRes) && bizRes.length > 0) {
          setLiveBusinesses(bizRes)
        }
      } catch {}
    }

    loadData()

    const handleUpdate = () => {
      loadData()
    }
    window.addEventListener('storage', handleUpdate)
    window.addEventListener('bothra_cms_update', handleUpdate)

    return () => {
      isMounted = false
      window.removeEventListener('storage', handleUpdate)
      window.removeEventListener('bothra_cms_update', handleUpdate)
    }
  }, [])

  // Find individual section overrides from CMS
  const heroData = cmsPage?.sections?.find(s => s.section_type === 'hero' || s.id === 'sec_1')?.section_data
  const introData = cmsPage?.sections?.find(s => s.section_type === 'text_image' || s.id === 'sec_2')?.section_data
  const statementData = cmsPage?.sections?.find(s => (s.section_type === 'cta' && s.id === 'sec_3') || s.label?.toLowerCase().includes('approach'))?.section_data
  const ctaData = cmsPage?.sections?.find(s => (s.section_type === 'cta' && s.id !== 'sec_3') || s.id === 'sec_9')?.section_data

  // Any custom sections added by the admin in Page Builder beyond core
  const customSections = useMemo(() => {
    if (!cmsPage?.sections || !Array.isArray(cmsPage.sections)) return []
    return cmsPage.sections.filter(s => s.is_enabled !== false && !CORE_SECTION_IDS.has(s.id))
  }, [cmsPage?.sections])

  // Dynamic hero heading lines
  const heroHeadingLines = useMemo(() => {
    const rawHeading = heroData?.heading?.trim()
    if (!rawHeading) return ['BUILDING', 'SPACES.', 'SHAPING TOMORROW.']
    if (rawHeading.includes('\n')) {
      return rawHeading.split('\n').map(l => l.trim()).filter(Boolean)
    }
    if (rawHeading.toUpperCase() === 'BUILDING SPACES. SHAPING TOMORROW.') {
      return ['BUILDING', 'SPACES.', 'SHAPING TOMORROW.']
    }
    const parts = rawHeading.split(/(?<=\.)\s+/).filter(Boolean)
    if (parts.length > 1) return parts
    return [rawHeading]
  }, [heroData?.heading])

  const { visibleText, isTyping } = useTypewriter(heroHeadingLines.join(''))

  // Scroll animations for authentic hero
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  const bgScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1, 1.08],
    { ease: cinematicEase }
  )

  const bgBlur = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['blur(0px)', 'blur(0px)'] : ['blur(0px)', 'blur(8px)'],
    { ease: cinematicEase }
  )

  const contentY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0px', '0px'] : ['0px', '-90px'],
    { ease: cinematicEase }
  )

  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.7],
    [1, 0],
    { ease: cinematicEase }
  )

  const overlayOpacity = useTransform(
    scrollYProgress,
    [0, 1],
    [0.55, 0.88],
    { ease: cinematicEase }
  )

  // Featured projects: curate Completed, Ongoing, Upcoming from live or default projects
  const activeProjects = liveProjects || defaultProjects
  const featuredProjects = useMemo(() => {
    const statuses = ['Completed', 'Ongoing', 'Upcoming']
    const picked = statuses
      .map(st => activeProjects.find(p => p.status?.toLowerCase() === st.toLowerCase()))
      .filter(Boolean)
    if (picked.length > 0) return picked
    return activeProjects.slice(0, 3)
  }, [activeProjects])

  // Dynamic FAQs
  const activeFaqs = useMemo(() => {
    if (liveFaqs && liveFaqs.length > 0) {
      return liveFaqs.map(f => [f.question, f.answer])
    }
    return defaultFaqs
  }, [liveFaqs])

  // Dynamic businesses
  const activeBusinesses = liveBusinesses || defaultBusinesses

  // Resolved hero assets and copy
  const heroBg = heroData?.backgroundImage ? resolveImageUrl(heroData.backgroundImage) : photos.hero
  const heroEyebrow = heroData?.subheading || 'A construction & development brand'
  const heroDesc = heroData?.description || 'Thoughtful places begin with a clear vision. Discover the next chapter of Bothra Buildtech.'
  const heroBtnLabel = heroData?.buttonLabel || 'Explore projects'
  const heroBtnUrl = heroData?.buttonUrl || '/projects'
  const heroSecBtnLabel = heroData?.secondaryBtnLabel || 'Discover our story'
  const heroSecBtnUrl = heroData?.secondaryBtnUrl || '/about-us'

  // Resolved intro assets and copy
  const introEyebrow = introData?.subheading || 'A considered beginning'
  const introHeading = introData?.heading ? (
    <span>{introData.heading}</span>
  ) : (
    <>Good spaces start with <i>good questions.</i></>
  )
  const introCopy = introData?.content || introData?.description || 'Bothra Buildtech is a construction and real-estate development brand. Company history, capabilities and project information will be added here once approved details are available.'
  const introImage = introData?.imageUrl ? resolveImageUrl(introData.imageUrl) : photos.detail
  const introBtnLabel = introData?.buttonLabel || 'Discover more'
  const introBtnUrl = introData?.buttonUrl || '/about-us'

  // Resolved statement band copy
  const statementEyebrow = statementData?.subheading || 'Our approach'
  const statementHeading = statementData?.heading ? (
    <span>{statementData.heading}</span>
  ) : (
    <>Place, purpose<br /><span>and possibility.</span></>
  )
  const statementCopy = statementData?.description || 'We believe the built environment should feel considered at every scale. Our specific approach and services are being confirmed.'

  // Resolved contact band copy
  const ctaEyebrow = ctaData?.subheading || 'Start a conversation'
  const ctaHeading = ctaData?.heading ? (
    <span>{ctaData.heading}</span>
  ) : (
    <>Let’s build<br />what’s next.</>
  )
  const ctaCopy = ctaData?.description || 'For project or company inquiries, reach out to our team.'
  const ctaBtnLabel = ctaData?.primaryBtnLabel || ctaData?.buttonLabel || 'Contact us'

  return (
    <>
      {/* 1. Authentic Scroll-Driven Parallax Typewriter Hero */}
      <section className="home-hero" ref={heroRef} style={{ '--hero-image': `url(${heroBg})` }}>
        <motion.div
          className="home-hero__media"
          style={{
            scale: bgScale,
            filter: bgBlur,
          }}
          aria-hidden="true"
        >
          <div
            className="home-hero__bg-image"
            style={{ backgroundImage: `url(${heroBg})` }}
          />
          <motion.div
            className="home-hero__overlay"
            style={{ opacity: overlayOpacity }}
          />
        </motion.div>

        {/* Grid mark line fading in sync with content */}
        <motion.div
          className="hero-grid-mark"
          aria-hidden="true"
          style={{ opacity: contentOpacity }}
        />

        {/* Scroll-driven upward movement and text opacity fade */}
        <motion.div
          className="wrap hero-content text-white"
          style={{
            y: contentY,
            opacity: contentOpacity,
            color: '#FFFFFF',
          }}
        >
          <span className="eyebrow" style={{ color: 'var(--sandstone-light, #D3A574)' }}>
            {heroEyebrow}
          </span>
          <h1 aria-label={heroHeadingLines.join(' ')} style={{ color: '#FFFFFF' }}>
            {heroHeadingLines.map((line, index) => {
              const lineStart = heroHeadingLines
                .slice(0, index)
                .reduce((length, previousLine) => length + previousLine.length, 0)
              const text = visibleText.slice(lineStart, lineStart + line.length)
              const isTypingLine =
                isTyping &&
                visibleText.length >= lineStart &&
                (visibleText.length < lineStart + line.length ||
                  (index === heroHeadingLines.length - 1 && visibleText.length === lineStart + line.length))
              return (
                <span className="home-hero__typed-line" key={`${line}-${index}`} aria-hidden="true" style={{ color: '#FFFFFF' }}>
                  {index === 1 ? <em style={{ color: 'var(--sandstone-light, #D3A574)' }}>{text}</em> : text}
                  {isTypingLine && <span className="typewriter-cursor" />}
                </span>
              )
            })}
          </h1>
          <div className="hero-bottom">
            <p style={{ color: 'rgba(255, 255, 255, 0.90)' }}>{heroDesc}</p>
            <div className="hero-actions">
              <Button to={heroBtnUrl}>{heroBtnLabel}</Button>
              <Button to={heroSecBtnUrl} variant="outline">{heroSecBtnLabel}</Button>
            </div>
          </div>
        </motion.div>

        {/* Smooth gradient transition to next section */}
        <div className="home-hero__bottom-feather" aria-hidden="true" />
      </section>

      {/* 2. Authentic Introduction & Philosophy Section */}
      <section className="section intro-section" id="introduction">
        <div className="wrap intro-grid">
          <div data-reveal>
            <span className="eyebrow">{introEyebrow}</span>
            <h2>{introHeading}</h2>
            <p>{introCopy}</p>
            <Button to={introBtnUrl} variant="outline">{introBtnLabel}</Button>
          </div>
          <ParallaxRevealImage
            src={introImage}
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
              src={photos.structure}
              alt="Blue glass tower seen from below"
              className="image-frame"
              parallaxStrength={40}
            />
          </div>
        </div>
      </section>

      {/* 3. Authentic Statement Band */}
      <section className="statement-band">
        <div className="wrap statement-grid">
          <span className="eyebrow">{statementEyebrow}</span>
          <h2>{statementHeading}</h2>
          <p>{statementCopy}</p>
          <Link className="round-link" to="/about-us" aria-label="Read about our approach">
            <ArrowUpRight />
          </Link>
        </div>
      </section>

      {/* 4. Authentic Selected Projects Portfolio Grid */}
      <section className="section project-preview">
        <div className="wrap">
          <div className="section-heading project-preview-heading" data-reveal>
            <div>
              <span className="eyebrow">Selected work</span>
              <h2>Our projects</h2>
              <p>A look across completed, ongoing and upcoming developments. Verified developments by Bothra Buildtech.</p>
            </div>
            <Button to="/projects" variant="outline">View all projects</Button>
          </div>
          <div className="home-project-grid">
            {featuredProjects.map((project) => (
              <Link className="home-project-card" to={`/projects/${project.slug}`} key={project.slug || project.id} data-reveal>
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
                  <span className="home-project-card__meta">{project.category}, {project.location}</span>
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

      {/* 5. Authentic Delivery Process Section */}
      <section className="section process-section">
        <div className="wrap">
          <div className="section-heading" data-reveal>
            <span className="eyebrow">From idea to place</span>
            <h2>Thoughtful at<br />every step.</h2>
            <p>A clear framework helps every decision feel connected. Quality and architectural excellence.</p>
          </div>
          <div className="process-grid">
            {[
              ['01', 'Plan', 'Start with place, people and purpose.'],
              ['02', 'Build', 'Bring the vision into physical form.'],
              ['03', 'Deliver', 'Create a lasting sense of place.']
            ].map(([number, title, copy]) => (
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

      {/* 6. Authentic Group Preview Section */}
      <section className="group-preview">
        <ParallaxRevealImage
          src="/architecture-geometric-facade.jpg"
          alt="Geometric architectural facade"
          className="group-photo"
          parallaxStrength={65}
        />
        <div className="group-copy">
          <div className="section-heading" data-reveal>
            <span className="eyebrow">Business references</span>
            <h2>A broader<br />point of view.</h2>
            <p>The following affiliated enterprises and enterprise initiatives represent Bothra Group.</p>
          </div>
          <div className="group-link-list">
            {activeBusinesses.map((business, index) => (
              <Link to="/other-businesses" key={business.slug || business.id || index}>
                <span>0{index + 1}</span>
                <b>{business.name}</b>
                <ArrowUpRight size={18} />
              </Link>
            ))}
          </div>
          <Button to="/other-businesses" variant="outline">View all business references</Button>
        </div>
      </section>

      {/* 7. Authentic FAQ Section */}
      <section className="section faq-section">
        <div className="wrap faq-layout">
          <div className="section-heading" data-reveal>
            <span className="eyebrow">A few answers</span>
            <h2>Good to know.</h2>
            <p>Verified answers to common inquiries regarding developments, processes, and collaborations.</p>
            <Button to="/contact" variant="outline">Ask a question</Button>
          </div>
          <div className="faq-list">
            {activeFaqs.map(([question, answer], index) => (
              <article className="faq-item" key={question}>
                <button
                  type="button"
                  aria-expanded={openFaq === index}
                  onClick={() => setOpenFaq(current => current === index ? -1 : index)}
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

      {/* 8. Authentic Testimonial Marquee */}
      <TestimonialMarquee />

      {/* Render any custom sections added dynamically by Admin via Page Builder */}
      {customSections.length > 0 && (
        <SectionRenderer sections={customSections} />
      )}

      {/* 9. Authentic Contact Band ("Start a conversation / Let’s build what’s next.") */}
      <section
        className="contact-band"
        style={{ '--contact-image': `url(${photos.hero})`, color: '#FFFFFF' }}
      >
        <div className="wrap contact-band-inner" style={{ color: '#FFFFFF' }}>
          <span className="eyebrow" style={{ color: 'var(--sandstone-light, #D3A574)' }}>
            {ctaEyebrow}
          </span>
          <h2 style={{ color: '#FFFFFF' }}>
            {ctaHeading}
          </h2>
          <p style={{ color: 'rgba(255, 255, 255, 0.92)' }}>
            {ctaCopy}
          </p>
          <Button to="/contact" variant="light">
            {ctaBtnLabel}
          </Button>
        </div>
      </section>
    </>
  )
}
