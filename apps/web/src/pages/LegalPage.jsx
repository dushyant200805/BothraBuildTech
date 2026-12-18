import { Fragment } from 'react'
import PageHero from '../components/ui/PageHero.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import useCmsPage from '../hooks/useCmsPage.js'
import { resolveImageUrl } from '../utils/url.js'

const DEFAULT_PRIVACY_CONTENT = `### 1. Information We Collect
We collect information you provide directly through our inquiry forms, including your name, email address, phone number, and project requirements.

### 2. How We Use Information
- Respond to project, partnership, and general inquiries
- Provide architectural, engineering, and development updates
- Improve website performance and user experience

### 3. Data Security & Contact
We implement appropriate technical and organizational measures to safeguard your information. For privacy-related questions, contact us at supportbothrabuildtech@gmail.com.`

const DEFAULT_TERMS_CONTENT = `### 1. Acceptance of Terms
By accessing and using the Bothra Buildtech website, you agree to comply with these Terms & Conditions and all applicable laws.

### 2. Intellectual Property
All architectural renders, project descriptions, trademarks, and brand assets displayed on this website belong to Bothra Group / Bothra Buildtech and may not be reproduced without prior written permission.

### 3. Project Information & Liability
Project specifications, timelines, and visual representations are for informational purposes and subject to final contractual agreements. For inquiries, contact supportbothrabuildtech@gmail.com.`

function renderFormattedLegalContent(rawText) {
  return String(rawText)
    .split('\n\n')
    .filter(Boolean)
    .map((block, idx) => {
      if (block.startsWith('### ')) {
        return <h3 key={idx} style={{ marginTop: '28px', marginBottom: '10px', fontSize: '1.2rem', fontWeight: 700 }}>{block.replace('### ', '')}</h3>
      }
      if (block.startsWith('- ')) {
        return (
          <ul key={idx} style={{ paddingLeft: '22px', margin: '12px 0' }}>
            {block.split('\n').map((li, liIdx) => (
              <li key={liIdx} style={{ marginBottom: '6px' }}>{li.replace(/^- /, '')}</li>
            ))}
          </ul>
        )
      }
      return <p key={idx} style={{ marginBottom: '14px', lineHeight: 1.75 }}>{block}</p>
    })
}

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
            const rawText = (data.content || data.description || '').trim()
            const isPlaceholder = !rawText || rawText.toLowerCase().includes('have not been reviewed') || rawText.toLowerCase().includes('pending')
            const contentToRender = isPlaceholder ? (privacy ? DEFAULT_PRIVACY_CONTENT : DEFAULT_TERMS_CONTENT) : rawText
            return (
              <section className="section" key={key}>
                <div className="wrap legal-copy" style={{ maxWidth: '760px', margin: '0 auto', padding: '24px 0' }}>
                  <h2 style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', fontWeight: 700, marginBottom: '16px' }}>
                    {data.heading || (privacy ? 'Privacy Policy' : 'Terms & Conditions')}
                  </h2>
                  {renderFormattedLegalContent(contentToRender)}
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
