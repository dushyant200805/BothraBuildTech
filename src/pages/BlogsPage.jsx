import React, { useState, useEffect, useMemo, Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Clock, User, ArrowRight, Search, BookOpen } from 'lucide-react'
import PageHero from '../components/ui/PageHero.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import useReveal from '../animations/useReveal.js'
import apiClient from '../services/apiClient.js'
import useCmsPage, { mergePageSections } from '../hooks/useCmsPage.js'
import { resolveImageUrl } from '../utils/url.js'

const DEFAULT_BLOGS_SECTIONS = [
  { id: 'sec_blg_hero', section_type: 'hero', is_enabled: true },
  { id: 'sec_blg_feed', section_type: 'rich_text', is_enabled: true },
]

const DEFAULT_BLOGS = [
  {
    id: '1',
    title: 'The Enduring Strength of Jodhpur Sandstone in Modern High-Rise Engineering',
    slug: 'strength-of-jodhpur-sandstone-in-modern-engineering',
    excerpt: 'How contemporary structural engineering integrates regional Rajasthani stone for thermal resilience, seismic stability, and timeless aesthetic power.',
    content: 'Jodhpur sandstone has sustained Rajasthan architectural legacy across centuries...',
    cover_image: '/architecture-minimal-blue-building.jpg',
    author: 'Dushyant Bothra',
    category: 'Engineering',
    tags: ['Sandstone', 'Engineering', 'Architecture', 'Sustainability'],
    reading_time: '5 min read',
    published_at: '2026-11-01',
    is_featured: true,
  },
  {
    id: '2',
    title: 'Sustainable Construction in Arid Climates: Lessons from Ancient Stepwells',
    slug: 'sustainable-construction-arid-climates-stepwells',
    excerpt: 'Exploring passive cooling principles, subterranean air channels, and high-efficiency masonry techniques refined for commercial campuses.',
    content: 'Traditional water architecture and stepwells (baoris) of western Rajasthan offer invaluable passive cooling lessons...',
    cover_image: '/garden-pavilion-reflection.jpg',
    author: 'Architectural Team',
    category: 'Architecture',
    tags: ['Architecture', 'Sustainability', 'Green Building'],
    reading_time: '7 min read',
    published_at: '2026-10-18',
    is_featured: false,
  },
  {
    id: '3',
    title: 'Precision Turnkey EPC: Delivering 500,000+ Sq Ft with Zero Schedule Slippage',
    slug: 'precision-turnkey-epc-zero-schedule-slippage',
    excerpt: 'A comprehensive methodology breakdown of resource scheduling, pre-fabricated steel frameworks, and rigorous on-site quality assurance audits.',
    content: 'Turnkey execution demands uncompromising synchronicity between architectural blueprints and structural execution...',
    cover_image: '/office-glass-facade-amber.jpg',
    author: 'Bothra Project Management',
    category: 'Projects',
    tags: ['Turnkey EPC', 'Project Management', 'Commercial'],
    reading_time: '6 min read',
    published_at: '2026-09-24',
    is_featured: false,
  },
]

