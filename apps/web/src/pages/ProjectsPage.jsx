import React, { useEffect, useMemo, useState, Fragment } from 'react'
import { Search, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import PageHero from '../components/ui/PageHero.jsx'
import HorizontalProjects from '../components/sections/HorizontalProjects.jsx'
import TestimonialMarquee from '../components/sections/TestimonialMarquee.jsx'
import LocationMapSection from '../components/sections/LocationMapSection.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import { projects as defaultProjects, projectStatuses, statusDescriptions } from '../data/projects.js'
import apiClient from '../services/apiClient.js'
import useCmsPage, { mergePageSections } from '../hooks/useCmsPage.js'
import { resolveImageUrl } from '../utils/url.js'

const statusRoutes = {
  All: '/projects',
  Completed: '/projects/completed',
  Ongoing: '/projects/ongoing',
  Upcoming: '/projects/upcoming',
}

const DEFAULT_STATUS_ORDER = ['Completed', 'Ongoing', 'Upcoming']

const DEFAULT_PROJECTS_SECTIONS = [
  { id: 'sec_prj_hero', section_type: 'hero', is_enabled: true },
  { id: 'sec_prj_overview', section_type: 'rich_text', is_enabled: true },
  { id: 'sec_prj_directory', section_type: 'featured_projects', is_enabled: true },
  { id: 'sec_prj_testimonials', section_type: 'testimonials', is_enabled: true },
]

export default function ProjectsPage({ initialStatus = 'All' }) {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusOrder, setStatusOrder] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('bothra_project_status_order')
        if (stored) {
          const parsed = JSON.parse(stored)
          if (Array.isArray(parsed) && parsed.length === 3) return parsed
        }
      } catch {}
    }
    return DEFAULT_STATUS_ORDER
  })

  useEffect(() => {
    let mounted = true
    apiClient.get('/public/project-status-order')
      .then((res) => {
        const order = res?.data?.data || res?.data
        if (mounted && Array.isArray(order) && order.length === 3) {
          setStatusOrder(order)
          try {
            localStorage.setItem('bothra_project_status_order', JSON.stringify(order))
          } catch {}
        }
      })
      .catch(() => {})

    const syncOrder = () => {
      try {
        const stored = localStorage.getItem('bothra_project_status_order')
        if (stored) {
          const parsed = JSON.parse(stored)
          if (Array.isArray(parsed) && parsed.length === 3) setStatusOrder(parsed)
        }
      } catch {}
    }
    window.addEventListener('bothra_project_status_order_update', syncOrder)
    window.addEventListener('storage', syncOrder)
    return () => {
      mounted = false
      window.removeEventListener('bothra_project_status_order_update', syncOrder)
      window.removeEventListener('storage', syncOrder)
    }
  }, [])
  const [projectList, setProjectList] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('bothra_admin_projects');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return defaultProjects;
  })

  useEffect(() => {
    let mounted = true
    apiClient.get('/public/projects')
      .then((res) => {
        const data = res?.data?.data || res?.data
        if (mounted && Array.isArray(data) && data.length > 0) {
          const mapped = data.map((item) => ({
            slug: item.slug,
            name: item.name || item.title,
            tagline: item.tagline || item.excerpt || '',
            category: item.category || 'Commercial',
            status: item.status || 'Ongoing',
            location: item.location || 'Rajasthan, India',
            description: item.description || item.excerpt || '',
            image: item.image || item.featured_image || '/architecture-white-tower.jpg',
            specs: item.specs || item.meta?.specs || {
              area: item.area || '50,000 sq ft',
              year: item.year || '2026',
              type: item.type || item.category || 'Commercial',
            },
            features: item.features || [],
          }))
          setProjectList(mapped)
        }
      })
      .catch(() => {
        if (typeof window !== 'undefined') {
          try {
            const stored = localStorage.getItem('bothra_admin_projects');
            if (stored) {
              const parsed = JSON.parse(stored);
              if (Array.isArray(parsed) && parsed.length > 0) setProjectList(parsed);
            }
          } catch {}
        }
      })
    return () => { mounted = false }
  }, [])

  const handleStatusClick = (status) => {
    navigate(statusRoutes[status] || '/projects')
  }

  const completedProjects = useMemo(
    () => projectList.filter((p) => p.status === 'Completed'),
    [projectList]
  )
  const ongoingProjects = useMemo(
    () => projectList.filter((p) => p.status === 'Ongoing'),
    [projectList]
  )
  const upcomingProjects = useMemo(
    () => projectList.filter((p) => p.status === 'Upcoming'),
    [projectList]
  )

  // Filter based on status and search query
  const filteredProjects = useMemo(() => {
    let result = projectList
    if (initialStatus !== 'All') {
      result = result.filter(
        (p) => p.status.toLowerCase() === initialStatus.toLowerCase()
      )
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q)
      )
    }
    return result
  }, [projectList, initialStatus, searchQuery])

  const currentDescription = statusDescriptions[initialStatus] || statusDescriptions.All
  const isSearchActive = searchQuery.trim().length > 0

  const { page, getSectionData, isSectionVisible } = useCmsPage('/projects')
  const heroSec = getSectionData('sec_prj_hero', getSectionData('sec_projects_hero', {
    subheading: 'Our work',
    heading: 'Projects, with purpose.',
    description: 'Browse our portfolio of developments and landmark projects built with architectural rigor and sustainable engineering.',
    imageUrl: '/architecture-white-tower.jpg',
  }))

  const renderSectionItem = (section, index) => {
    const secId = section.id || section._id || ''
    switch (secId) {
      case 'sec_projects_hero':
      case 'sec_prj_hero':
        return (
          <PageHero
            key={secId}
            eyebrow={heroSec.subheading || 'Our work'}
            title={heroSec.heading || 'Projects, with purpose.'}
            description={heroSec.description || 'Browse our portfolio of developments and landmark projects built with architectural rigor and sustainable engineering.'}
            image={resolveImageUrl(heroSec.imageUrl || '/architecture-white-tower.jpg')}
            buttonLabel={heroSec.buttonLabel || heroSec.primaryBtnLabel}
            buttonUrl={heroSec.buttonUrl || heroSec.primaryBtnUrl}
            secondaryBtnLabel={heroSec.secondaryBtnLabel}
            secondaryBtnUrl={heroSec.secondaryBtnUrl}
          />
        )
      case 'sec_prj_overview':
        return (
          <section className="projects-controls-section" key="sec_prj_overview">
            <div className="wrap">
              <div className="status-overview-banner">
                <div className="status-overview-copy">
                  <span className="eyebrow">
                    {initialStatus === 'All' ? 'Portfolio overview' : `${initialStatus} portfolio`}
                  </span>
                  <h3>{currentDescription}</h3>
                </div>
                <p className="projects-verification-badge">Project information is being verified.</p>
              </div>

              {/* Search & Status Navigation Tabs */}
              <div className="projects-toolbar">
                <div
                  className="projects-status-tabs"
                  role="group"
                  aria-label="Filter projects by status"
                >
                  {projectStatuses.map((status) => {
                    const isActive = initialStatus.toLowerCase() === status.toLowerCase()
                    return (
                      <button
                        key={status}
                        type="button"
                        className={`projects-tab-btn ${isActive ? 'is-active' : ''}`}
                        aria-pressed={isActive}
                        onClick={() => handleStatusClick(status)}
                      >
                        {status}
                      </button>
                    )
                  })}
                </div>

                <div className="projects-search-wrap">
                  <Search size={16} className="projects-search-icon" aria-hidden="true" />
                  <input
                    type="text"
                    className="projects-search-input"
                    placeholder="Search projects..."
                    aria-label="Search projects"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="projects-search-clear"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search text"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )
      case 'sec_prj_directory':
        return isSearchActive ? (
          filteredProjects.length > 0 ? (
            <HorizontalProjects
            disableScrollAnimation
              disableScrollAnimation
              key="sec_prj_directory_search"
              category={initialStatus === 'All' ? 'Filtered Developments' : `${initialStatus} Developments`}
              eyebrow="Search Results"
              sectionTitle={`Matching Projects (${filteredProjects.length})`}
              sectionSubtitle={`Found ${filteredProjects.length} ${filteredProjects.length === 1 ? 'development' : 'developments'} matching "${searchQuery}".`}
              projects={filteredProjects}
            />
          ) : (
            <section className="section empty-search-section" key="sec_prj_directory_empty">
              <div className="wrap empty-search-inner">
                <p>No verified projects match this search.</p>
                <button
                  type="button"
                  className="button button--outline"
                  onClick={() => setSearchQuery('')}
                >
                  Clear filters
                </button>
              </div>
            </section>
          )
        ) : initialStatus === 'All' ? (
          <Fragment key="sec_prj_directory_all">
            {statusOrder.map((statusKey, idx) => {
              const cfg = {
                Completed: { eyebrow: 'Delivered', sectionTitle: 'Completed Developments', projects: completedProjects, id: 'completed-projects' },
                Ongoing: { eyebrow: 'Under construction', sectionTitle: 'Ongoing Developments', projects: ongoingProjects, id: 'ongoing-projects' },
                Upcoming: { eyebrow: 'In planning', sectionTitle: 'Upcoming Developments', projects: upcomingProjects, id: 'upcoming-projects' },
              }[statusKey]
              if (!cfg) return null
              return (
                <HorizontalProjects
                  disableScrollAnimation
                  key={statusKey}
                  category={statusKey}
                  eyebrow={cfg.eyebrow}
                  sectionTitle={cfg.sectionTitle}
                  sectionSubtitle={statusDescriptions[statusKey]}
                  projects={cfg.projects}
                  id={cfg.id}
                  showOutro={idx === statusOrder.length - 1}
                />
              )
            })}
          </Fragment>
        ) : (
          <HorizontalProjects
            disableScrollAnimation
            key={`sec_prj_directory_${initialStatus}`}
            category={initialStatus}
            eyebrow={`${initialStatus} portfolio`}
            sectionTitle={`${initialStatus} Developments`}
            sectionSubtitle={currentDescription}
            projects={filteredProjects}
          />
        )
      case 'sec_prj_testimonials':
        return (
          <Fragment key="sec_prj_testimonials">
            <TestimonialMarquee title="Projects built on trust." />
            <LocationMapSection />
          </Fragment>
        )
      default:
        return <SectionRenderer key={secId || `prj_sec_${index}`} section={section} index={index} />
    }
  }

  const sectionsToRender = useMemo(() => {
    return mergePageSections(page?.sections, DEFAULT_PROJECTS_SECTIONS, isSectionVisible)
  }, [page?.sections, isSectionVisible])

  return (
    <>
      {sectionsToRender.map((section, idx) => (
        <Fragment key={section.id || `prj_sec_${idx}`}>
          {renderSectionItem(section, idx)}
        </Fragment>
      ))}
    </>
  )
}