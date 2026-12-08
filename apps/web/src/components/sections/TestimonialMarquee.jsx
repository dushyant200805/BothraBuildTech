import { useEffect, useState } from 'react'
import { testimonialSamples } from '../../data/testimonials.js'
import apiClient from '../../services/apiClient.js'
import { resolveImageUrl } from '../../utils/url.js'

const defaultImages = [
  '/architecture-apartment-corner.jpg',
  '/city-office-skyline.jpg',
  '/architecture-white-tower.jpg',
  '/blue-glass-tower-angle.jpg',
  '/architecture-curved-white-facade.jpg',
  '/office-glass-facade-amber.jpg',
  '/dark-office-tower.jpg',
  '/courtyard-walkway-perspective.jpg',
]

const defaultProjects = [
  'Bothra Aurum Residences',
  'Bothra Horizon Tower',
  'Bothra Sky Villas',
  'Bothra Corporate Park',
  'Bothra Zenith Heights',
  'Bothra Metropolis Hub',
  'Bothra Heritage Courtyard',
  'Bothra Industrial Logistics',
]

const defaultDates = [
  'April 2025',
  'February 2025',
  'March 2025',
  'January 2025',
  'June 2025',
  'August 2025',
  'September 2025',
  'October 2025',
  'November 2025',
  'December 2025',
]

function TestimonialCard({ testimonial, index = 0 }) {
  const name = testimonial.name || testimonial.client_name || testimonial.author_name || testimonial.author || testimonial.title || `Sample client ${String(index + 1).padStart(2, '0')}`
  const number = testimonial.avatarLabel || String((index % 10) + 1).padStart(2, '0')
  const quote = testimonial.quote || testimonial.testimonial || testimonial.content || 'Uncompromising build quality and clear, disciplined architectural execution throughout.'
  const role = testimonial.role || testimonial.client_designation || testimonial.designation || testimonial.title || 'Illustrative client profile'
  const company = testimonial.company || testimonial.client_company || ''
  const project = testimonial.project || testimonial.project_name || testimonial.project_tag || defaultProjects[index % defaultProjects.length]
  const rawProjectImg = testimonial.projectImage || testimonial.project_image || defaultImages[index % defaultImages.length]
  const projectImg = resolveImageUrl(rawProjectImg)
  const avatarImg = testimonial.avatar || testimonial.client_avatar ? resolveImageUrl(testimonial.avatar || testimonial.client_avatar) : null
  const dateStr = testimonial.date || defaultDates[index % defaultDates.length]
  const isSample = testimonial.sample !== false

  return (
    <article
      className="testimonial-card project-card"
      style={{ minHeight: 'auto', height: 'auto', justifyContent: 'flex-start', gap: '14px' }}
    >
      <div className="project-card-head">
        <span className="project-num">{number}</span>
        <h3>{name}</h3>
        <p>“{quote}”</p>
      </div>
      <div
        className="project-thumb image-frame"
        style={{
          width: '100%',
          height: '160px',
          minHeight: '160px',
          maxHeight: '160px',
          aspectRatio: 'auto',
          overflow: 'hidden',
          borderRadius: '10px',
          flexShrink: 0,
        }}
      >
        <img
          src={projectImg}
          alt={project}
          loading="lazy"
          style={{ width: '100%', height: '160px', maxHeight: '160px', objectFit: 'cover', display: 'block' }}
        />
      </div>
      <div className="project-card-footer" style={{ marginTop: 'auto', paddingTop: '8px' }}>
        <span className="project-card-tag">{role}</span>
        <span className="project-status-tag">{project}</span>
      </div>
    </article>
  )
}

export default function TestimonialMarquee({ items, title = 'Client perspectives' }) {
  const [list, setList] = useState(items || testimonialSamples)

  useEffect(() => {
    if (items && Array.isArray(items) && items.length > 0) {
      setList(items)
      return
    }
    let mounted = true
    apiClient.get('/public/testimonials')
      .then((res) => {
        const data = res?.data?.data || res?.data
        if (mounted && Array.isArray(data) && data.length > 0) {
          const mapped = data.map((t, i) => ({
            id: t.id || t._id || `testi_${i}`,
            name: t.client_name || t.author_name || t.name || t.author || t.title || `Sample client ${String(i + 1).padStart(2, '0')}`,
            avatarLabel: t.avatarLabel || String((i % 10) + 1).padStart(2, '0'),
            role: t.client_designation || t.role || t.designation || 'Illustrative client profile',
            company: t.client_company || t.company || '',
            quote: t.testimonial || t.quote || t.content || '',
            rating: t.rating || 5,
            date: t.date || defaultDates[i % defaultDates.length],
            project: t.project_name || t.project || defaultProjects[i % defaultProjects.length],
            projectImage: t.project_image || t.projectImage || defaultImages[i % defaultImages.length],
            avatar: t.client_avatar || t.avatar || '',
            sample: t.sample !== false,
          }))
          setList(mapped)
        }
      })
      .catch(() => {})
    return () => { mounted = false }
  }, [items])

  if (!list || list.length === 0) return null

  const lanes = [
    list.filter((_, index) => index % 2 === 0),
    list.filter((_, index) => index % 2 === 1),
  ].filter((lane) => lane.length > 0)
  const showingSamples = list.some((testimonial) => testimonial.sample !== false)

  return (
    <section className="testimonial-section relative w-full overflow-hidden py-24" aria-labelledby="testimonial-heading">
      {/* Giant Background Watermark Text */}
      <div className="testimonial-giant-bg" aria-hidden="true">
        <span>PERSPECTIVES</span>
      </div>

      {/* Header Container */}
      <div className="wrap testimonial-heading relative z-10 mx-auto max-w-4xl text-center mb-12">
        <span className="eyebrow inline-block mb-2 font-bold tracking-widest text-xs uppercase">
          Client perspectives
        </span>
        <h2 id="testimonial-heading" className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3">
          {title}
        </h2>
        <p className="text-sm md:text-base">
          {showingSamples
            ? 'Fictional sample content only. These are not real client endorsements.'
            : 'Shared with permission.'}
        </p>
      </div>

      {/* Dual Horizontal Marquee Lanes with Continuous Opposite Direction Animation */}
      <div className="testimonial-lanes relative z-10 w-full overflow-hidden">
        {lanes.map((lane, laneIndex) => (
          <div
            className={`testimonial-marquee-row group relative w-full overflow-hidden ${
              laneIndex % 2 ? 'testimonial-marquee-row--reverse' : ''
            }`}
            key={`lane-${laneIndex}`}
          >
            <div className="testimonial-marquee-track flex w-max will-change-transform group-hover:[animation-play-state:paused]">
              {[false, true].map((isCopy) => (
                <div
                  className="testimonial-marquee-set flex flex-shrink-0 items-stretch gap-6"
                  aria-hidden={isCopy || undefined}
                  key={String(isCopy)}
                >
                  {lane.map((testimonial, itemIdx) => (
                    <TestimonialCard
                      testimonial={testimonial}
                      index={laneIndex * lane.length + itemIdx}
                      key={`${isCopy ? 'copy-' : ''}${testimonial.id || testimonial.name || itemIdx}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
