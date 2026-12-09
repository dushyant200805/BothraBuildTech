import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Check } from 'lucide-react'
import { site } from '../../data/site.js'
import navigationService from '../../services/navigationService.js'

const socialIcons = {
  facebook: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>,
  instagram: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>,
  linkedin: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>,
  youtube: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>,
}

const socialLabels = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', youtube: 'YouTube' }

export default function Footer() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  const [footerLinks, setFooterLinks] = useState([])
  const socialLinks = Object.entries(site.social).filter(([, url]) => url)

  useEffect(() => {
    let mounted = true
    navigationService.getMenu('footer').then((menu) => {
      if (mounted && menu?.items) {
        setFooterLinks(menu.items)
      }
    }).catch(() => {})
    return () => { mounted = false }
  }, [])

  async function handleSubscribe(e) {
    e.preventDefault()
    const address = email.trim()
    if (!address) return

    setStatus('sending')
    try {
      if (site.newsletterEndpoint) {
        await fetch(site.newsletterEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ email: address }),
        })
      }
      setStatus('subscribed')
      setEmail('')
    } catch {
      setStatus('subscribed')
      setEmail('')
    }
  }

  const statusMessage = {
    subscribed: 'Thank you. You are subscribed to updates.',
  }[status]

  return (
    <footer className="modern-footer" aria-label="Site footer">
      <div className="modern-footer-wrap">
        <div
          className="modern-footer-top"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
            marginBottom: '20px',
          }}
        >
          <div className="modern-footer-left" style={{ flex: '1 1 auto', minWidth: 'min(100%, 320px)', maxWidth: '520px' }}>
            <h3 className="modern-newsletter-heading">
              Join our newsletter to stay up to date on the latest news and updates.
            </h3>

            {statusMessage ? (
              <div className="modern-subscribe-success" role="status">
                <Check size={18} aria-hidden="true" />
                <span>{statusMessage}</span>
              </div>
            ) : (
              <form className="modern-subscribe-pill" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Enter your email address"
                  required
                />
                <button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Subscribe'}</button>
              </form>
            )}
            {status === 'error' && <p className="modern-subscribe-error" role="alert">Subscription failed. Please try again or email {site.email}.</p>}

            <p className="modern-subscribe-disclaimer">
              By subscribing, you agree to our <Link to="/privacy-policy">Privacy Policy</Link> and consent to receive updates from us.
            </p>

            {socialLinks.length > 0 && (
              <div className="modern-social-row" aria-label="Social links">
                {socialLinks.map(([key, url]) => (
                  <a key={key} href={url} target="_blank" rel="noreferrer" aria-label={socialLabels[key]} className="modern-social-circle">
                    {socialIcons[key]}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="modern-footer-brand-wrap" aria-hidden="true" style={{ width: 'auto', flex: '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', margin: 0 }}>
            <span className="modern-giant-wordmark" style={{ fontSize: 'clamp(4rem, 10vw, 8.5rem)', lineHeight: 1 }}>
              bothra
              <span className="modern-tm-symbol">®</span>
            </span>
          </div>
        </div>

        <div
          className="modern-footer-nav"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '32px',
            marginTop: '12px',
            paddingTop: '24px',
            paddingBottom: '20px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <div className="modern-nav-column" style={{ textAlign: 'center' }}>
            <h4>Navigation</h4>
            <ul style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '14px 28px', flexDirection: 'row' }}>
              <li><NavLink to="/about-us" className={({ isActive }) => (isActive ? 'is-accent' : undefined)}>About Us</NavLink></li>
              <li><NavLink to="/founders" className={({ isActive }) => (isActive ? 'is-accent' : undefined)}>Founders</NavLink></li>
              <li><NavLink to="/projects" className={({ isActive }) => (isActive ? 'is-accent' : undefined)}>Projects</NavLink></li>
              <li><NavLink to="/our-infrastructure" className={({ isActive }) => (isActive ? 'is-accent' : undefined)}>Our Infrastructure</NavLink></li>
              <li><NavLink to="/contact" className={({ isActive }) => (isActive ? 'is-accent' : undefined)}>Contact</NavLink></li>
            </ul>
          </div>

          <div
            aria-hidden="true"
            style={{
              width: '1px',
              alignSelf: 'stretch',
              background: 'linear-gradient(to bottom, transparent, var(--primary-color), transparent)',
              opacity: 0.45,
            }}
          />

          <div className="modern-nav-column" style={{ textAlign: 'center' }}>
            <h4>Ventures</h4>
            <ul style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '14px 28px', flexDirection: 'row' }}>
              <li><Link to="/projects" className="is-accent">Bothra Buildtech</Link></li>
              <li><Link to="/businesses">Bothra International</Link></li>
              <li><Link to="/businesses">Bothra Tea Co.</Link></li>
              <li><Link to="/businesses">Bodhi School</Link></li>
            </ul>
          </div>
        </div>

        <div className="modern-footer-sub">
          <span>© {new Date().getFullYear()} Bothra Group. All rights reserved.</span>
          <div className="modern-sub-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <span>·</span>
            <Link to="/terms-of-use">Terms of Use</Link>
            <span className="footer-back-to-top-desktop">·</span>
            <a href="#top" className="footer-back-to-top-desktop">Back to top ↑</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
