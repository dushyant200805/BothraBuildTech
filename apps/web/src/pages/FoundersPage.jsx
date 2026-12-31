import React, { useEffect, useRef, useState, useMemo, Fragment } from 'react'
import { Link } from 'react-router-dom'
import PageHero from '../components/ui/PageHero.jsx'
import ParallaxRevealImage from '../components/ui/ParallaxRevealImage.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import FamilyLegacyTimeline from '../components/sections/FamilyLegacyTimeline.jsx'
import useReveal from '../animations/useReveal.js'
import { resolveImageUrl } from '../utils/url.js'
import { bgColorStyle } from '../utils/color.js'
import apiClient from '../services/apiClient.js'
import useCmsPage, { mergePageSections } from '../hooks/useCmsPage.js'

const DEFAULT_FOUNDERS_SECTIONS = [
  { id: 'sec_fnd_hero', section_type: 'hero', is_enabled: true },
  { id: 'sec_fnd_talent', section_type: 'cta', is_enabled: true },
  { id: 'sec_fnd_grid', section_type: 'founders', is_enabled: true },
  { id: 'sec_about_legacy', section_type: 'family_legacy', is_enabled: true },
  { id: 'sec_fnd_showcase', section_type: 'full_image', is_enabled: true },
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
  const [loadingFounders, setLoadingFounders] = useState(true)

  useEffect(() => {
    let isMounted = true

    const loadFounders = async () => {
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
        setFounderList([])
      }
    }

    loadFounders().finally(() => {
      if (isMounted) setLoadingFounders(false)
    })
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
    const secType = (section.section_type || section.type || '').toLowerCase()
    const switchKey = secType === 'founders' ? 'sec_fnd_grid' : secId
    switch (switchKey) {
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
        const gridData = section.data || section.section_data || {}
        const bgTheme = gridData.backgroundTheme
        const bgClass = bgTheme && bgTheme !== 'default' ? `section-bg-${bgTheme}` : ''
        return (
          <section className={`section founders-section ${bgClass}`.trim()} key={secId || 'sec_fnd_grid'} style={bgColorStyle(gridData.bgColor)}>
            <div className="wrap">
              <div className="section-heading section-heading--center" data-reveal>
                <span className="eyebrow">{gridData.subheading ?? 'Executive leadership'}</span>
                <h2>{gridData.heading ?? 'Meet the founders'}</h2>
                {(gridData.description ?? 'Visionary guidance driving our construction standards, architectural integrity, and client trust.') && (
                  <p>
                    {gridData.description ?? 'Visionary guidance driving our construction standards, architectural integrity, and client trust.'}
                  </p>
                )}
              </div>

              {founderList.length ? (
                <div className="founder-editorial-list">
                  {founderList.map((founder, i) => {
                    const paragraphs = String(founder.biography || '')
                      .split(/\r?\n+/)
                      .map((p) => p.trim())
                      .filter(Boolean)
                    return (
                      <article
                        className="founder-editorial-item"
                        key={founder.name || i}
                        data-aos="fade-up"
                        data-aos-duration="700"
                        data-aos-delay={(i % 4) * 100}
                      >
                        <div className="founder-editorial-header">
                          <span className="founder-editorial-eyebrow">
                            {founder.role || 'Meet the founder'}
                          </span>
                          <h3 className="founder-editorial-name">{founder.name}</h3>
                        </div>
                        <div className="founder-editorial-row">
                          <div className="founder-editorial-photo">
                            <img
                              src={resolveImageUrl(founder.image)}
                              alt={founder.name}
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.onerror = null
                                e.currentTarget.src = resolveImageUrl('/owner-1.jpg')
                              }}
                            />
                          </div>
                          {paragraphs.length > 0 && (
                            <div className="founder-editorial-bio">
                              {paragraphs.map((para, idx) => (
                                <p key={idx}>{para}</p>
                              ))}
                            </div>
                          )}
                        </div>
                      </article>
                    )
                  })}
                </div>
              ) : loadingFounders ? (
                <div className="founders-editorial-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{ height: '380px', borderRadius: '14px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', opacity: 0.6 }} />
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
          <section className={`founders-showcase-section ${bgClass}`.trim()} key="sec_fnd_showcase" style={bgColorStyle(scData.bgColor)}>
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
      case 'sec_about_values': {
        const vData = section.data || section.section_data || {}
        const bgTheme = vData.backgroundTheme
        const bgClass = bgTheme && bgTheme !== 'default' ? `section-bg-${bgTheme}` : ''
        const rawLines = String(vData.content || '')
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
        const rules = rawLines.length > 0
          ? rawLines.map((line, i) => {
              const m = line.match(/^(\d{1,2})\s+(.+)$/)
              return { num: m ? m[1].padStart(2, '0') : String(i + 1).padStart(2, '0'), text: m ? m[2] : line }
            })
          : [
              { num: '01', text: 'Approved company values pending.' },
              { num: '02', text: 'Quality philosophy pending approval.' },
              { num: '03', text: 'Leadership principles pending approval.' },
            ]
        return (
          <section className={`section values-section ${bgClass}`.trim()} key={secId || 'sec_about_values'} style={bgColorStyle(vData.bgColor)}>
            <div className="wrap">
              <div className="section-heading">
                {(vData.subheading ?? 'What matters') && <span className="eyebrow">{vData.subheading ?? 'What matters'}</span>}
                <h2>{vData.heading ?? 'Core values'}</h2>
                {vData.description && <p>{vData.description}</p>}
              </div>
              {rules.map((r) => (
                <div className="values-rule" key={r.num}><span>{r.num}</span><span>{r.text}</span><span>—</span></div>
              ))}
            </div>
          </section>
        )
      }
      case 'sec_about_legacy':
      case 'family_legacy':
        return <FamilyLegacyTimeline key={secId || 'sec_about_legacy'} section={section} />
      case 'sec_fnd_metrics':
      case 'statistics':
      case 'stats': {
        return null
      }
      default:
        return <SectionRenderer key={secId || `fnd_sec_${index}`} section={section} index={index} />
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
