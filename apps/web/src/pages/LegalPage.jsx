import { Fragment } from 'react'
import PageHero from '../components/ui/PageHero.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import useCmsPage from '../hooks/useCmsPage.js'

export default function LegalPage({ kind }) {
  const privacy = kind === 'privacy'
  const slug = privacy ? '/privacy-policy' : '/terms-of-use'
  const { page } = useCmsPage(slug)

  const cmsSections = Array.isArray(page?.sections)
    ? page.sections.filter((s) => s.is_enabled !== false && s.is_active !== false && s.isVisible !== false)
    : []

  if (cmsSections.length > 0) {
    return (
      <>
        {cmsSections.map((section, idx) => (
          <Fragment key={section.id || section._id || `legal_sec_${idx}`}>
            <SectionRenderer section={section} index={idx} />
          </Fragment>
        ))}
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
