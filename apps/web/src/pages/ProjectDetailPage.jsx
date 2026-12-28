import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowUpRight, BookOpen, CheckCircle2, MapPin } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Splide, SplideSlide } from '@splidejs/react-splide'
import '@splidejs/react-splide/css'
import PageHero from '../components/ui/PageHero.jsx'
import Button from '../components/ui/Button.jsx'
import ParallaxRevealImage from '../components/ui/ParallaxRevealImage.jsx'
import BrochureViewer from '../components/ui/BrochureViewer.jsx'
import TestimonialMarquee from '../components/sections/TestimonialMarquee.jsx'
import { projects } from '../data/projects.js'
import apiClient from '../services/apiClient.js'
import { normalizeImageField } from '../utils/url.js'
import { bgColorStyle } from '../utils/color.js'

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
  const [brochureOpen, setBrochureOpen] = useState(false)
  const [mapLoaded, setMapLoaded] = useState(false)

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
  const brochurePages = Array.isArray(project?.brochurePages) ? project.brochurePages.filter(Boolean) : []
  const brochureFile = project?.brochureFile || ''
  const brochureFileName = project?.brochureFileName || ''
  const hasBrochure = Boolean(brochureFile) || brochurePages.length > 0
  const mapAddress = project?.locationAddress || project?.location || ''
  const rawMapInput = (project?.googleMapUrl || '').trim()
  const iframeSrcMatch = rawMapInput.match(/<iframe[^>]+src=["']([^"']+)["']/i)
  const rawGoogleMap = iframeSrcMatch ? iframeSrcMatch[1].trim() : rawMapInput
  const isEmbedMapUrl = rawGoogleMap.includes('/maps/embed') || /[?&]output=embed\b/i.test(rawGoogleMap)
  const coordsMatch = rawGoogleMap.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)
  const queryParamMatch = rawGoogleMap.match(/[?&](?:q|query)=([^&]+)/i)
  const pbCoordsMatch = rawGoogleMap.match(/!2d(-?\d+(?:\.\d+)?)!3d(-?\d+(?:\.\d+)?)/)
  const fallbackCoords =
    project?.latitude && project?.longitude ? `${project.latitude},${project.longitude}` : ''

  const mapEmbedSrc = isEmbedMapUrl
    ? rawGoogleMap
    : coordsMatch
      ? `https://maps.google.com/maps?q=${coordsMatch[1]},${coordsMatch[2]}&t=&z=15&ie=UTF8&iwloc=&output=embed`
      : mapAddress
        ? `https://maps.google.com/maps?q=${encodeURIComponent(mapAddress)}&t=&z=14&ie=UTF8&iwloc=&output=embed`
        : fallbackCoords
          ? `https://maps.google.com/maps?q=${fallbackCoords}&t=&z=15&ie=UTF8&iwloc=&output=embed`
          : ''

  // Where a click on the map should take the user: never open an embed URL directly in a new tab
  const mapLinkUrl = rawGoogleMap && !isEmbedMapUrl
    ? rawGoogleMap
    : coordsMatch
      ? `https://www.google.com/maps/search/?api=1&query=${coordsMatch[1]},${coordsMatch[2]}`
      : queryParamMatch
        ? `https://www.google.com/maps/search/?api=1&query=${queryParamMatch[1]}`
        : pbCoordsMatch
          ? `https://www.google.com/maps/search/?api=1&query=${pbCoordsMatch[2]},${pbCoordsMatch[1]}`
          : mapAddress
            ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapAddress)}`
            : fallbackCoords
              ? `https://www.google.com/maps/search/?api=1&query=${fallbackCoords}`
              : 'https://www.google.com/maps'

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
      <div className="project-detail-hero-wrap" style={{ position: 'relative', minHeight: '800px', ...bgColorStyle(project.heroBgColor) }}>
        <Splide
          options={{
            type: slides.length > 1 ? 'loop' : 'slide',
            perPage: 1,
            arrows: slides.length > 1,
            pagination: slides.length > 1,
            autoplay: slides.length > 1,
            interval: 5000,
            pauseOnHover: true,
          }}
          aria-label={`${project.name} gallery`}
        >
          {slides.map((slide, idx) => (
            <SplideSlide key={idx}>
              <PageHero
                className="project-detail-hero"
                eyebrow={`${project.status} Development · ${project.category}`}
                title={slide.heading || project.name}
                description={project.tagline || project.description}
                image={slide.image}
                style={{ minHeight: '800px' }}
              />
            </SplideSlide>
          ))}
        </Splide>
      </div>

      {/* Section 2: About the Project */}
      <section className="section" style={bgColorStyle(project.aboutBgColor)}>
        <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '40px', alignItems: 'center' }}>
          <div>
            <img
              src={normalizeImageField(project.aboutImage) || project.image}
              alt={project.aboutHeading || project.name}
              style={{ width: '100%', height: 'auto', maxHeight: '460px', objectFit: 'cover', borderRadius: '14px', display: 'block' }}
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
      {(project.infrastructureImage || project.infrastructureDescription || slides[1]?.image || hasBrochure) && (
        <section className="section" style={{ paddingTop: 0, ...bgColorStyle(project.infrastructureBgColor) }}>
          <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '40px', alignItems: 'center' }}>
            <div>
              <span className="eyebrow">INFRASTRUCTURE</span>
              <h2>{project.infrastructureHeading || 'World-Class Infrastructure'}</h2>
              <p className="project-detail-desc">
                {project.infrastructureDescription || project.tagline || project.description}
              </p>
              {hasBrochure && (
                <button
                  type="button"
                  onClick={() => setBrochureOpen(true)}
                  style={{
                    marginTop: '24px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '14px 28px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'var(--primary-color, #B07A3C)',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '14px',
                    letterSpacing: '0.02em',
                    cursor: 'pointer',
                  }}
                >
                  <BookOpen size={18} /> View Brochure
                </button>
              )}
            </div>
            <div>
              <img
                src={normalizeImageField(project.infrastructureImage) || slides[1]?.image || project.image}
                alt={project.infrastructureHeading || 'World-Class Infrastructure'}
                style={{ width: '100%', height: 'auto', maxHeight: '640px', objectFit: 'contain', borderRadius: '16px', display: 'block' }}
              />
            </div>
          </div>
        </section>
      )}

      {/* Section 5: Testimonials */}
      {Array.isArray(project.testimonials) && project.testimonials.length > 0 && (
        <TestimonialMarquee
          eyebrow="TESTIMONIALS"
          heading="What Our Clients Say"
          testimonials={project.testimonials}
        />
      )}

      <section className="section" style={{ paddingTop: 0, ...bgColorStyle(project.detailsBgColor) }}>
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

      {/* Project Location Map — placed at the bottom, just before the footer */}
      <section className="section" style={{ paddingTop: 0, ...bgColorStyle(project.mapBgColor) }}>
        <div className="wrap">
          {mapEmbedSrc ? (
            <a
              href={mapLinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${project.name} location in Google Maps`}
              style={{ position: 'relative', display: 'block', width: '100%', height: '380px', minHeight: '360px', borderRadius: '16px', overflow: 'hidden', background: 'var(--bg-secondary, #0f172a)', border: '1px solid var(--border-subtle, rgba(15,23,42,0.1))', cursor: 'pointer', textDecoration: 'none' }}
            >
              <iframe
                title={`${project.name} Location Map`}
                src={mapEmbedSrc}
                onLoad={() => setMapLoaded(true)}
                style={{ width: '100%', height: '380px', border: 0, display: 'block', pointerEvents: 'none', opacity: mapLoaded ? 1 : 0, transition: 'opacity 0.4s ease' }}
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
            </a>
          ) : (
            <div style={{ padding: '24px', borderRadius: '12px', border: '1px solid var(--border-subtle, rgba(15,23,42,0.1))' }}>
              <span className="eyebrow">LOCATION</span>
              <p style={{ margin: '8px 0 0 0', color: 'var(--text-secondary)' }}>Location details are not available for this project yet.</p>
            </div>
          )}
        </div>
      </section>

      <BrochureViewer
        fileUrl={brochureFile}
        fileName={brochureFileName}
        pages={brochurePages}
        open={brochureOpen}
        onClose={() => setBrochureOpen(false)}
        title={`${project.name} Brochure`}
      />
    </>
  )
}