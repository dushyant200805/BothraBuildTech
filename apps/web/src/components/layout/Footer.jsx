import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { site } from '../../data/site.js'
import { useSiteBranding } from '../../hooks/useSiteBranding.js'
import navigationService from '../../services/navigationService.js'

const socialIcons = {
  facebook: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>,
  instagram: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>,
  linkedin: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>,
  youtube: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>,
}

const socialLabels = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', youtube: 'YouTube' }

const DEFAULT_FOOTER_CONFIG = {
  description: 'Bothra Buildtech delivers infrastructure, residential, and commercial developments built for lasting quality.',
  wordmark: 'BOTHRA',
  copyright: 'Bothra Group. All rights reserved.',
  navigationLinks: [
    { label: 'About Us', to: '/about-us' },
    { label: 'Founders', to: '/founders' },
    { label: 'Projects', to: '/projects' },
    { label: 'Our Infrastructure', to: '/our-infrastructure' },
    { label: 'Contact', to: '/contact' },
  ],
  ventureLinks: [
    { label: 'Bothra Buildtech', to: '/projects' },
    { label: 'Bothra International', to: '/businesses' },
    { label: 'Bothra Tea Co.', to: '/businesses' },
    { label: 'Bodhi School', to: '/businesses' },
  ],
  companyLinks: [
    { label: 'Home', to: '/' },
    { label: 'Privacy Policy', to: '/privacy-policy' },
    { label: 'Terms of Use', to: '/terms-of-use' },
  ],
}

export default function Footer() {
  const [footerLinks, setFooterLinks] = useState([])
  const [footerConfig, setFooterConfig] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_FOOTER_CONFIG
    try {
      const stored = localStorage.getItem('bothra_footer_config')
      if (stored) return { ...DEFAULT_FOOTER_CONFIG, ...JSON.parse(stored) }
    } catch {}
    return DEFAULT_FOOTER_CONFIG
  })
  const branding = useSiteBranding()
  const socialLinks = Object.entries(site.social).filter(([, url]) => url)

  useEffect(() => {
    const syncFooter = () => {
      try {
        const stored = localStorage.getItem('bothra_footer_config')
        if (stored) setFooterConfig({ ...DEFAULT_FOOTER_CONFIG, ...JSON.parse(stored) })
      } catch {}
    }
    window.addEventListener('bothra_footer_update', syncFooter)
    window.addEventListener('storage', syncFooter)
    return () => {
      window.removeEventListener('bothra_footer_update', syncFooter)
      window.removeEventListener('storage', syncFooter)
    }
  }, [])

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
              {footerConfig.navigationLinks.map((item) => (
                <li key={item.label}>
                  <NavLink to={item.to} className={({ isActive }) => (isActive ? 'is-accent' : undefined)}>{item.label}</NavLink>
                </li>
              ))}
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
              {footerConfig.ventureLinks.map((item, idx) => (
                <li key={item.label}>
                  <Link to={item.to} className={idx === 0 ? 'is-accent' : undefined}>{item.label}</Link>
                </li>
              ))}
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
              {footerConfig.companyLinks.map((item) => (
                <li key={item.label}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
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
            <div>
              {branding.mode === 'image' && branding.logoImageUrl ? (
                <img
                  src={branding.logoImageUrl}
                  alt={branding.altText || 'Bothra Buildtech Logo'}
                  style={{ height: `${Math.min(Math.max(branding.logoHeight || 52, 52), 72)}px`, width: 'auto', objectFit: 'contain', marginBottom: '16px' }}
                />
              ) : (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <span
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: 'var(--primary-color, #0f172a)',
                      color: '#fff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '1.1rem',
                    }}
                  >
                    {branding.mark || 'B'}
                  </span>
                  <div style={{ lineHeight: 1.05 }}>
                    <span style={{ display: 'block', fontWeight: 800, fontSize: '1.1rem', letterSpacing: '0.04em' }}>
                      {branding.primaryText || 'BOTHRA'}
                    </span>
                    <span style={{ display: 'block', fontWeight: 700, fontSize: '0.7rem', letterSpacing: '0.14em', opacity: 0.7 }}>
                      {branding.secondaryText || 'BUILDTECH'}
                    </span>
                  </div>
                </div>
              )}

              <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.55, opacity: 0.75 }}>
                {footerConfig.description}
              </p>
            </div>

            {socialLinks.length > 0 && (
              <div className="modern-social-row" aria-label="Social links" style={{ marginTop: '16px' }}>
                {socialLinks.map(([key, url]) => (
                  <a key={key} href={url} target="_blank" rel="noreferrer" aria-label={socialLabels[key]} className="modern-social-circle">
                    {socialIcons[key]}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div
          className="modern-footer-brand-wrap"
          aria-hidden="true"
          style={{
            width: '100%',
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            margin: '8px 0 16px',
          }}
        >
          <span
            className="modern-giant-wordmark"
            style={{
              fontSize: 'clamp(5rem, 21vw, 19rem)',
              lineHeight: 0.85,
              letterSpacing: '-0.04em',
              fontWeight: 900,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            {footerConfig.wordmark}
          </span>
        </div>

        <div className="modern-footer-sub">
          <span>© {new Date().getFullYear()} {footerConfig.copyright}</span>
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
