import { Fragment } from 'react'
import PageHero from '../components/ui/PageHero.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import useCmsPage from '../hooks/useCmsPage.js'
import { resolveImageUrl } from '../utils/url.js'

export default function LegalPage({ kind }) {
  const privacy = kind === 'privacy'
  const slug = privacy ? '/privacy-policy' : '/terms-of-use'
  const { page } = useCmsPage(slug)

  const cmsSections = Array.isArray(page?.sections)
    ? page.sections.filter((s) => s.is_enabled !== false && s.is_active !== false && s.isVisible !== false)
    : []

  if (cmsSections.length > 0) {
    let renderedLegalBody = false
    return (
      <>
        {cmsSections.map((section, idx) => {
          const secType = String(section.section_type || section.type || '').toLowerCase()
          const data = section.section_data || section.data || section.config || {}
          const key = section.id || section._id || `legal_sec_${idx}`

          if (secType === 'hero' || secType === 'hero-banner') {
            return (
              <PageHero
                key={key}
                eyebrow={data.subheading || 'Legal information'}
                title={data.heading || (privacy ? 'Privacy policy.' : 'Terms of use.')}
                description={data.description || 'This page is a placeholder pending review and approval of the applicable legal terms.'}
                image={resolveImageUrl(data.imageUrl || data.backgroundImage || '/dark-office-tower.jpg')}
              />
            )
          }

          if (!renderedLegalBody && (secType === 'rich_text' || secType === 'rich-text')) {
            renderedLegalBody = true
            const rawText = data.content || data.description || ''
            const paragraphs = String(rawText).split('\n\n').filter(Boolean)
            return (
              <section className="section" key={key}>
                <div className="wrap legal-copy">
                  <span className="eyebrow">{data.subheading || 'Draft status'}</span>
                  <h2>{data.heading || (privacy ? 'Privacy information pending.' : 'Terms pending.')}</h2>
                  {paragraphs.length > 0 ? (
                    paragraphs.map((p, pIdx) => <p key={pIdx}>{p}</p>)
                  ) : (
                    <p>Approved legal content should be added after review by the company’s authorized representative.</p>
                  )}
                </div>
              </section>
            )
          }

          return (
            <Fragment key={key}>
              <SectionRenderer section={section} index={idx} />
            </Fragment>
          )
        })}
      </>
    )
  }

  return (
    <>
      <PageHero
        eyebrow="Legal information"
        title={privacy ? 'Privacy policy.' : 'Terms of use.'}
        description="This page is a placeholder pending review and approval of the applicable legal terms."
        image="/dark-office-tower.jpg"
      />
      <section className="section">
        <div className="wrap legal-copy">
          <span className="eyebrow">Draft status</span>
          <h2>{privacy ? 'Privacy information pending.' : 'Terms pending.'}</h2>
          <p>
            {privacy
              ? 'No personal data is stored or sent to a backend by this frontend. The contact form prepares an email link in your own email application.'
              : 'These terms have not been reviewed or approved for publication. Do not rely on this placeholder as legal advice or as a final agreement.'}
          </p>
          <p>Approved legal content should be added after review by the company’s authorized representative.</p>
        </div>
      </section>
    </>
  )
}
