import React, { useEffect, useRef, useState, useMemo, Fragment } from 'react'
import { Link } from 'react-router-dom'
import PageHero from '../components/ui/PageHero.jsx'
import ParallaxRevealImage from '../components/ui/ParallaxRevealImage.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import useReveal from '../animations/useReveal.js'
import { founders as staticFounders } from '../data/founders.js'
import { resolveImageUrl } from '../utils/url.js'
import apiClient from '../services/apiClient.js'
import useCmsPage, { mergePageSections } from '../hooks/useCmsPage.js'

const DEFAULT_FOUNDERS_SECTIONS = [
  { id: 'sec_fnd_hero', section_type: 'hero', is_enabled: true },
  { id: 'sec_fnd_talent', section_type: 'cta', is_enabled: true },
  { id: 'sec_fnd_grid', section_type: 'founders', is_enabled: true },
  { id: 'sec_fnd_showcase', section_type: 'full_image', is_enabled: true },
  { id: 'sec_fnd_metrics', section_type: 'statistics', is_enabled: true },
]

function useCounter(targetValue, isTriggered, duration = 1800) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!isTriggered) return undefined

    let startTime = null
    let frameId = null

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp
      const elapsed = timestamp - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easeProgress = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(easeProgress * targetValue))

      if (progress < 1) {
        frameId = requestAnimationFrame(step)
      } else {
        setCount(targetValue)
      }
    }

    frameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameId)
  }, [targetValue, isTriggered, duration])

  return count
}

function MetricNumber({ target, suffix = '', isVisible }) {
  const value = useCounter(target, isVisible)
  return (
    <div className="metric-number">
      {value.toLocaleString()}{suffix}
    </div>
  )
}

function SkillItem({ label, targetPercent, isVisible }) {
  const percent = useCounter(targetPercent, isVisible, 1400)
  return (
    <div className="skill-item">
      <div className="skill-info">
        <span className="skill-label">{label}</span>
        <span className="skill-percent">{percent}%</span>
      </div>
      <div className="skill-bar-track">
        <div
          className="skill-bar-fill"
          style={{ width: `${isVisible ? targetPercent : 0}%` }}
        />
      </div>
    </div>
  )
}

