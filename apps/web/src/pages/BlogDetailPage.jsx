import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Calendar, Clock, User, Tag, Share2, Check } from 'lucide-react'
import PageHero from '../components/ui/PageHero.jsx'
import useReveal from '../animations/useReveal.js'
import apiClient from '../services/apiClient.js'

const DEFAULT_BLOGS_MAP = {
  'strength-of-jodhpur-sandstone-in-modern-engineering': {
    title: 'The Enduring Strength of Jodhpur Sandstone in Modern High-Rise Engineering',
    slug: 'strength-of-jodhpur-sandstone-in-modern-engineering',
    excerpt: 'How contemporary structural engineering integrates regional Rajasthani stone for thermal resilience, seismic stability, and timeless aesthetic power.',
    content: `For over eight centuries, Rajasthan's desert palaces and fortress walls have withstood intense solar radiation, violent sandstorms, and dramatic diurnal temperature shifts of over 25°C. At the heart of this structural durability lies Jodhpur Chhatar sandstone—a fine-to-medium grained quartzitic sandstone possessing compressive strengths exceeding 85 MPa.

### The Physics of Natural Stone in Thermal Envelope Optimization

Modern urban construction in arid regions faces continuous challenges regarding cooling loads and facade thermal transmittance (U-values). Conventional glazed curtain walls, while aesthetically sleek, generate extreme heat gain coefficients that demand massive HVAC energy consumption.

When integrated into ventilated rainscreen facade systems, Jodhpur sandstone creates a natural thermal barrier:
- **Low Thermal Conductivity:** Natural sandstone buffers peak daytime solar radiation, releasing absorbed energy gradually during cool desert evenings.
- **Air Cavity Convection:** The ventilated airspace behind the stone tiles promotes continuous vertical convective air currents, flushing heat away before it penetrates the structural core.
- **Surface Weatherability:** Unlike painted concrete or synthetic composite cladding that degrades under ultraviolet (UV) exposure, natural sandstone oxidizes naturally, developing a richer golden-amber patina with age.

### Precision Engineering & Contemporary Joinery

Bothra Buildtech combines traditional stone masonry wisdom with modern CNC waterjet cutting and precision stainless-steel anchoring brackets (Grade 316). Every slab undergoes acoustic velocity testing and water absorption checks (strictly maintained below 1.5%) before installation.

By harmonizing regional materials with international engineering rigor, our developments deliver buildings that achieve carbon-reduced operational efficiency while honoring the timeless architectural character of Rajasthan.`,
    cover_image: '/architecture-minimal-blue-building.jpg',
    author: 'Dushyant Bothra',
    category: 'Engineering',
    tags: ['Sandstone', 'Engineering', 'Architecture', 'Sustainability'],
    reading_time: '5 min read',
    published_at: '2026-11-01',
  },
  'sustainable-construction-arid-climates-stepwells': {
    title: 'Sustainable Construction in Arid Climates: Lessons from Ancient Stepwells',
    slug: 'sustainable-construction-arid-climates-stepwells',
    excerpt: 'Exploring passive cooling principles, subterranean air channels, and high-efficiency masonry techniques refined for commercial campuses.',
    content: `The stepwells (*baoris*) of western Rajasthan represent one of humanity's most sophisticated examples of climate-responsive architecture. Centuries before the advent of mechanical air handling, these subterranean structures maintained microclimates up to 12°C cooler than the ambient surface temperature.

### Lessons in Subterranean Geothermal Mass

The primary engineering principle governing stepwells is thermal inertia:
1. **Subterranean Shielding:** Placing critical building volumes partially subterranean reduces direct solar exposure and leverages constant subsurface ground temperatures.
2. **Evaporative Cross-Ventilation:** Micro-wind patterns funnel down stepped stone terraces, creating accelerated wind-chimney drafts that carry evaporative moisture throughout the volume.
3. **Deep Shading Geometries:** Deep cantilevered stone eaves (*chhajjas*) and pierced stone screens (*jalis*) filter sunlight while permitting unrestricted airflow.

### Applying Ancient Passive Techniques to Modern Institutional Campuses

At Bothra Buildtech, our educational and commercial master plans reinterpret these classical thermodynamic archetypes through modern computational fluid dynamics (CFD) simulations. 

By designing central shaded courtyards, subterranean auditoriums, and calibrated airflow corridors, we reduce HVAC sizing requirements by up to 35% across our flagship developments.`,
    cover_image: '/garden-pavilion-reflection.jpg',
    author: 'Architectural Team',
    category: 'Architecture',
    tags: ['Architecture', 'Sustainability', 'Green Building'],
    reading_time: '7 min read',
    published_at: '2026-10-18',
  },
  'precision-turnkey-epc-zero-schedule-slippage': {
    title: 'Precision Turnkey EPC: Delivering 500,000+ Sq Ft with Zero Schedule Slippage',
    slug: 'precision-turnkey-epc-zero-schedule-slippage',
    excerpt: 'A comprehensive methodology breakdown of resource scheduling, pre-fabricated steel frameworks, and rigorous on-site quality assurance audits.',
    content: `In commercial and institutional construction, schedule slippage is the single largest driver of budget overruns. For complex projects exceeding 500,000 square feet, achieving zero-schedule slippage requires total alignment between architectural intent, material procurement pipelines, and contractor management.

### The Turnkey EPC Advantage

Unlike fragmented multi-contractor models where architects, structural engineers, and general contractors operate in silos, Bothra Buildtech operates as a single point of accountability:
- **Integrated BIM Coordination:** 3D Building Information Modeling identifies clashes before foundation excavation commences.
- **Direct Material Supply Chains:** Raw materials, structural steel, aggregate, and stone are sourced directly from verified quarries and foundries.
- **Continuous Milestone Audits:** Weekly drone site surveys and photogrammetric progress tracking ensure transparent client milestone reporting.

Through rigorous management standards and uncompromising execution discipline, Bothra Buildtech continues to deliver landmark commercial projects on schedule and within budget.`,
    cover_image: '/office-glass-facade-amber.jpg',
    author: 'Bothra Project Management',
    category: 'Projects',
    tags: ['Turnkey EPC', 'Project Management', 'Commercial'],
    reading_time: '6 min read',
    published_at: '2026-09-24',
  },
}

