import { useEffect, useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import PageHero from '../components/ui/PageHero.jsx'
import HorizontalProjects from '../components/sections/HorizontalProjects.jsx'
import TestimonialMarquee from '../components/sections/TestimonialMarquee.jsx'
import useReveal from '../animations/useReveal.js'
import { projects as defaultProjects, projectStatuses, statusDescriptions } from '../data/projects.js'
import apiClient from '../services/apiClient.js'
import useCmsPage from '../hooks/useCmsPage.js'
import { resolveImageUrl } from '../utils/url.js'

const statusRoutes = {
  All: '/projects',
  Completed: '/projects/completed',
  Ongoing: '/projects/ongoing',
  Upcoming: '/projects/upcoming',
}

export default function ProjectsPage({ initialStatus = 'All' }) {
  useReveal()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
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

  const { getSectionData } = useCmsPage('/projects')
  const heroSec = getSectionData('sec_projects_hero', {
    subheading: 'Our work',
    heading: 'Projects, with purpose.',
    description: 'Browse our portfolio of developments and landmark projects built with architectural rigor and sustainable engineering.',
    imageUrl: '/architecture-white-tower.jpg',
  })

  return (
    <>
      <PageHero
        eyebrow={heroSec.subheading || 'Our work'}
        title={heroSec.heading || 'Projects, with purpose.'}
        description={heroSec.description || 'Browse our portfolio of developments and landmark projects built with architectural rigor and sustainable engineering.'}
        image={resolveImageUrl(heroSec.imageUrl || '/architecture-white-tower.jpg')}
      />

      <section className="projects-controls-section">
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

      {/* Horizontal Scroll Showcases */}
      {isSearchActive ? (
        filteredProjects.length > 0 ? (
          <HorizontalProjects
            category={initialStatus === 'All' ? 'Filtered Developments' : `${initialStatus} Developments`}
            eyebrow="Search Results"
            sectionTitle={`Matching Projects (${filteredProjects.length})`}
            sectionSubtitle={`Found ${filteredProjects.length} ${filteredProjects.length === 1 ? 'development' : 'developments'} matching "${searchQuery}".`}
            projects={filteredProjects}
          />
        ) : (
          <section className="section empty-search-section">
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
        <>
          <HorizontalProjects
            category="Completed"
            eyebrow="Delivered"
            sectionTitle="Completed Developments"
            sectionSubtitle={statusDescriptions.Completed}
            projects={completedProjects}
            id="completed-projects"
            showOutro={false}
          />
          <HorizontalProjects
            category="Ongoing"
            eyebrow="Under construction"
            sectionTitle="Ongoing Developments"
            sectionSubtitle={statusDescriptions.Ongoing}
            projects={ongoingProjects}
            id="ongoing-projects"
            showOutro={false}
          />
          <HorizontalProjects
            category="Upcoming"
            eyebrow="In planning"
            sectionTitle="Upcoming Developments"
            sectionSubtitle={statusDescriptions.Upcoming}
            projects={upcomingProjects}
            id="upcoming-projects"
          />
        </>
      ) : (
        <HorizontalProjects
          category={initialStatus}
          eyebrow={`${initialStatus} portfolio`}
          sectionTitle={`${initialStatus} Developments`}
          sectionSubtitle={currentDescription}
          projects={filteredProjects}
        />
      )}

      <TestimonialMarquee title="Projects built on trust." />
    </>
  )
}