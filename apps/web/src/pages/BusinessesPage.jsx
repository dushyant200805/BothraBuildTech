import React, { useMemo, Fragment } from 'react'
import PageHero from '../components/ui/PageHero.jsx'
import Button from '../components/ui/Button.jsx'
import ParallaxRevealImage from '../components/ui/ParallaxRevealImage.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import useReveal from '../animations/useReveal.js'
import { groupBusinesses } from '../data/groupBusinesses.js'
import useCmsPage, { mergePageSections } from '../hooks/useCmsPage.js'
import { resolveImageUrl } from '../utils/url.js'
import { bgColorStyle } from '../utils/color.js'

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
            eyebrow={heroSec.subheading ?? 'Business directory'}
            title={heroSec.heading ?? 'Different disciplines. Distinct identities.'}
            description={heroSec.description ?? 'Explore the broader business ecosystem, affiliated ventures and enterprise initiatives associated with Bothra Group.'}
            image={resolveImageUrl(heroSec.imageUrl || '/architecture-apartment-corner.jpg')}
            size="compact"
            buttonLabel={heroSec.buttonLabel || heroSec.primaryBtnLabel}
            buttonUrl={heroSec.buttonUrl || heroSec.primaryBtnUrl}
            secondaryBtnLabel={heroSec.secondaryBtnLabel}
            secondaryBtnUrl={heroSec.secondaryBtnUrl}
          />
        )
      case 'sec_biz_overview': {
        const ovData = section.data || section.section_data || {}
        const showcaseSec = (page?.sections || []).find((s) => s.id === 'sec_biz_showcase')
        const showcaseData = showcaseSec?.section_data || showcaseSec?.data || {}
        const bizCount = Array.isArray(showcaseData.businesses) ? showcaseData.businesses.length : groupBusinesses.length
        return (
          <section className="projects-controls-section" key="sec_biz_overview" style={bgColorStyle(ovData.bgColor)}>
            <div className="wrap">
              <div className="status-overview-banner">
                <div className="status-overview-copy">
                  <span className="eyebrow">{ovData.subheading ?? 'Enterprise portfolio'}</span>
                  <h3>{ovData.heading ?? 'Diversified operations spanning international trade, tea agriculture, and world-class education.'}</h3>
                </div>
                <p className="projects-verification-badge">{bizCount} group businesses · affiliation pending confirmation</p>
              </div>
            </div>
          </section>
        )
      }
      case 'sec_biz_showcase': {
        const scData = section.data || section.section_data || {}
        const activeBusinesses = Array.isArray(scData.businesses) ? scData.businesses : groupBusinesses
        return (
          <section className="section visual-library" key="sec_biz_showcase" style={bgColorStyle(scData.bgColor)}>
            <div className="wrap">
              <div className="section-head">
                <span className="eyebrow">{scData.subheading ?? 'Cross-sector leadership'}</span>
                <h2>{scData.heading ?? 'Affiliated Enterprise Portfolio'}</h2>
                <p>
                  {scData.description ?? 'Diversified business entities operating across international supply chains, agro-plantations, and accredited academic institutions.'}
                </p>
              </div>

              {activeBusinesses.length > 0 && (
                <div className="gallery-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginTop: '36px' }}>
                  {activeBusinesses.map((biz, idx) => {
                    const cardImg = resolveImageUrl(biz.heroImage || biz.imageUrl || '/office-glass-facade-blue.jpg')
                    const cardContent = (
                      <article className="project-card" style={{ height: '100%', cursor: biz.website ? 'pointer' : 'default' }}>
                        <div className="project-card-head">
                          <span className="project-num">{String(idx + 1).padStart(2, '0')}</span>
                          <h3>{biz.name}</h3>
                          <p>{biz.description}</p>
                        </div>
                        <div className="project-thumb image-frame">
                          <img src={cardImg} alt={biz.name} loading="lazy" />
                        </div>
                        <div className="project-card-footer">
                          <span className="project-card-tag">{biz.location}</span>
                          <span className="project-status-tag">{biz.category}</span>
                        </div>
                      </article>
                    )
                    return biz.website ? (
                      <a
                        key={biz.slug || biz.name || idx}
                        href={biz.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
                      >
                        {cardContent}
                      </a>
                    ) : (
                      <Fragment key={biz.slug || biz.name || idx}>{cardContent}</Fragment>
                    )
                  })}
                </div>
              )}

              {/* Combined Details of All 3 Businesses (Project Details UI) */}
              <div style={{ marginTop: '64px' }}>
                <span className="eyebrow">Enterprise Details</span>
                <h2 style={{ margin: '12px 0 20px', fontSize: 'clamp(2rem, 3.2vw, 2.75rem)' }}>
                  Bothra Group — Combined Business Overview
                </h2>
                <div style={{ fontSize: '17px', lineHeight: 1.8, color: 'var(--text-primary)' }}>
                  <p style={{ marginBottom: '22px', maxWidth: 'none' }}>
                    Beyond real estate and infrastructure, Bothra Group operates three specialized enterprises spanning international furniture & handicraft exports, sustainable tea agriculture, and K-12 international education.
                  </p>

                  <h3 style={{ fontSize: '22px', fontWeight: 700, marginTop: '36px', marginBottom: '12px' }}>
                    01 · Bothra International — Handcrafted Furniture & Global Exports
                  </h3>
                  <p style={{ marginBottom: '14px', maxWidth: 'none' }}>
                    Founded in 1994 in Jodhpur, Bothra International is a government-recognized export house manufacturing and exporting handcrafted wooden and iron furniture, home accessories, and decorative artifacts to over 35 countries.
                  </p>
                  <ul style={{ paddingLeft: '24px', margin: '12px 0 24px' }}>
                    <li style={{ marginBottom: '8px' }}>80,000+ sq. ft. manufacturing workshops with wood seasoning &amp; treatment, plus 23,000+ sq. ft. display showrooms</li>
                    <li style={{ marginBottom: '8px' }}>Industrial, Vintage, Rustic, French Classic, Bone Inlay, and Metal-clad furniture &amp; home decor collections</li>
                    <li style={{ marginBottom: '8px' }}>EPCH Vriksh Timber Legality, REACH chemical, and C-TPAT certified global supply chain</li>
                  </ul>

                  <h3 style={{ fontSize: '22px', fontWeight: 700, marginTop: '36px', marginBottom: '12px' }}>
                    02 · Bothra Tea Company — Upper Assam CTC &amp; Heritage Tea Trade
                  </h3>
                  <p style={{ marginBottom: '14px', maxWidth: 'none' }}>
                    Rooted in the Bothra family’s agro-tea heritage since 1970, Bothra Tea Company sources premium Upper Assam and Bengal CTC and orthodox teas, operating large-scale wholesale and distribution networks from Jodhpur across India.
                  </p>
                  <ul style={{ paddingLeft: '24px', margin: '12px 0 24px' }}>
                    <li style={{ marginBottom: '8px' }}>Direct procurement from Upper Assam &amp; Bengal tea hubs (including Guwahati)</li>
                    <li style={{ marginBottom: '8px' }}>Bulk CTC, black tea, green tea, and packaged blends distributed nationwide</li>
                    <li style={{ marginBottom: '8px' }}>Jodhpur-based wholesale &amp; stockist operations serving regional and national markets</li>
                  </ul>

                  <h3 style={{ fontSize: '22px', fontWeight: 700, marginTop: '36px', marginBottom: '12px' }}>
                    03 · Bodhi International School — IB, Cambridge &amp; CBSE Campus, Jodhpur
                  </h3>
                  <p style={{ marginBottom: '14px', maxWidth: 'none' }}>
                    Established in 2014 at Shikargarh Enclave, Jodhpur, Bodhi International School is a co-educational day-cum-boarding school (Pre-Nursery to Grade 12) maintaining a ~1:7 teacher-student ratio and holistic mindfulness-based education.
                  </p>
                  <ul style={{ paddingLeft: '24px', margin: '12px 0 24px' }}>
                    <li style={{ marginBottom: '8px' }}>IB Primary Years Programme (PYP), Cambridge Pathway (Lower Secondary, IGCSE, AS &amp; A Levels), and CBSE Senior Secondary</li>
                    <li style={{ marginBottom: '8px' }}>Mini-Olympic swimming pool, synthetic tennis, basketball &amp; squash courts, soccer field, and roller-skating rink</li>
                    <li style={{ marginBottom: '8px' }}>Dedicated music, dance, visual arts, and audio-visual studios with integrated day-boarding and residential hostels</li>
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
      }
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
