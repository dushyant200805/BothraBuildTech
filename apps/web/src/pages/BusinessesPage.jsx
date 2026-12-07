import React, { useMemo, Fragment } from 'react'
import PageHero from '../components/ui/PageHero.jsx'
import Button from '../components/ui/Button.jsx'
import ParallaxRevealImage from '../components/ui/ParallaxRevealImage.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import useReveal from '../animations/useReveal.js'
import { groupBusinesses } from '../data/groupBusinesses.js'
import useCmsPage, { mergePageSections } from '../hooks/useCmsPage.js'
import { resolveImageUrl } from '../utils/url.js'

const DEFAULT_BUSINESS_SECTIONS = [
  { id: 'sec_biz_hero', section_type: 'hero', is_enabled: true },
  { id: 'sec_biz_overview', section_type: 'rich_text', is_enabled: true },
  { id: 'sec_biz_showcase', section_type: 'business_showcase', is_enabled: true },
  { id: 'sec_biz_vision', section_type: 'text_image', is_enabled: true },
]

export default function BusinessesPage() {
  useReveal()
  const { page, getSectionData, isSectionVisible } = useCmsPage('/other-businesses')
  const heroSec = getSectionData('sec_biz_hero', getSectionData('sec_businesses_hero', {
    subheading: 'Business directory',
    heading: 'Different disciplines. Distinct identities.',
    description: 'Explore the broader business ecosystem, affiliated ventures and enterprise initiatives associated with Bothra Group.',
    imageUrl: '/architecture-apartment-corner.jpg',
  }))

  const renderSectionItem = (section, index) => {
    const secId = section.id || section._id || ''
    switch (secId) {
      case 'sec_businesses_hero':
      case 'sec_biz_hero':
        return (
          <PageHero
            key={secId}
            eyebrow={heroSec.subheading || 'Business directory'}
            title={heroSec.heading || 'Different disciplines. Distinct identities.'}
            description={heroSec.description || 'Explore the broader business ecosystem, affiliated ventures and enterprise initiatives associated with Bothra Group.'}
            image={resolveImageUrl(heroSec.imageUrl || '/architecture-apartment-corner.jpg')}
            size="compact"
            buttonLabel={heroSec.buttonLabel || heroSec.primaryBtnLabel}
            buttonUrl={heroSec.buttonUrl || heroSec.primaryBtnUrl}
            secondaryBtnLabel={heroSec.secondaryBtnLabel}
            secondaryBtnUrl={heroSec.secondaryBtnUrl}
          />
        )
      case 'sec_biz_overview':
        return (
          <section className="projects-controls-section" key="sec_biz_overview">
            <div className="wrap">
              <div className="status-overview-banner">
                <div className="status-overview-copy">
                  <span className="eyebrow">Enterprise portfolio</span>
                  <h3>Diversified operations spanning international trade, tea agriculture, and world-class education.</h3>
                </div>
                <p className="projects-verification-badge">{groupBusinesses.length} group businesses · affiliation pending confirmation</p>
              </div>
            </div>
          </section>
        )
      case 'sec_biz_showcase':
        return (
          <section className="section visual-library" key="sec_biz_showcase">
            <div className="wrap">
              <div className="section-head">
                <span className="eyebrow">Cross-sector leadership</span>
                <h2>Affiliated Enterprise Portfolio</h2>
                <p>
                  Diversified business entities operating across international supply chains, agro-plantations, and accredited academic institutions.
                </p>
              </div>

              <div className="gallery-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginTop: '36px' }}>
                {groupBusinesses.map((biz, idx) => {
                  const cardContent = (
                    <article className="project-card" style={{ height: '100%', cursor: biz.website ? 'pointer' : 'default' }}>
                      <div className="project-card-head">
                        <span className="project-num">{String(idx + 1).padStart(2, '0')}</span>
                        <h3>{biz.name}</h3>
                        <p>{biz.description}</p>
                      </div>
                      <div className="project-thumb image-frame">
                        <img src={biz.heroImage} alt={biz.name} loading="lazy" />
                      </div>
                      <div className="project-card-footer">
                        <span className="project-card-tag">{biz.location}</span>
                        <span className="project-status-tag">{biz.category}</span>
                      </div>
                    </article>
                  )
                  return biz.website ? (
                    <a
                      key={biz.slug}
                      href={biz.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
                    >
                      {cardContent}
                    </a>
                  ) : (
                    <Fragment key={biz.slug}>{cardContent}</Fragment>
                  )
                })}
              </div>

              {/* Combined Details of All 3 Businesses (Project Details UI) */}
              <div style={{ marginTop: '64px' }}>
                <span className="eyebrow">Enterprise Details</span>
                <h2 style={{ margin: '12px 0 20px', fontSize: 'clamp(2rem, 3.2vw, 2.75rem)' }}>
                  Bothra Group — Combined Business Overview
                </h2>
                <div style={{ fontSize: '17px', lineHeight: 1.8, color: 'var(--text-primary)' }}>
                  <p style={{ marginBottom: '22px' }}>
                    Beyond real estate and infrastructure, Bothra Group operates three specialized enterprises spanning international trade, sustainable tea agriculture, and K-12 international education.
                  </p>

                  <h3 style={{ fontSize: '22px', fontWeight: 700, marginTop: '36px', marginBottom: '12px' }}>
                    01 · Bothra International — Global Trade & Supply Chain
                  </h3>
                  <p style={{ marginBottom: '14px' }}>
                    Specializing in global procurement, mineral trading, and diversified cross-border supply chain operations across key international corridors.
                  </p>
                  <ul style={{ paddingLeft: '24px', margin: '12px 0 24px' }}>
                    <li style={{ marginBottom: '8px' }}>Global procurement and cross-border commodity logistics</li>
                    <li style={{ marginBottom: '8px' }}>Industrial mineral trading with verified quality assurance</li>
                    <li style={{ marginBottom: '8px' }}>Strategic partnerships across international trade hubs</li>
                  </ul>

                  <h3 style={{ fontSize: '22px', fontWeight: 700, marginTop: '36px', marginBottom: '12px' }}>
                    02 · Bothra Tea Company — Agro & Highland Plantations
                  </h3>
                  <p style={{ marginBottom: '14px' }}>
                    Cultivating premium orthodox and CTC tea leaves across lush highland estates in Assam & Bengal with sustainable processing standards.
                  </p>
                  <ul style={{ paddingLeft: '24px', margin: '12px 0 24px' }}>
                    <li style={{ marginBottom: '8px' }}>Single-origin orthodox and CTC tea cultivation in Assam & Bengal</li>
                    <li style={{ marginBottom: '8px' }}>Eco-conscious estate management and water conservation</li>
                    <li style={{ marginBottom: '8px' }}>Modern processing facilities preserving natural aroma and grade</li>
                  </ul>

                  <h3 style={{ fontSize: '22px', fontWeight: 700, marginTop: '36px', marginBottom: '12px' }}>
                    03 · Bodhi International School — Academic Excellence
                  </h3>
                  <p style={{ marginBottom: '14px' }}>
                    An accredited international day-cum-boarding campus in Jodhpur fostering holistic academic, sporting, and cultural excellence.
                  </p>
                  <ul style={{ paddingLeft: '24px', margin: '12px 0 24px' }}>
                    <li style={{ marginBottom: '8px' }}>Accredited international curriculum with modern laboratories</li>
                    <li style={{ marginBottom: '8px' }}>Full-spectrum sports complex, arts studios, and boarding facilities</li>
                    <li style={{ marginBottom: '8px' }}>Climate-responsive campus architecture designed for student wellbeing</li>
                  </ul>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--border-color)' }}>
                  {['International Trade', 'Agro & Tea', 'Education', 'Assam & Bengal', 'Jodhpur', 'Global Trade'].map((tag) => (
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
              </div>
            </div>
          </section>
        )
      case 'sec_biz_vision':
        return (
          <section className="section business-vision-section" key="sec_biz_vision">
            <div className="wrap business-vision-grid">
              <div className="business-vision-copy" data-aos="fade-right">
                <span className="eyebrow">Multidisciplinary strength</span>
                <h2>Integrated scale across industry sectors.</h2>
                <p>
                  From large-scale real-estate developments to international trade and academic institutions, the Bothra Group leverages cross-disciplinary expertise to deliver enduring impact.
                </p>
                <p>
                  Each independent business operates with autonomous operational rigor while adhering to unified corporate governance and quality benchmarks.
                </p>
                <Button to="/about-us" variant="outline">Learn more about our heritage</Button>
              </div>
              <ParallaxRevealImage
                src="/tea-plantation-misty-hills.jpg"
                alt="Bothra Group agricultural and enterprise heritage"
                className="business-vision-image image-frame"
                parallaxStrength={60}
              >
                <span className="image-caption">Enduring enterprise, diverse disciplines</span>
              </ParallaxRevealImage>
            </div>
          </section>
        )
      default:
        return <SectionRenderer key={secId || `biz_sec_${index}`} section={section} index={index} />
    }
  }

  const sectionsToRender = useMemo(() => {
    return mergePageSections(page?.sections, DEFAULT_BUSINESS_SECTIONS, isSectionVisible)
  }, [page?.sections, isSectionVisible])

  return (
    <>
      {sectionsToRender.map((section, idx) => (
        <Fragment key={section.id || `biz_sec_${idx}`}>
          {renderSectionItem(section, idx)}
        </Fragment>
      ))}
    </>
  )
}
