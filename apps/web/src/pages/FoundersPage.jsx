import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHero from '../components/ui/PageHero.jsx'
import ParallaxRevealImage from '../components/ui/ParallaxRevealImage.jsx'
import useReveal from '../animations/useReveal.js'
import { founders as staticFounders } from '../data/founders.js'
import { resolveImageUrl } from '../utils/url.js'
import apiClient from '../services/apiClient.js'
import useCmsPage from '../hooks/useCmsPage.js'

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
  const [founderList, setFounderList] = useState(staticFounders)

  useEffect(() => {
    let isMounted = true
    apiClient.get('/public/founders').then((res) => {
      if (isMounted && res.success && Array.isArray(res.data) && res.data.length > 0) {
        setFounderList(res.data.map(f => ({
          name: f.name,
          role: f.designation,
          image: f.image_url,
          biography: f.biography,
        })))
      }
    }).catch(() => {})
    return () => { isMounted = false }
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

  const { getSectionData } = useCmsPage('/about-us/founders')
  const heroSec = getSectionData('sec_founders_hero', {
    subheading: 'Leadership',
    heading: 'The people behind the vision.',
    description: 'Meet the founders, directors and architects shaping our developments and guiding our principles.',
    imageUrl: '/architecture-minimal-blue-building.jpg',
  })

  return (
    <>
      <PageHero
        eyebrow={heroSec.subheading || 'Leadership'}
        title={heroSec.heading || 'The people behind the vision.'}
        description={heroSec.description || 'Meet the founders, directors and architects shaping our developments and guiding our principles.'}
        image={resolveImageUrl(heroSec.imageUrl || '/architecture-minimal-blue-building.jpg')}
      />
      {/* Intro Highlight Banner before Owner Profiles */}
      <section className="founders-talent-cta-section" data-aos="fade-up">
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

      <section className="section founders-section">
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
              {founderList.map((founder, index) => (
                <article
                  className="founder-card"
                  key={founder.name}
                  data-aos="fade-up"
                  data-aos-duration="700"
                  data-aos-delay={(index % 4) * 120}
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

      {/* Standalone Leadership & Architecture Visual Showcase */}
      <section className="founders-showcase-section">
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

      {/* Our Skills & Milestone Metrics Section */}
      <section className="skills-metrics-section" ref={sectionRef}>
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
                  <div className="metric-label">Years Of Experience</div>
                </div>

                <div className="metric-item">
                  <MetricNumber target={1000} suffix="+" isVisible={hasEntered} />
                  <div className="metric-label">Projects Delivered</div>
                </div>

                <div className="metric-item">
                  <MetricNumber target={300} suffix="+" isVisible={hasEntered} />
                  <div className="metric-label">Satisfied Clients</div>
                </div>

                <div className="metric-item">
                  <MetricNumber target={64} isVisible={hasEntered} />
                  <div className="metric-label">Industry Awards</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
