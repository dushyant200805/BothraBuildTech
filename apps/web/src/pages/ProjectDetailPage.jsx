import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import PageHero from '../components/ui/PageHero.jsx'
import Button from '../components/ui/Button.jsx'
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
      <PageHero
        eyebrow={`${project.status} Development · ${project.category}`}
        title={project.name}
        description={project.tagline || project.description}
        image={project.image}
      />
      <section className="section">
        <div className="wrap detail-layout">
          <div>
            <span className="eyebrow">Project overview</span>
            <h2>{project.name}</h2>
            <p className="project-detail-desc">{project.description}</p>

            {project.features && (
              <div className="project-features-block">
                <h3>Key Highlights & Features</h3>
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

            <div className="project-detail-actions">
              <Button to="/contact">Inquire about this project</Button>
              <Link className="text-link" to="/projects">
                <ArrowLeft size={16} /> Back to all projects
              </Link>
            </div>

            {(project.details || project.content) && (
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