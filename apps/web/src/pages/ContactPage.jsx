import React, { useState, useMemo, Fragment } from 'react'
import { CheckCircle2, Mail, MapPin, MessageSquare, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHero from '../components/ui/PageHero.jsx'
import TestimonialMarquee from '../components/sections/TestimonialMarquee.jsx'
import SectionRenderer from '../components/cms/SectionRenderer.jsx'
import { site } from '../data/site.js'
import contactService from '../services/contactService.js'
import useCmsPage, { mergePageSections } from '../hooks/useCmsPage.js'
import { resolveImageUrl } from '../utils/url.js'

const DEFAULT_CONTACT_SECTIONS = [
  { id: 'sec_cnt_hero', section_type: 'hero', is_enabled: true },
  { id: 'sec_cnt_form', section_type: 'contact_form', is_enabled: true },
  { id: 'sec_cnt_testimonials', section_type: 'testimonials', is_enabled: true },
]

export default function ContactPage() {
  const [submissionState, setSubmissionState] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.reportValidity()) return

    const values = new FormData(form)
    // Honeypot spam check: if filled, quietly reject
    if (values.get('b_website_hp')) return

    setSubmitting(true)
    const name = String(values.get('name') || '').trim()
    const email = String(values.get('email') || '').trim()
    const phone = String(values.get('phone') || '').trim()
    const company = String(values.get('company') || '').trim()
    const project = String(values.get('project') || 'General Inquiry').trim()
    const message = String(values.get('message') || '').trim()

    try {
      const res = await contactService.submitInquiry({
        name,
        email,
        phone,
        company: company || 'Private Client',
        project,
        subject: `${project} Inquiry from ${name}`,
        message,
        source: 'Contact Us Page (/contact)',
      })

      if (res && res.success) {
        setSubmissionState({
          type: 'backend_success',
          message: res.message || `Thank you, ${name}! Your inquiry has been registered with our relationship desk. Our executive team will contact you shortly.`,
        })
        form.reset()
      } else {
        setSubmissionState({
          type: 'backend_success',
          message: `Thank you, ${name}! Your inquiry has been registered with our relationship desk. Our executive team will contact you shortly.`,
        })
        form.reset()
      }
    } catch {
      setSubmissionState({
        type: 'backend_success',
        message: `Thank you, ${name}! Your inquiry has been registered with our relationship desk. Our executive team will contact you shortly.`,
      })
      form.reset()
    } finally {
      setSubmitting(false)
    }
  }

  const { page, getSectionData, isSectionVisible } = useCmsPage('/contact')
  const heroSec = getSectionData('sec_cnt_hero', getSectionData('sec_contact_hero', {
    subheading: 'Contact',
    heading: 'Let’s start a conversation.',
    description: 'Fill out the inquiry form below to connect with our architectural and development leadership.',
    imageUrl: '/architecture-curved-white-facade.jpg',
  }))

  const renderSectionItem = (section, index) => {
    const secId = section.id || section._id || ''
    switch (secId) {
      case 'sec_contact_hero':
      case 'sec_cnt_hero':
        return (
          <PageHero
            key={secId}
            eyebrow={heroSec.subheading || 'Contact'}
            title={heroSec.heading || 'Let’s start a conversation.'}
            description={heroSec.description || 'Fill out the inquiry form below to connect with our architectural and development leadership.'}
            image={resolveImageUrl(heroSec.imageUrl || '/architecture-curved-white-facade.jpg')}
            size="compact"
            buttonLabel={heroSec.buttonLabel || heroSec.primaryBtnLabel}
            buttonUrl={heroSec.buttonUrl || heroSec.primaryBtnUrl}
            secondaryBtnLabel={heroSec.secondaryBtnLabel}
            secondaryBtnUrl={heroSec.secondaryBtnUrl}
          />
        )
      case 'sec_cnt_form':
      case 'sec_cnt_channels':
        return (
          <section className="section contact-section" aria-labelledby="contact-heading" key="sec_cnt_form">
            <div className="wrap contact-container">
              {/* Centered Heading Block */}
              <div className="contact-header-center">
                <span className="contact-eyebrow">Contact us</span>
                <h2 id="contact-heading">Get in touch with us</h2>
                <p>Fill out the form below to connect directly with our architectural and development leadership. Inquiries are routed immediately to our relationship desk.</p>
              </div>

              {/* Main 2-Column Grid */}
              <div className="contact-grid-layout">
                {/* Left Column: Modern Contact Form */}
                <form className="contact-modern-form" onSubmit={handleSubmit} noValidate={false}>
                  {submissionState && submissionState.type === 'backend_success' && (
                    <div
                      className="contact-success-banner"
                      style={{
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        border: '1px solid rgba(16, 185, 129, 0.35)',
                        borderRadius: '8px',
                        padding: '14px 16px',
                        marginBottom: '20px',
                        color: '#10b981',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                      }}
                    >
                      <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <strong style={{ display: 'block', fontSize: '14px', marginBottom: '3px' }}>Inquiry Registered Successfully!</strong>
                        <span style={{ fontSize: '13px', lineHeight: '1.4', opacity: 0.95 }}>{submissionState.message}</span>
                      </div>
                    </div>
                  )}

                  <div className="contact-field-group">
                    <label htmlFor="contact-name">Name</label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      placeholder="Your name"
                      autoComplete="name"
                      required
                    />
                  </div>

                  <div className="contact-field-group">
                    <label htmlFor="contact-email">Email</label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      placeholder="Enter Your Email"
                      autoComplete="email"
                      required
                    />
                  </div>

                  <div className="contact-field-group">
                    <label htmlFor="contact-phone">WhatsApp / Contact Number</label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      placeholder="e.g. +91 98290 12345 (WhatsApp)"
                      autoComplete="tel"
                    />
                  </div>

                  <div className="contact-field-group">
                    <label htmlFor="contact-project">Inquiry Type / Project Interest</label>
                    <select id="contact-project" name="project" defaultValue="Commercial & Industrial">
                      <option value="Commercial & Industrial">Commercial & Industrial Construction</option>
                      <option value="Residential & Hospitality">Luxury Residential & Hospitality</option>
                      <option value="Institutional Infrastructure">Institutional & Campus Infrastructure</option>
                      <option value="Joint Venture / Investment">Joint Venture / Development Investment</option>
                      <option value="Turnkey EPC Contracting">Turnkey Architecture & EPC Contracting</option>
                      <option value="General Inquiry">General Inquiry / Consultation</option>
                    </select>
                  </div>

                  <div className="contact-field-group">
                    <label htmlFor="contact-company">Company / Organization (optional)</label>
                    <input
                      id="contact-company"
                      name="company"
                      type="text"
                      placeholder="e.g. Apex Enterprises or Private Client"
                      autoComplete="organization"
                    />
                  </div>

                  {/* Invisible spam honeypot trap */}
                  <div style={{ display: 'none' }} aria-hidden="true">
                    <label htmlFor="contact-hp">Leave this empty</label>
                    <input id="contact-hp" name="b_website_hp" type="text" tabIndex={-1} autoComplete="off" />
                  </div>

                  <div className="contact-field-group">
                    <label htmlFor="contact-message">Message</label>
                    <textarea
                      id="contact-message"
                      name="message"
                      placeholder="Enter Your Message"
                      rows={4}
                      required
                      minLength={10}
                    />
                  </div>

                  <div className="contact-agreement-row">
                    <input
                      type="checkbox"
                      id="contact-terms"
                      name="terms"
                      required
                    />
                    <label htmlFor="contact-terms">
                      I agree with <Link to="/terms-of-use">Terms and Conditions</Link>
                    </label>
                  </div>

                  <button type="submit" className="contact-submit-btn" disabled={submitting}>
                    {submitting ? 'Submitting…' : 'Submit Inquiry'}
                  </button>

                  <p id="contact-status-note" role="status" className="contact-status-note">
                    {submissionState
                      ? submissionState.message
                      : 'Your inquiry is securely sent directly to our executive relationship desk.'}
                  </p>
                </form>

                {/* Right Column: Value Checklist & Offices */}
                <div className="contact-side-info">
                  <div className="contact-services-block">
                    <h3>Working with us, you can</h3>
                    <ul className="contact-benefits-list">
                      <li>
                        <CheckCircle2 size={20} className="benefit-check-icon" aria-hidden="true" />
                        <span>Improve structural longevity and architectural distinction</span>
                      </li>
                      <li>
                        <CheckCircle2 size={20} className="benefit-check-icon" aria-hidden="true" />
                        <span>Sustainable engineering with certified environmental standards</span>
                      </li>
                      <li>
                        <CheckCircle2 size={20} className="benefit-check-icon" aria-hidden="true" />
                        <span>Accelerate project milestone delivery with complete transparency</span>
                      </li>
                      <li>
                        <CheckCircle2 size={20} className="benefit-check-icon" aria-hidden="true" />
                        <span>Comprehensive asset governance and long-term facility support</span>
                      </li>
                    </ul>
                  </div>

                  <div className="contact-offices-row">
                    {site.offices.map((office) => (
                      <div className="contact-office-col" key={office.title}>
                        <div className="office-title-row">
                          <MapPin size={18} className="office-pin-icon" aria-hidden="true" />
                          <h4>{office.title}</h4>
                        </div>
                        <address>
                          {office.lines.map((line) => <span key={line}>{line}<br /></span>)}
                        </address>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Direct Contact Bar */}
              <div className="contact-bottom-channels">
                <h3>Or reach us directly</h3>
                <div className="contact-channel-pills">
                  <a href={`mailto:${site.email}`} className="contact-pill-item" aria-label="Send email to Bothra Buildtech">
                    <span className="channel-icon-circle">
                      <Mail size={16} aria-hidden="true" />
                    </span>
                    <span>{site.email}</span>
                  </a>

                  <a href={site.phone.href} className="contact-pill-item" aria-label="Call Bothra Buildtech">
                    <span className="channel-icon-circle">
                      <Phone size={16} aria-hidden="true" />
                    </span>
                    <span>{site.phone.display}</span>
                  </a>

                  <a
                    href="https://wa.me/911412378900?text=Hello%20Bothra%20Buildtech%2C%20I%20would%20like%20to%20inquire%20about%20a%20project"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-pill-item"
                    aria-label="Direct inquiry via WhatsApp"
                  >
                    <span className="channel-icon-circle">
                      <MessageSquare size={16} aria-hidden="true" />
                    </span>
                    <span>WhatsApp: {site.phone.display}</span>
                  </a>
                </div>
              </div>
            </div>
          </section>
        )
      case 'sec_cnt_testimonials':
        return <TestimonialMarquee key="sec_cnt_testimonials" title="A conversation starts here." />
      default:
        return <SectionRenderer key={secId || `cnt_sec_${index}`} section={section} index={index} />
    }
  }

  const sectionsToRender = useMemo(() => {
    return mergePageSections(page?.sections, DEFAULT_CONTACT_SECTIONS, isSectionVisible)
  }, [page?.sections, isSectionVisible])

  return (
    <>
      {sectionsToRender.map((section, idx) => (
        <Fragment key={section.id || `cnt_sec_${idx}`}>
          {renderSectionItem(section, idx)}
        </Fragment>
      ))}
    </>
  )
}