export default function BlogsPage() {
  useReveal()
  const [blogs, setBlogs] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('bothra_admin_blogs');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return DEFAULT_BLOGS;
  })
  const [activeTag, setActiveTag] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let isMounted = true
    async function loadBlogs() {
      try {
        setLoading(true)
        const res = await apiClient.get('/public/blogs')
        const items = res?.data?.data || res?.data || []
        if (isMounted && Array.isArray(items) && items.length > 0) {
          setBlogs(items)
        }
      } catch (err) {
        if (typeof window !== 'undefined') {
          try {
            const stored = localStorage.getItem('bothra_admin_blogs');
            if (stored) {
              const parsed = JSON.parse(stored);
              if (Array.isArray(parsed) && parsed.length > 0) setBlogs(parsed);
            }
          } catch {}
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    loadBlogs()
    return () => { isMounted = false }
  }, [])

  const tags = ['All', ...new Set(blogs.flatMap((b) => b.tags || [b.category || 'Architecture']))]

  const filteredBlogs = blogs.filter((blog) => {
    const matchesTag = activeTag === 'All' || (blog.tags && blog.tags.includes(activeTag)) || blog.category === activeTag
    const matchesSearch = !searchQuery.trim() || 
      blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (blog.excerpt && blog.excerpt.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesTag && matchesSearch
  })

  const { page, getSectionData, isSectionVisible } = useCmsPage('/blogs')
  const heroSec = getSectionData('sec_blg_hero', getSectionData('sec_blogs_hero', {
    subheading: 'Insights & Perspectives',
    heading: 'Architectural insights, built to last.',
    description: 'Thought leadership on stone engineering, sustainable construction in arid climates, and the evolving skylines of Rajasthan.',
    imageUrl: '/office-glass-facade-amber.jpg',
  }))

  const renderSectionItem = (section, index) => {
    const secId = section.id || section._id || ''
    switch (secId) {
      case 'sec_blogs_hero':
      case 'sec_blg_hero':
        return (
          <PageHero
            key={secId}
            eyebrow={heroSec.subheading || 'Insights & Perspectives'}
            title={heroSec.heading || <>Architectural insights,<br />built to last.</>}
            description={heroSec.description || 'Thought leadership on stone engineering, sustainable construction in arid climates, and the evolving skylines of Rajasthan.'}
            image={resolveImageUrl(heroSec.imageUrl || '/office-glass-facade-amber.jpg')}
            buttonLabel={heroSec.buttonLabel || heroSec.primaryBtnLabel}
            buttonUrl={heroSec.buttonUrl || heroSec.primaryBtnUrl}
            secondaryBtnLabel={heroSec.secondaryBtnLabel}
            secondaryBtnUrl={heroSec.secondaryBtnUrl}
          />
        )
      case 'sec_blg_feed':
      case 'sec_blg_featured':
        return (
          <section className="section" key="sec_blg_feed" style={{ minHeight: '600px', background: 'var(--bg-primary)' }}>
            <div className="wrap">
              {/* Controls: Tags Filter & Search */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '48px' }}>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setActiveTag(tag)}
                      style={{
                        padding: '8px 18px',
                        borderRadius: '999px',
                        fontSize: '13px',
                        fontWeight: 500,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        border: activeTag === tag ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                        background: activeTag === tag ? 'var(--primary-color)' : 'var(--bg-secondary)',
                        color: activeTag === tag ? '#FFFFFF' : 'var(--text-primary)',
                      }}
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                <div style={{ position: 'relative', minWidth: '260px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search articles..."
                    style={{
                      width: '100%',
                      padding: '9px 14px 9px 38px',
                      borderRadius: '6px',
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      fontSize: '14px',
                    }}
                  />
                </div>
              </div>

              {/* Blogs Grid */}
              {filteredBlogs.length === 0 ? (
                <div className="empty-state" style={{ padding: '60px 20px', textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <BookOpen size={40} style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
                  <h3 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)' }}>No articles found</h3>
                  <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Try searching with different terms or selecting another category.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '32px' }}>
                  {filteredBlogs.map((blog) => (
                    <article
                      key={blog.id || blog.slug}
                      style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                      }}
                    >
                      {/* Article Cover Image */}
                      <div style={{ position: 'relative', width: '100%', height: '220px', overflow: 'hidden', background: 'var(--bg-highlight)' }}>
                        <img
                          src={blog.cover_image || '/architecture-minimal-blue-building.jpg'}
                          alt={blog.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                        />
                        {blog.category && (
                          <span
                            style={{
                              position: 'absolute',
                              top: '14px',
                              left: '14px',
                              padding: '4px 12px',
                              background: 'rgba(14, 20, 36, 0.85)',
                              backdropFilter: 'blur(4px)',
                              color: '#FFFFFF',
                              fontSize: '11px',
                              fontWeight: 600,
                              letterSpacing: '0.06em',
                              textTransform: 'uppercase',
                              borderRadius: '4px',
                              border: '1px solid rgba(255, 255, 255, 0.2)',
                            }}
                          >
                            {blog.category}
                          </span>
                        )}
                      </div>

                      {/* Article Content */}
                      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                        {/* Metadata: Date & Read Time */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Calendar size={13} />
                            {blog.published_at ? new Date(blog.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Nov 2026'}
                          </span>
                          {blog.reading_time && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <Clock size={13} />
                              {blog.reading_time}
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h2 style={{ fontSize: '19px', fontWeight: 600, lineHeight: 1.35, color: 'var(--text-primary)', marginBottom: '12px' }}>
                          <Link to={`/blogs/${blog.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                            {blog.title}
                          </Link>
                        </h2>

                        {/* Excerpt */}
                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '20px', flex: 1 }}>
                          {blog.excerpt}
                        </p>

                        {/* Footer: Author & Read Link */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: 'auto' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>
                            <User size={14} />
                            {blog.author || 'Bothra Team'}
                          </span>
                          <Link
                            to={`/blogs/${blog.slug}`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontSize: '13px',
                              fontWeight: 600,
                              color: 'var(--primary-color)',
                              textDecoration: 'none',
                            }}
                          >
                            Read Article <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )
      default:
        return <SectionRenderer key={secId || `blg_sec_${index}`} section={section} index={index} />
    }
  }

  const sectionsToRender = useMemo(() => {
    return mergePageSections(page?.sections, DEFAULT_BLOGS_SECTIONS, isSectionVisible)
  }, [page?.sections, isSectionVisible])

  return (
    <>
      {sectionsToRender.map((section, idx) => (
        <Fragment key={section.id || `blg_sec_${idx}`}>
          {renderSectionItem(section, idx)}
        </Fragment>
      ))}
    </>
  )
}
