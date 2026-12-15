import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import PageHero from '../components/ui/PageHero.jsx'
import Button from '../components/ui/Button.jsx'
import ParallaxRevealImage from '../components/ui/ParallaxRevealImage.jsx'
import TestimonialMarquee from '../components/sections/TestimonialMarquee.jsx'
import { projects } from '../data/projects.js'
import apiClient from '../services/apiClient.js'
import { normalizeImageField } from '../utils/url.js'

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const [project, setProject] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('bothra_admin_projects');
        if (stored) {
          const parsed = JSON.parse(stored);
          const found = parsed.find((entry) => entry.slug === slug || entry.id === slug);
          if (found) return found;
        }
      } catch {}
    }
    return projects.find((entry) => entry.slug === slug);
  })

  useEffect(() => {
    let mounted = true
    apiClient.get(`/public/projects/${slug}`)
      .then((res) => {
        const item = res?.data?.data || res?.data
        if (mounted && item && (item.name || item.title)) {
          setProject({
            ...item,
            slug: item.slug,
            name: item.name || item.title,
            tagline: item.tagline || item.excerpt || '',
            category: item.category || 'Commercial',
            status: item.status || 'Ongoing',
            location: item.location || 'Rajasthan, India',
            area: item.area || item.specs?.area || item.meta?.specs?.area || '50,000 sq ft',
            year: item.year || item.specs?.year || item.meta?.specs?.year || '2026',
            description: item.description || item.excerpt || '',
            image: normalizeImageField(item),
            specs: item.specs || item.meta?.specs || {
              area: item.area || '50,000 sq ft',
              year: item.year || '2026',
              type: item.type || item.category || 'Commercial',
            },
            features: item.features || [],
            details: item.details || item.content || '',
            tags: item.tags || [],
          })
        }
      })
      .catch(() => {})
    return () => { mounted = false }
  }, [slug])

  const [slideIndex, setSlideIndex] = useState(0)
  const slides = Array.isArray(project?.gallery) && project.gallery.length > 0
    ? project.gallery
        .map((item, idx) => {
          const img = typeof item === 'string' ? normalizeImageField(item) : normalizeImageField(item?.image || item?.url || '');
          const heading = typeof item === 'object' && item?.heading
            ? item.heading
            : (Array.isArray(project?.galleryHeadings) ? project.galleryHeadings[idx] : '') || project?.name || '';
          return img ? { image: img, heading } : null;
        })
        .filter(Boolean)
    : project?.image
      ? [{ image: project.image, heading: project.name }]
      : []
  const activeSlideObj = slides[slideIndex % Math.max(slides.length, 1)] || { image: project?.image || '', heading: project?.name || '' }
  const activeSlide = activeSlideObj.image
  const activeSlideHeading = activeSlideObj.heading || project?.name || ''
  const mapAddress = project?.locationAddress || project?.location || ''
  const rawGoogleMap = (project?.googleMapUrl || '').trim()
  const mapEmbedSrc = rawGoogleMap.includes('/maps/embed')
    ? rawGoogleMap
    : rawGoogleMap
      ? `https://maps.google.com/maps?q=${encodeURIComponent(rawGoogleMap)}&t=&z=14&ie=UTF8&iwloc=&output=embed`
      : mapAddress
        ? `https://maps.google.com/maps?q=${encodeURIComponent(mapAddress)}&t=&z=14&ie=UTF8&iwloc=&output=embed`
        : ''

  if (!project) {
    return (
      <>
        <PageHero
          eyebrow="Project details"
          title="Project information unavailable."
          description="This project has not been published in the verified project directory."
          image="/architecture-geometric-facade.jpg"
        />
        <section className="section">
          <div className="wrap">
            <div className="empty-state">
              <h3>We don’t have verified details for this project.</h3>
              <p>Project locations, status, amenities and specifications are not published until confirmed.</p>
              <Link className="text-link" to="/projects">Return to all projects</Link>
            </div>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      <div className="project-detail-hero-wrap" style={{ position: 'relative', minHeight: '500px' }}>
        <PageHero
          className="project-detail-hero"
          eyebrow={`${project.status} Development · ${project.category}`}
          title={activeSlideHeading}
          description={project.tagline || project.description}
          image={activeSlide}
          style={{ minHeight: '500px' }}
        />
        {slides.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)}
              style={{
                position: 'absolute',
                left: '20px',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: '40px',
                height: '40px',
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.35)',
                background: 'rgba(15,23,42,0.55)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
              style={{
                position: 'absolute',
                right: '20px',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: '40px',
                height: '40px',
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.35)',
                background: 'rgba(15,23,42,0.55)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ChevronRight size={20} />
            </button>
            <div
              style={{
                position: 'absolute',
                bottom: '20px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 10,
                display: 'flex',
                gap: '8px',
              }}
            >
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setSlideIndex(idx)}
                  style={{
                    width: idx === slideIndex ? '20px' : '8px',
                    height: '8px',
                    borderRadius: '999px',
                    border: 'none',
                    background: idx === slideIndex ? '#ffffff' : 'rgba(255,255,255,0.45)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Section 2: About the Project */}
      <section className="section">
        <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '40px', alignItems: 'center' }}>
          <div>
            <ParallaxRevealImage
              src={normalizeImageField(project.aboutImage) || project.image}
              alt={project.aboutHeading || project.name}
              style={{ aspectRatio: '16 / 10', width: '100%' }}
            />
          </div>
          <div>
            <span className="eyebrow">ABOUT THE PROJECT</span>
            <h2>{project.aboutHeading || project.name}</h2>
            <p className="project-detail-desc">{project.aboutDescription || project.description}</p>
            {Array.isArray(project.features) && project.features.length > 0 && (
              <div className="project-features-block" style={{ marginTop: '20px' }}>
                <ul className="project-features-list">
                  {project.features.map((feature) => (
                    <li key={feature}>
                      <CheckCircle2 size={18} className="feature-icon" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="project-detail-actions" style={{ marginTop: '24px' }}>
              <Button to="/contact">Inquire about this project</Button>
              <Link className="text-link" to="/projects">
                <ArrowLeft size={16} /> Back to all projects
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Infrastructure */}
      {(project.infrastructureImage || project.infrastructureDescription || slides[1]?.image) && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <ParallaxRevealImage
              src={normalizeImageField(project.infrastructureImage) || slides[1]?.image || project.image}
              alt={project.infrastructureHeading || 'World-Class Infrastructure'}
              style={{ aspectRatio: '21 / 9', width: '100%' }}
            />
            <div style={{ marginTop: '28px', maxWidth: '720px' }}>
              <span className="eyebrow">INFRASTRUCTURE</span>
              <h2>{project.infrastructureHeading || 'World-Class Infrastructure'}</h2>
              <p className="project-detail-desc">
                {project.infrastructureDescription || project.tagline || project.description}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Section 4: Project Location Map */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          {mapEmbedSrc ? (
            <div style={{ position: 'relative', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--border-subtle, rgba(15,23,42,0.1))' }}>
              <iframe
                title={`${project.name} Location Map`}
                src={mapEmbedSrc}
                style={{ width: '100%', height: '380px', border: 0, display: 'block' }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div
                style={{
                  position: 'absolute',
                  left: '20px',
                  bottom: '20px',
                  maxWidth: '320px',
                  background: 'rgba(255,255,255,0.96)',
                  color: '#0f172a',
                  padding: '16px 20px',
                  borderRadius: '12px',
                  boxShadow: '0 10px 30px rgba(15,23,42,0.12)',
                }}
              >
                <span className="eyebrow" style={{ display: 'block', marginBottom: '4px' }}>LOCATION</span>
                <h3 style={{ margin: '0 0 6px 0', fontSize: '1.05rem', fontWeight: 700 }}>Prime Location</h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569', display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                  <MapPin size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{mapAddress || `${project.latitude}, ${project.longitude}`}</span>
                </p>
              </div>
            </div>
          ) : (
            <div style={{ padding: '24px', borderRadius: '12px', border: '1px solid var(--border-subtle, rgba(15,23,42,0.1))' }}>
              <span className="eyebrow">LOCATION</span>
              <p style={{ margin: '8px 0 0 0', color: 'var(--text-secondary)' }}>Location details are not available for this project yet.</p>
            </div>
          )}
        </div>
      </section>

      {/* Section 5: Testimonials */}
      {Array.isArray(project.testimonials) && project.testimonials.length > 0 && (
        <TestimonialMarquee
          eyebrow="TESTIMONIALS"
          heading="What Our Clients Say"
          testimonials={project.testimonials}
        />
      )}

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap detail-layout">
          <div>
            {typeof (project.details || project.content) === 'string' && (project.details || project.content).trim() && (
              <div style={{ marginTop: '48px' }}>
                <span className="eyebrow">Project Details</span>
                <div
                  style={{
                    fontSize: '17px',
                    lineHeight: 1.8,
                    color: 'var(--text-primary)',
                    whiteSpace: 'pre-line',
                    marginTop: '20px',
                  }}
                >
                  {(project.details || project.content).split('\n\n').map((paragraph, index) => {
                    if (paragraph.startsWith('### ')) {
                      return (
                        <h3
                          key={index}
                          style={{
                            fontSize: '22px',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            marginTop: '40px',
                            marginBottom: '16px',
                          }}
                        >
                          {paragraph.replace('### ', '')}
                        </h3>
                      )
                    }
                    if (paragraph.startsWith('- ')) {
                      return (
                        <ul key={index} style={{ paddingLeft: '24px', margin: '16px 0' }}>
                          {paragraph.split('\n').map((li, liIdx) => (
                            <li key={liIdx} style={{ marginBottom: '8px', color: 'var(--text-primary)' }}>
                              {li.replace('- ', '')}
                            </li>
                          ))}
                        </ul>
                      )
                    }
                    return (
                      <p key={index} style={{ marginBottom: '22px', color: 'var(--text-primary)' }}>
                        {paragraph}
                      </p>
                    )
                  })}
                </div>

                {project.tags && project.tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '36px', paddingTop: '24px', borderTop: '1px solid var(--border-color)' }}>
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          padding: '4px 12px',
                          borderRadius: '4px',
                          border: '1px solid var(--border-color)',
                          background: 'var(--bg-secondary)',
                          fontSize: '13px',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="detail-aside">
            <span>PROJECT SPECIFICATIONS</span>
            <p>{project.name}</p>
            <div className="project-spec-item">
              <span>Status</span>
              <b>{project.status}</b>
            </div>
            <div className="project-spec-item">
              <span>Category</span>
              <b>{project.category}</b>
            </div>
            <div className="project-spec-item">
              <span>Location</span>
              <b>{project.location}</b>
            </div>
            <div className="project-spec-item">
              <span>Development Area</span>
              <b>{project.area}</b>
            </div>
            <div className="project-spec-item">
              <span>Timeline / Delivery</span>
              <b>{project.year}</b>
            </div>
            <div className="project-other-links">
              <span className="eyebrow">Other Developments</span>
              {projects
                .filter((entry) => entry.slug !== slug)
                .slice(0, 3)
                .map((entry) => (
                  <Link key={entry.slug} to={`/projects/${entry.slug}`}>
                    {entry.name} <ArrowUpRight size={15} />
                  </Link>
                ))}
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}