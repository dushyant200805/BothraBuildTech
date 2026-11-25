import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { testimonialSamples } from '../../data/testimonials.js'
import apiClient from '../../services/apiClient.js'

function TestimonialCard({ testimonial }) {
  const name = testimonial.name || testimonial.client_name || testimonial.title || 'Client'
  const initials = testimonial.avatarLabel || (name ? name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('') : 'BB')

  return (
    <article className="testimonial-card relative flex flex-col justify-between overflow-hidden rounded-xl border p-6 transition-all duration-300 hover:shadow-2xl">
      {testimonial.projectImage && (
        <div className="testimonial-card-image relative w-full h-36 overflow-hidden rounded-lg mb-4">
          <img
            src={testimonial.projectImage}
            alt={testimonial.project || 'Project reference'}
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            loading="lazy"
          />
          {testimonial.project && (
            <span className="testimonial-project-badge absolute bottom-2.5 left-2.5 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white bg-slate-950/80 backdrop-blur-sm rounded">
              {testimonial.project}
            </span>
          )}
        </div>
      )}

      <div className="testimonial-rating-row flex items-center justify-between mb-3 text-xs">
        <div className="flex items-center gap-1 text-amber-400" aria-label={`${testimonial.rating || 5} out of 5 stars`}>
          {Array.from({ length: testimonial.rating || 5 }, (_, i) => (
            <Star key={i} size={14} className="fill-amber-400 text-amber-400" aria-hidden="true" />
          ))}
        </div>
        {testimonial.date && (
          <span className="testimonial-date text-xs font-medium">
            {testimonial.date}
          </span>
        )}
      </div>

      <blockquote className="testimonial-quote my-2 text-sm md:text-base font-medium leading-relaxed flex-1">
        “{testimonial.quote}”
      </blockquote>

      <header className="testimonial-card-head flex items-center justify-between gap-3 mt-4 pt-4 border-t">
        <footer className="testimonial-author flex items-center gap-3">
          {testimonial.avatar ? (
            <img src={testimonial.avatar} alt="" className="w-10 h-10 rounded-full object-cover" loading="lazy" />
          ) : (
            <span className="testimonial-avatar flex items-center justify-center w-10 h-10 rounded-full font-bold" aria-hidden="true">
              {initials}
            </span>
          )}
          <span className="testimonial-attribution flex flex-col">
            <cite className="font-semibold text-sm not-italic">{name}</cite>
            <span className="text-xs">
              {testimonial.role}{testimonial.company ? ` · ${testimonial.company}` : ''}
            </span>
          </span>
        </footer>
        {testimonial.sample && <span className="testimonial-sample-label">SAMPLE ONLY</span>}
      </header>
    </article>
  )
}

export default function TestimonialMarquee({ items, title = 'Client perspectives' }) {
  const [list, setList] = useState(items || testimonialSamples)

  useEffect(() => {
    if (items) {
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
            name: t.client_name || t.name || t.title || 'Client',
            role: t.client_designation || t.role || t.designation || 'Client',
            company: t.client_company || t.company || '',
            quote: t.testimonial || t.quote || t.content || '',
            rating: t.rating || 5,
            project: t.project_name || t.project || '',
            projectImage: t.project_image || t.projectImage || '',
            avatar: t.client_avatar || t.avatar || '',
            sample: false,
          }))
          setList(mapped)
        }
      })
      .catch(() => {})
    return () => { mounted = false }
  }, [items])

  if (list.length === 0) return null

  const lanes = [
    list.filter((_, index) => index % 2 === 0),
    list.filter((_, index) => index % 2 === 1),
  ].filter((lane) => lane.length > 0)
  const showingSamples = list.some((testimonial) => testimonial.sample)

  return (
    <section className="testimonial-section relative w-full overflow-hidden py-24" aria-labelledby="testimonial-heading">
      <div className="testimonial-giant-bg" aria-hidden="true">
        <span>PERSPECTIVES</span>
      </div>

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