import React, { useMemo, Fragment } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHero from '../components/ui/PageHero.jsx'
import Button from '../components/ui/Button.jsx'
import ParallaxRevealImage from '../components/ui/ParallaxRevealImage.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import useCmsPage, { mergePageSections } from '../hooks/useCmsPage.js'
import FoundersPage from './FoundersPage.jsx'
import { resolveImageUrl } from '../utils/url.js'
import { bgColorStyle } from '../utils/color.js'

const defaultAboutImage = '/architecture-minimal-blue-building.jpg'

const DEFAULT_ABOUT_SECTIONS = [
  { id: 'sec_about_hero', section_type: 'hero', is_enabled: true },
  { id: 'sec_about_story', section_type: 'text_image', is_enabled: true },
  { id: 'sec_about_vision', section_type: 'rich_text', is_enabled: true },
  { id: 'sec_about_values', section_type: 'rich_text', is_enabled: true },
  { id: 'sec_about_founders_link', section_type: 'cta', is_enabled: true },
]

export default function AboutPage() {
  const { page, getSectionData, isSectionVisible } = useCmsPage('/about-us')
  const { page: foundersPage } = useCmsPage('/about-us/founders')

  const heroSec = getSectionData('sec_about_hero', {
    subheading: 'About Bothra Buildtech',
    heading: 'A place to begin. A purpose to build.',
    description: 'An introduction to the brand, its story and the principles behind its work.',
    imageUrl: defaultAboutImage,
  })

  const storySec = getSectionData('sec_about_story', {
    subheading: 'Our story',
    heading: 'Building with clarity, from the ground up.',
    description: 'Bothra Buildtech is a construction and real-estate development brand. Verified company history, operating locations, project experience and service details are pending approval and will be added here without unsupported claims.',
    imageUrl: defaultAboutImage,
    buttonLabel: 'Connect with us',
    buttonUrl: '/contact',
  })

  const visionSec = getSectionData('sec_about_vision', {
    subheading: 'Vision & mission',
    heading: 'Grounded in a point of view.',
    description: 'Approved vision and mission statements have not yet been provided. This space is reserved for the company’s own words.',
  })

  const valuesSec = getSectionData('sec_about_values', {
    subheading: 'What matters',
    heading: 'Core values',
    description: 'Company values will be published after review and approval.',
  })

  const nextSec = getSectionData('sec_about_founders_link', {
    subheading: 'Next',
    heading: 'Meet the people behind the work.',
    buttonLabel: 'Founders information',
    buttonUrl: '/about-us/founders',
  })

  const heroImg = resolveImageUrl(heroSec.imageUrl || heroSec.backgroundImage || defaultAboutImage)
  const storyImg = resolveImageUrl(storySec.imageUrl || defaultAboutImage)

  const renderSectionItem = (section, index) => {
    const secId = section.id || section._id || ''
    switch (secId) {
      case 'sec_about_hero':
        return (
          <PageHero
            key="sec_about_hero"
            eyebrow={heroSec.subheading ?? 'About Bothra Buildtech'}
            title={heroSec.heading ?? <>A place to begin.<br />A purpose to build.</>}
            description={heroSec.description ?? 'An introduction to the brand, its story and the principles behind its work.'}
            image={heroImg}
            buttonLabel={heroSec.buttonLabel || heroSec.primaryBtnLabel}
            buttonUrl={heroSec.buttonUrl || heroSec.primaryBtnUrl}
            secondaryBtnLabel={heroSec.secondaryBtnLabel}
            secondaryBtnUrl={heroSec.secondaryBtnUrl}
          />
        )
      case 'sec_about_story': {
        const bgTheme = (section.data || section.section_data || {}).backgroundTheme
        const bgClass = bgTheme && bgTheme !== 'default' ? `section-bg-${bgTheme}` : ''
        return (
          <section className={`section ${bgClass}`.trim()} key="sec_about_story" style={bgColorStyle(storySec.bgColor)}>
            <div className="wrap about-story">
              <div className="about-side" data-reveal>
                {(storySec.subheading ?? 'Our story') && <span className="eyebrow">{storySec.subheading ?? 'Our story'}</span>}
                <span className="vertical-note">Foundations</span>
              </div>
              <div data-reveal>
                <h2>{storySec.heading ?? 'Building with clarity, from the ground up.'}</h2>
                <p>{storySec.description ?? storySec.content}</p>
                <p>For now, this page provides a framework for the company’s story rather than presenting unconfirmed milestones as fact.</p>
                {(storySec.buttonLabel ?? 'Connect with us') && (
                  <Button to={storySec.buttonUrl || '/contact'} variant="outline">
                    {storySec.buttonLabel ?? 'Connect with us'}
                  </Button>
                )}
              </div>
              <ParallaxRevealImage
                src={storyImg}
                alt="Light-filled contemporary architecture"
                className="about-story-image image-frame"
                parallaxStrength={55}
                data-reveal
              >
                <span className="image-caption">Spaces shaped by intention</span>
              </ParallaxRevealImage>
            </div>
          </section>
        )
      }
      case 'sec_about_vision':
        return (
          <section className="vision-section" key="sec_about_vision" style={bgColorStyle(visionSec.bgColor)}>
            <div className="wrap vision-grid">
              <div data-reveal>
                {(visionSec.subheading ?? 'Vision & mission') && <span className="eyebrow">{visionSec.subheading ?? 'Vision & mission'}</span>}
                <h2>{visionSec.heading ?? 'Grounded in a point of view.'}</h2>
                <p>{visionSec.description}</p>
              </div>
              <div className="vision-note">
                <span>Company statement</span>
                <p>Vision and mission statement awaiting confirmation.</p>
                <ArrowRight size={18} />
              </div>
            </div>
          </section>
        )
      case 'sec_about_values': {
        const bgTheme = (section.data || section.section_data || {}).backgroundTheme
        const bgClass = bgTheme && bgTheme !== 'default' ? `section-bg-${bgTheme}` : ''
        const rawLines = String(valuesSec.content || '')
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
        const rules = rawLines.length > 0
          ? rawLines.map((line, i) => {
              const m = line.match(/^(\d{1,2})\s+(.+)$/)
              return { num: m ? m[1].padStart(2, '0') : String(i + 1).padStart(2, '0'), text: m ? m[2] : line }
            })
          : [
              { num: '01', text: 'Approved company values pending.' },
              { num: '02', text: 'Quality philosophy pending approval.' },
              { num: '03', text: 'Leadership principles pending approval.' },
            ]
        return (
          <section className={`section values-section ${bgClass}`.trim()} key="sec_about_values" style={bgColorStyle(valuesSec.bgColor)}>
            <div className="wrap">
              <div className="section-heading">
                {(valuesSec.subheading ?? 'What matters') && <span className="eyebrow">{valuesSec.subheading ?? 'What matters'}</span>}
                <h2>{valuesSec.heading ?? 'Core values'}</h2>
                <p>{valuesSec.description}</p>
              </div>
              {rules.map((r) => (
                <div className="values-rule" key={r.num}><span>{r.num}</span><span>{r.text}</span><span>—</span></div>
              ))}
            </div>
          </section>
        )
      }
      case 'sec_about_founders_link':
      case 'sec_about_next':
        return null
      default:
        return <SectionRenderer key={secId || `about_sec_${index}`} section={section} index={index} />
    }
  }

  const sectionsToRender = useMemo(() => {
    return mergePageSections(page?.sections, DEFAULT_ABOUT_SECTIONS, isSectionVisible)
  }, [page?.sections, isSectionVisible])

  const founderSectionIds = useMemo(
    () => new Set((foundersPage?.sections || []).map((s) => s.id).filter(Boolean)),
    [foundersPage?.sections]
  )

  return (
    <>
      <FoundersPage embedded hideSkills />
      {sectionsToRender
        .filter((s) => !['sec_about_hero', 'sec_about_vision', 'sec_about_next'].includes(s.id) && !founderSectionIds.has(s.id))
        .map((section, idx) => (
          <Fragment key={section.id || `about_sec_${idx}`}>
            {(section.id === 'sec_about_values' || section.section_type === 'values') && (
              <FoundersPage embedded onlySkills />
            )}
            {renderSectionItem(section, idx)}
          </Fragment>
        ))}
    </>
  )
}
