import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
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

  return (
    <footer className="modern-footer" aria-label="Site footer">
      <div className="modern-footer-wrap">
        <div
          className="modern-footer-bento"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '32px',
          }}
        >
          <div
            className="modern-nav-column"
            style={{
              border: '1px solid rgba(15, 23, 42, 0.12)',
              borderRadius: '12px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '220px',
              textAlign: 'left',
            }}
          >
            <h4 style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '20px' }}>Navigation</h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px', margin: 0, padding: 0, listStyle: 'none' }}>
              <li><NavLink to="/about-us" className={({ isActive }) => (isActive ? 'is-accent' : undefined)}>About Us</NavLink></li>
              <li><NavLink to="/founders" className={({ isActive }) => (isActive ? 'is-accent' : undefined)}>Founders</NavLink></li>
              <li><NavLink to="/projects" className={({ isActive }) => (isActive ? 'is-accent' : undefined)}>Projects</NavLink></li>
              <li><NavLink to="/our-infrastructure" className={({ isActive }) => (isActive ? 'is-accent' : undefined)}>Our Infrastructure</NavLink></li>
              <li><NavLink to="/contact" className={({ isActive }) => (isActive ? 'is-accent' : undefined)}>Contact</NavLink></li>
            </ul>
          </div>

          <div
            className="modern-nav-column"
            style={{
              border: '1px solid rgba(15, 23, 42, 0.12)',
              borderRadius: '12px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '220px',
              textAlign: 'left',
            }}
          >
            <h4 style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '20px' }}>Ventures</h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px', margin: 0, padding: 0, listStyle: 'none' }}>
              <li><Link to="/projects" className="is-accent">Bothra Buildtech</Link></li>
              <li><Link to="/businesses">Bothra International</Link></li>
              <li><Link to="/businesses">Bothra Tea Co.</Link></li>
              <li><Link to="/businesses">Bodhi School</Link></li>
            </ul>
          </div>

          <div
            className="modern-nav-column"
            style={{
              border: '1px solid rgba(15, 23, 42, 0.12)',
              borderRadius: '12px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '220px',
              textAlign: 'left',
            }}
          >
            <h4 style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '20px' }}>Bothra</h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px', margin: 0, padding: 0, listStyle: 'none' }}>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/terms-of-use">Terms of Use</Link></li>
              <li><a href="#top">Back to top ↑</a></li>
            </ul>
          </div>

          {socialLinks.length > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
                minHeight: '220px',
              }}
              aria-label="Social links"
            >
              {socialLinks.map(([key, url]) => (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={socialLabels[key]}
                  style={{
                    border: '1px solid rgba(15, 23, 42, 0.12)',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '96px',
                  }}
                >
                  {socialIcons[key]}
                </a>
              ))}
            </div>
          )}
        </div>

        <div
          className="modern-footer-brand-wrap"
          aria-hidden="true"
          style={{
            width: '100%',
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
            margin: '8px 0 16px',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.85) 20%, transparent 95%)',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.85) 20%, transparent 95%)',
          }}
        >
          <span
            className="modern-giant-wordmark"
            style={{
              fontSize: 'clamp(2.5rem, 8.2vw, 7.5rem)',
              lineHeight: 0.9,
              letterSpacing: '-0.03em',
              fontWeight: 900,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              opacity: 0.22,
            }}
          >
            BOTHRA BUILDTECH
          </span>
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
