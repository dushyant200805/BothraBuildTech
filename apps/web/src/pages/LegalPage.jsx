import { Fragment, useMemo } from 'react'
import PageHero from '../components/ui/PageHero.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import useCmsPage, { mergePageSections } from '../hooks/useCmsPage.js'
import { resolveImageUrl } from '../utils/url.js'

export default function LegalPage({ kind }) {
  const privacy = kind === 'privacy'
  const slug = privacy ? '/privacy-policy' : '/terms-of-use'
  const { page, getSectionData, isSectionVisible } = useCmsPage(slug)

  const defaultSections = useMemo(
    () =>
      privacy
        ? [
            { id: 'sec_privacy_hero', section_type: 'hero', is_enabled: true },
            { id: 'sec_privacy_content', section_type: 'rich_text', is_enabled: true },
          ]
        : [
            { id: 'sec_terms_hero', section_type: 'hero', is_enabled: true },
            { id: 'sec_terms_content', section_type: 'rich_text', is_enabled: true },
          ],
    [privacy]
  )

  const heroId = privacy ? 'sec_privacy_hero' : 'sec_terms_hero'
  const contentId = privacy ? 'sec_privacy_content' : 'sec_terms_content'

  const heroSec = getSectionData(heroId, {
    subheading: 'Legal information',
    heading: privacy ? 'Privacy policy.' : 'Terms of use.',
    description: 'This page is a placeholder pending review and approval of the applicable legal terms.',
    imageUrl: '/dark-office-tower.jpg',
  })

  const contentSec = getSectionData(contentId, {
    subheading: 'Draft status',
    heading: privacy ? 'Privacy information pending.' : 'Terms pending.',
    content: privacy
      ? 'No personal data is stored or sent to a backend by this frontend. The contact form prepares an email link in your own email application.\n\nApproved legal content should be added after review by the company’s authorized representative.'
      : 'These terms have not been reviewed or approved for publication. Do not rely on this placeholder as legal advice or as a final agreement.\n\nApproved legal content should be added after review by the company’s authorized representative.',
  })

  const sectionsToRender = useMemo(() => {
    return mergePageSections(page?.sections, defaultSections, isSectionVisible)
  }, [page?.sections, defaultSections, isSectionVisible])

  const renderSectionItem = (section, index) => {
    const secId = section.id || section._id || ''
    if (secId === heroId) {
      return (
        <PageHero
          key={secId}
          eyebrow={heroSec.subheading || 'Legal information'}
          title={heroSec.heading || (privacy ? 'Privacy policy.' : 'Terms of use.')}
          description={heroSec.description || 'This page is a placeholder pending review and approval of the applicable legal terms.'}
          image={resolveImageUrl(heroSec.imageUrl || '/dark-office-tower.jpg')}
        />
      )
    }

    if (secId === contentId) {
      const paragraphs = String(contentSec.content || '').split('\n\n').filter(Boolean)
      return (
        <section className="section" key={secId}>
          <div className="wrap legal-copy">
            <span className="eyebrow">{contentSec.subheading || 'Draft status'}</span>
            <h2>{contentSec.heading || (privacy ? 'Privacy information pending.' : 'Terms pending.')}</h2>
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </section>
      )
    }

    return <SectionRenderer key={secId || `legal_sec_${index}`} section={section} index={index} />
  }

  return (
    <>
      {sectionsToRender.map((section, idx) => (
        <Fragment key={section.id || `legal_sec_${idx}`}>
          {renderSectionItem(section, idx)}
        </Fragment>
      ))}
    </>
  )
}