export default function FoundersPage() {
  useReveal()
  const sectionRef = useRef(null)
  const [hasEntered, setHasEntered] = useState(false)
  const [founderList, setFounderList] = useState([])

  useEffect(() => {
    let isMounted = true

    const loadFounders = async () => {
      try {
        const assetRes = await apiClient.get('/public/assets?type=founder')
        const rawList = Array.isArray(assetRes?.data)
          ? assetRes.data
          : (assetRes?.data?.items || assetRes?.data?.assets || [])
        if (isMounted && assetRes?.success && rawList.length > 0) {
          const active = rawList.filter((f) => f.isActive !== false && f.is_active !== false)
          if (active.length > 0) {
            setFounderList(active.map((f) => ({
              name: f.title || f.name,
              role: f.data?.role || f.subtitle || f.role || f.designation || '',
              image: f.imageUrl || f.image_url || f.image || '',
              biography: f.description || f.biography || '',
            })))
            return
          }
        }
      } catch {}

      try {
        const res = await apiClient.get('/public/founders')
        if (isMounted && res.success && Array.isArray(res.data) && res.data.length > 0) {
          setFounderList(res.data.map((f) => ({
            name: f.name,
            role: f.designation,
            image: f.image_url,
            biography: f.biography,
          })))
          return
        }
      } catch {}

      if (isMounted) {
        setFounderList(staticFounders)
      }
    }

    loadFounders()
    window.addEventListener('bothra_cms_update', loadFounders)
    window.addEventListener('storage', loadFounders)
    return () => {
      isMounted = false
      window.removeEventListener('bothra_cms_update', loadFounders)
      window.removeEventListener('storage', loadFounders)
    }
  }, [])

  useEffect(() => {
    const target = sectionRef.current
    if (!target) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setHasEntered(true)
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.25 }
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  const { page, getSectionData, isSectionVisible } = useCmsPage('/about-us/founders')
  const heroSec = getSectionData('sec_fnd_hero', getSectionData('sec_founders_hero', {
    subheading: 'Leadership',
    heading: 'The people behind the vision.',
    description: 'Meet the founders, directors and architects shaping our developments and guiding our principles.',
    imageUrl: '/architecture-minimal-blue-building.jpg',
  }))

  const renderSectionItem = (section, index) => {
    const secId = section.id || section._id || ''
    switch (secId) {
      case 'sec_founders_hero':
      case 'sec_fnd_hero':
        return (
          <PageHero
            key={secId}
            eyebrow={heroSec.subheading || 'Leadership'}
            title={heroSec.heading || 'The people behind the vision.'}
            description={heroSec.description || 'Meet the founders, directors and architects shaping our developments and guiding our principles.'}
            image={resolveImageUrl(heroSec.imageUrl || '/architecture-minimal-blue-building.jpg')}
            buttonLabel={heroSec.buttonLabel || heroSec.primaryBtnLabel}
            buttonUrl={heroSec.buttonUrl || heroSec.primaryBtnUrl}
            secondaryBtnLabel={heroSec.secondaryBtnLabel}
            secondaryBtnUrl={heroSec.secondaryBtnUrl}
          />
        )
      case 'sec_fnd_talent':
        return (
          <section className="founders-talent-cta-section" data-aos="fade-up" key="sec_fnd_talent">
            <div className="wrap">
              <div className="founders-talent-cta-grid">
                <h2 className="founders-talent-title">
                  Looking for the right partners for your vision?
                </h2>
                <div className="founders-talent-copy">
                  <p>
                    Connect with the leadership and engineering minds behind Bothra Buildtech. We bring decades of architectural mastery, precision execution, and disciplined governance to shape spaces with purpose.
                  </p>
                  <Link to="/contact" className="founders-talent-btn">
                    Connect with leadership
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )
      case 'sec_fnd_grid':
        return (
          <section className="section founders-section" key="sec_fnd_grid">
            <div className="wrap">
              <div className="section-heading section-heading--center" data-reveal>
                <span className="eyebrow">Executive leadership</span>
                <h2>Meet the founders</h2>
                <p>
                  Visionary guidance driving our construction standards, architectural integrity, and client trust.
                </p>
              </div>

              {founderList.length ? (
                <div className="founders-grid">
                  {founderList.map((founder, i) => (
                    <article
                      className="founder-card"
                      key={founder.name}
                      data-aos="fade-up"
                      data-aos-duration="700"
                      data-aos-delay={(i % 4) * 120}
                    >
                      <div className="founder-card-head">
                        <h3 className="founder-card-name">{founder.name}</h3>
                        <p className="founder-card-role">{founder.role}</p>
                      </div>
                      <div className="founder-card-portrait-wrap">
                        <img
                          src={resolveImageUrl(founder.image)}
                          alt={founder.name}
                          className="founder-card-portrait"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = resolveImageUrl('/owner-1.jpg')
                          }}
                        />
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <span className="eyebrow">Founder profiles</span>
                  <h3>Leadership information is being verified.</h3>
                  <p>No founder names, biographies, portraits or messages have been supplied for publication.</p>
                </div>
              )}
            </div>
          </section>
        )
      case 'sec_fnd_showcase':
        return (
          <section className="founders-showcase-section" key="sec_fnd_showcase">
            <div className="wrap">
              <div className="founders-showcase-grid">
                <ParallaxRevealImage
                  src="/dark-office-tower.jpg"
                  alt="Bothra Buildtech executive development tower"
                  className="founders-showcase-image image-frame"
                  parallaxStrength={55}
                >
                  <span className="image-caption">Disciplined governance, landmark architecture</span>
                </ParallaxRevealImage>
                <div className="founders-showcase-copy" data-aos="fade-left">
                  <span className="eyebrow">Architectural governance</span>
                  <h2>Built on integrity. Guided by experience.</h2>
                  <p>
                    Our founders unite strategic capital allocation with architectural and civil engineering rigor. Every square foot is planned to maximize longevity, community value, and capital efficiency.
                  </p>
                  <div className="founders-showcase-pills">
                    <span className="showcase-pill">Sustainable Engineering</span>
                    <span className="showcase-pill">Urban Planning</span>
                    <span className="showcase-pill">Capital Discipline</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )
      case 'sec_fnd_metrics':
        return (
          <section className="skills-metrics-section" ref={sectionRef} key="sec_fnd_metrics">
            <div className="wrap">
              <div className="skills-metrics-grid">
                <div className="skills-block" data-aos="fade-right">
                  <h2 className="skills-title">Our skills</h2>
                  <p className="skills-desc">
                    Leading with architectural discipline, precision engineering, and modern sustainable design across large-scale developments.
                  </p>

                  <div className="skills-list">
                    <SkillItem
                      label="Architectural Planning"
                      targetPercent={85}
                      isVisible={hasEntered}
                    />
                    <SkillItem
                      label="Structural Engineering"
                      targetPercent={90}
                      isVisible={hasEntered}
                    />
                    <SkillItem
                      label="Sustainable Development"
                      targetPercent={77}
                      isVisible={hasEntered}
                    />
                  </div>
                </div>

                <div className="metrics-block" data-aos="fade-left">
                  <div className="metrics-grid">
                    <div className="metric-item">
                      <MetricNumber target={20} suffix="+" isVisible={hasEntered} />
                      <div className="metric-label">Years of Legacy</div>
                    </div>

                    <div className="metric-item">
                      <MetricNumber target={1000} suffix="+" isVisible={hasEntered} />
                      <div className="metric-label">Developments Delivered</div>
                    </div>

                    <div className="metric-item">
                      <MetricNumber target={300} suffix="+" isVisible={hasEntered} />
                      <div className="metric-label">Trusted Clients</div>
                    </div>

                    <div className="metric-item">
                      <MetricNumber target={64} isVisible={hasEntered} />
                      <div className="metric-label">Industry Honors</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )
      default:
        return <SectionRenderer key={secId || `fnd_sec_${index}`} section={section} index={index} />
    }
  }

  const sectionsToRender = useMemo(() => {
    return mergePageSections(page?.sections, DEFAULT_FOUNDERS_SECTIONS, isSectionVisible)
  }, [page?.sections, isSectionVisible])

  return (
    <>
      {sectionsToRender.map((section, idx) => (
        <Fragment key={section.id || `fnd_sec_${idx}`}>
          {renderSectionItem(section, idx)}
        </Fragment>
      ))}
    </>
  )
}
