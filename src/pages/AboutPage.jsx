import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHero from '../components/ui/PageHero.jsx'
import Button from '../components/ui/Button.jsx'
import ParallaxRevealImage from '../components/ui/ParallaxRevealImage.jsx'
import useCmsPage from '../hooks/useCmsPage.js'
import { resolveImageUrl } from '../utils/url.js'

const defaultAboutImage = '/architecture-minimal-blue-building.jpg'

export default function AboutPage() {
  const { getSectionData, isSectionVisible } = useCmsPage('/about-us')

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

  return (
    <>
      {isSectionVisible('sec_about_hero') && (
        <PageHero
          eyebrow={heroSec.subheading || 'About Bothra Buildtech'}
          title={heroSec.heading || <>A place to begin.<br />A purpose to build.</>}
          description={heroSec.description || 'An introduction to the brand, its story and the principles behind its work.'}
          image={heroImg}
        />
      )}
      {isSectionVisible('sec_about_story') && (
        <section className="section">
          <div className="wrap about-story">
            <div className="about-side" data-reveal>
              <span className="eyebrow">{storySec.subheading || 'Our story'}</span>
              <span className="vertical-note">Foundations</span>
            </div>
            <div data-reveal>
              <h2>{storySec.heading || 'Building with clarity, from the ground up.'}</h2>
              <p>{storySec.description || storySec.content}</p>
              <p>For now, this page provides a framework for the company’s story rather than presenting unconfirmed milestones as fact.</p>
              <Button to={storySec.buttonUrl || '/contact'} variant="outline">
                {storySec.buttonLabel || 'Connect with us'}
              </Button>
            </div>
            <ParallaxRevealImage
              src={storyImg}
              alt="Light-filled contemporary architecture"
              className="about-story-image image-frame"
              parallaxStrength={55}
              data-reveal
            />
          </div>
        </section>
      )}
      {isSectionVisible('sec_about_vision') && (
        <section className="vision-section">
          <div className="wrap vision-grid">
            <div data-reveal>
              <span className="eyebrow">{visionSec.subheading || 'Vision & mission'}</span>
              <h2>{visionSec.heading || 'Grounded in a point of view.'}</h2>
              <p>{visionSec.description}</p>
            </div>
            <div className="vision-note">
              <span>Company statement</span>
              <p>Vision and mission statement awaiting confirmation.</p>
              <ArrowRight size={18} />
            </div>
          </div>
        </section>
      )}
      {isSectionVisible('sec_about_values') && (
        <section className="section values-section">
          <div className="wrap">
            <div className="section-heading">
              <span className="eyebrow">{valuesSec.subheading || 'What matters'}</span>
              <h2>{valuesSec.heading || 'Core values'}</h2>
              <p>{valuesSec.description}</p>
            </div>
            <div className="values-rule"><span>01</span><span>Approved company values pending.</span><span>—</span></div>
            <div className="values-rule"><span>02</span><span>Quality philosophy pending approval.</span><span>—</span></div>
            <div className="values-rule"><span>03</span><span>Leadership principles pending approval.</span><span>—</span></div>
          </div>
        </section>
      )}
      {isSectionVisible('sec_about_founders_link') && (
        <section className="about-next">
          <div className="wrap">
            <span className="eyebrow">{nextSec.subheading || 'Next'}</span>
            <h2>{nextSec.heading || <>Meet the people<br />behind the work.</>}</h2>
            <Link to={nextSec.buttonUrl || '/about-us/founders'} className="text-link">
              {nextSec.buttonLabel || 'Founders information'} <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}
    </>
  )
}
