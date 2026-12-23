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

export default function FoundersPage({ embedded = false, hideSkills = false, onlySkills = false } = {}) {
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
        if (isMounted && assetRes?.success) {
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
        const fndRes = await apiClient.get('/public/founders')
        const fndList = Array.isArray(fndRes?.data) ? fndRes.data : []
        if (isMounted && fndRes?.success && fndList.length > 0) {
          setFounderList(fndList.map((f) => ({
            name: f.name || f.title,
            role: f.designation || f.role || '',
            image: f.image_url || f.imageUrl || f.image || '',
            biography: f.biography || f.bio || f.description || '',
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
            eyebrow={heroSec.subheading ?? 'Leadership'}
            title={heroSec.heading ?? 'The people behind the vision.'}
            description={heroSec.description ?? 'Meet the founders, directors and architects shaping our developments and guiding our principles.'}
            image={resolveImageUrl(heroSec.imageUrl || '/architecture-minimal-blue-building.jpg')}
            buttonLabel={heroSec.buttonLabel || heroSec.primaryBtnLabel}
            buttonUrl={heroSec.buttonUrl || heroSec.primaryBtnUrl}
            secondaryBtnLabel={heroSec.secondaryBtnLabel}
            secondaryBtnUrl={heroSec.secondaryBtnUrl}
          />
        )
      case 'sec_fnd_talent':
        if (embedded) return null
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
      case 'sec_fnd_grid': {
        const bgTheme = (section.data || section.section_data || {}).backgroundTheme
        const bgClass = bgTheme && bgTheme !== 'default' ? `section-bg-${bgTheme}` : ''
        return (
          <section className={`section founders-section ${bgClass}`.trim()} key="sec_fnd_grid">
            <div className="wrap">
              <div className="section-heading section-heading--center" data-reveal>
                <span className="eyebrow">Executive leadership</span>
                <h2>Meet the founders</h2>
                <p>
                  Visionary guidance driving our construction standards, architectural integrity, and client trust.
                </p>
              </div>

              {founderList.length ? (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 340px))',
                    justifyContent: 'center',
                    gap: '28px',
                  }}
                >
                  {founderList.map((founder, i) => (
                    <article
                      className="founder-profile-card"
                      key={founder.name || i}
                      data-aos="fade-up"
                      data-aos-duration="700"
                      data-aos-delay={(i % 4) * 120}
                      style={{
                        background: '#ffffff',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        border: '1px solid rgba(15, 23, 42, 0.08)',
                        boxShadow: '0 10px 30px rgba(15, 23, 42, 0.06)',
                        display: 'flex',
                        flexDirection: 'column',
                        textAlign: 'left',
                      }}
                    >
                      <div style={{ position: 'relative', height: '290px', width: '100%', background: '#e2e8f0', overflow: 'hidden' }}>
                        <img
                          src={resolveImageUrl(founder.image)}
                          alt={founder.name}
                          loading="lazy"
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            objectPosition: 'top center',
                            display: 'block',
                          }}
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = resolveImageUrl('/owner-1.jpg')
                          }}
                        />
                        {founder.role && (
                          <span
                            style={{
                              position: 'absolute',
                              top: '14px',
                              left: '14px',
                              background: '#ffffff',
                              color: '#0f172a',
                              padding: '6px 12px',
                              borderRadius: '8px',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.12)',
                            }}
                          >
                            {founder.role}
                          </span>
                        )}
                      </div>
                      <div style={{ padding: '20px 22px 24px' }}>
                        <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                          {founder.name}
                        </h3>
                        {founder.biography && (
                          <p
                            style={{
                              margin: 0,
                              fontSize: '0.88rem',
                              lineHeight: 1.55,
                              color: '#475569',
                              display: '-webkit-box',
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {founder.biography}
                          </p>
                        )}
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
      }
      case 'sec_fnd_showcase': {
        const scData = section.data || section.section_data || {}
        const bgTheme = scData.backgroundTheme
        const bgClass = bgTheme && bgTheme !== 'default' ? `section-bg-${bgTheme}` : ''
        const scHeading = scData.heading || 'Built on integrity. Guided by experience.'
        const scSubheading = scData.subheading || 'Architectural governance'
        const scDescription =
          scData.description ||
          'Our founders unite strategic capital allocation with architectural and civil engineering rigor. Every square foot is planned to maximize longevity, community value, and capital efficiency.'
        const scImage = resolveImageUrl(scData.imageUrl || scData.backgroundImage || scData.image || '/dark-office-tower.jpg')
        return (
          <section className={`founders-showcase-section ${bgClass}`.trim()} key="sec_fnd_showcase">
            <div className="wrap">
              <div className="founders-showcase-grid">
                <ParallaxRevealImage
                  src={scImage}
                  alt="Bothra Buildtech executive development tower"
                  className="founders-showcase-image image-frame"
                  parallaxStrength={55}
                >
                  <span className="image-caption">Disciplined governance, landmark architecture</span>
                </ParallaxRevealImage>
                <div className="founders-showcase-copy" data-aos="fade-left">
                  <span className="eyebrow">{scSubheading}</span>
                  <h2>{scHeading}</h2>
                  <p>
                    {scDescription}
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
      }
      case 'sec_fnd_metrics': {
        if (hideSkills) return null
        const mData = section.data || section.section_data || {}
        const skillsList = Array.isArray(mData.skills) && mData.skills.length > 0
          ? mData.skills
          : [
              { label: 'Architectural Planning', percentage: 85 },
              { label: 'Structural Engineering', percentage: 90 },
              { label: 'Sustainable Development', percentage: 77 },
            ]
        const metricsList = Array.isArray(mData.metrics) && mData.metrics.length > 0
          ? mData.metrics
          : [
              { value: '20+', label: 'Years of Legacy' },
              { value: '1,000+', label: 'Developments Delivered' },
              { value: '300+', label: 'Trusted Clients' },
              { value: '64', label: 'Industry Honors' },
            ]
        const bgTheme = mData.backgroundTheme
        const bgClass = bgTheme && bgTheme !== 'default' ? `section-bg-${bgTheme}` : ''
        return (
          <section className={`skills-metrics-section ${bgClass}`.trim()} ref={sectionRef} key="sec_fnd_metrics">
            <div className="wrap">
              <div className="skills-metrics-grid">
                <div className="skills-block" data-aos="fade-right">
                  <h2 className="skills-title">Achievements</h2>
                  <p className="skills-desc">
                    {mData.description || 'Leading with architectural discipline, precision engineering, and modern sustainable design across large-scale developments.'}
                  </p>

                  <div className="skills-list">
                    {skillsList.map((sk, idx) => (
                      <SkillItem
                        key={idx}
                        label={sk.label || ''}
                        targetPercent={Number(sk.percentage) || 0}
                        isVisible={hasEntered}
                      />
                    ))}
                  </div>
                </div>

                <div className="metrics-block" data-aos="fade-left">
                  <div className="metrics-grid">
                    {metricsList.map((m, idx) => {
                      const rawVal = String(m.value || '0').replace(/,/g, '').trim()
                      const match = rawVal.match(/^(\d+)(.*)$/)
                      const target = match ? Number(match[1]) : 0
                      const suffix = match ? match[2] : ''
                      return (
                        <div className="metric-item" key={idx}>
                          <MetricNumber target={target} suffix={suffix} isVisible={hasEntered} />
                          <div className="metric-label">{m.label || ''}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )
      }
      default:
        return embedded ? null : <SectionRenderer key={secId || `fnd_sec_${index}`} section={section} index={index} />
    }
  }

  const sectionsToRender = useMemo(() => {
    return mergePageSections(page?.sections, DEFAULT_FOUNDERS_SECTIONS, isSectionVisible)
  }, [page?.sections, isSectionVisible])

  const filteredSections = onlySkills
    ? sectionsToRender.filter((s) => s.id === 'sec_fnd_metrics' || s.section_type === 'skills')
    : sectionsToRender

  return (
    <>
      {filteredSections.map((section, idx) => (
        <Fragment key={section.id || `fnd_sec_${idx}`}>
          {renderSectionItem(section, idx)}
        </Fragment>
      ))}
    </>
  )
}