export default function BlogDetailPage() {
  useReveal()
  const { slug } = useParams()
  const navigate = useNavigate()
  const [blog, setBlog] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('bothra_admin_blogs');
        if (stored) {
          const parsed = JSON.parse(stored);
          const found = parsed.find((b) => b.slug === slug || b.id === slug);
          if (found) return found;
        }
      } catch {}
    }
    return DEFAULT_BLOGS_MAP[slug] || null;
  })
  const [loading, setLoading] = useState(!DEFAULT_BLOGS_MAP[slug])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let isMounted = true
    async function loadArticle() {
      try {
        setLoading(true)
        const res = await apiClient.get(`/public/blogs/${slug}`)
        const item = res?.data?.data || res?.data
        if (isMounted && item && item.title) {
          setBlog(item)
        }
      } catch (err) {
        // Fallback to default blogs map
        if (DEFAULT_BLOGS_MAP[slug]) {
          setBlog(DEFAULT_BLOGS_MAP[slug])
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    loadArticle()
    return () => { isMounted = false }
  }, [slug])

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  if (!blog && !loading) {
    return (
      <div className="section wrap text-center" style={{ padding: '120px 20px', minHeight: '60vh' }}>
        <h2 style={{ fontSize: '28px', color: 'var(--text-primary)', marginBottom: '16px' }}>Article Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>The requested article could not be located or may have been unlisted.</p>
        <Link to="/blogs" className="button" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={16} /> Back to all articles
        </Link>
      </div>
    )
  }

  return (
    <>
      <PageHero
        eyebrow={blog?.category || 'Insights'}
        title={blog?.title || 'Article Overview'}
        description={blog?.excerpt || ''}
        image={blog?.cover_image || '/architecture-minimal-blue-building.jpg'}
      />

      <article className="section" style={{ background: 'var(--bg-primary)', paddingBottom: '96px' }}>
        <div className="wrap" style={{ maxWidth: '820px', margin: '0 auto' }}>
          {/* Back Navigation & Share */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '36px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
            <Link
              to="/blogs"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px',
                fontWeight: 600,
                color: 'var(--primary-color)',
                textDecoration: 'none',
              }}
            >
              <ArrowLeft size={16} /> Back to all articles
            </Link>

            <button
              type="button"
              onClick={handleShare}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '6px',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {copied ? <Check size={14} style={{ color: '#10B981' }} /> : <Share2 size={14} />}
              {copied ? 'Link Copied!' : 'Share Article'}
            </button>
          </div>

          {/* Article Header Metadata */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '20px', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '32px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <User size={15} />
              {blog?.author || 'Bothra Team'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={15} />
              {blog?.published_at ? new Date(blog.published_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'November 2026'}
            </span>
            {blog?.reading_time && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={15} />
                {blog.reading_time}
              </span>
            )}
          </div>

          {/* Article Full Content */}
          <div
            style={{
              fontSize: '17px',
              lineHeight: 1.8,
              color: 'var(--text-primary)',
              whiteSpace: 'pre-line',
            }}
          >
            {blog?.content?.split('\n\n').map((paragraph, index) => {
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

          {/* Tags */}
          {blog?.tags && blog.tags.length > 0 && (
            <div style={{ marginTop: '48px', paddingTop: '24px', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <Tag size={16} style={{ color: 'var(--text-muted)' }} />
              {blog.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    padding: '4px 12px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '4px',
                    fontSize: '12px',
                    color: 'var(--text-muted)',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Bottom CTA Box */}
          <div
            style={{
              marginTop: '64px',
              padding: '40px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              textAlign: 'center',
            }}
          >
            <h3 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>
              Planning an Architectural Landmark?
            </h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '520px', margin: '0 auto 24px', fontSize: '15px' }}>
              Connect with our structural engineers and architectural leads to explore turnkey execution, stone facade engineering, and development consulting.
            </p>
            <Link to="/contact" className="button" style={{ display: 'inline-block' }}>
              Start a Conversation
            </Link>
          </div>
        </div>
      </article>
    </>
  )
}
