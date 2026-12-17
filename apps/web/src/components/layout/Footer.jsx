import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Mail, Phone } from 'lucide-react'
import { site } from '../../data/site.js'
import { useSiteBranding } from '../../hooks/useSiteBranding.js'
import apiClient from '../../services/apiClient.js'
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
  email: 'supportbothrabuildtech@gmail.com',
  phone: '1234567890',
  wordmark: 'BOTHRA',
  copyright: 'Bothra Group. All rights reserved.',
  logoSize: 48,
  socialLinks: [
    ['facebook', 'https://facebook.com'],
    ['instagram', 'https://instagram.com'],
    ['linkedin', 'https://linkedin.com'],
    ['youtube', 'https://youtube.com'],
  ],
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

    apiClient.get('/public/navigation-menus').then((res) => {
      const menus = res?.data?.data || res?.data || []
      if (!mounted || !Array.isArray(menus) || menus.length === 0) return
      const findMenu = (id, loc) => menus.find((m) => m.id === id || m.location === loc)
      const mapItems = (m) => (Array.isArray(m?.items) ? m.items.map((it) => ({ label: it.label, to: it.url || it.to || '/' })) : null)
      const navItems = mapItems(findMenu('nav_footer', 'footer'))
      const ventureItems = mapItems(findMenu('nav_footer_ventures', 'footer_ventures'))
      const bothraItems = mapItems(findMenu('nav_footer_bothra', 'footer_bothra'))
      const socialMenu = findMenu('nav_footer_social', 'footer_social')
      const socialItems = Array.isArray(socialMenu?.items)
        ? socialMenu.items.map((it) => [String(it.label || '').toLowerCase().trim(), it.url || it.to || '#'])
        : null
      setFooterConfig((prev) => ({
        ...prev,
        ...(navItems ? { navigationLinks: navItems } : {}),
        ...(ventureItems ? { ventureLinks: ventureItems } : {}),
        ...(bothraItems ? { companyLinks: bothraItems } : {}),
        ...(socialItems ? { socialLinks: socialItems } : {}),
      }))
    }).catch(() => {})
    return () => { mounted = false }
  }, [])

  return (
    <footer className="modern-footer" aria-label="Site footer">
      <div className="modern-footer-wrap">
        <div
          className="modern-footer-top"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'flex-start',
            gap: 'clamp(40px, 6vw, 88px)',
            marginBottom: '40px',
          }}
        >
          <div className="modern-footer-left" style={{ flex: '1 1 280px', maxWidth: '340px' }}>
            <div className="modern-footer-brand-wrap" aria-hidden="true" style={{ width: 'auto', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
              {branding.mode === 'image' && branding.logoImageUrl ? (
                <img
                  src={branding.logoImageUrl}
                  alt={branding.altText || 'Bothra Buildtech Logo'}
                  style={{ height: `${branding.footerLogoHeight || footerConfig.logoSize || 48}px`, width: 'auto', objectFit: 'contain' }}
                />
              ) : (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                  <span
                    style={{
                      width: `${Math.round((footerConfig.logoSize || 48) * 0.8)}px`,
                      height: `${Math.round((footerConfig.logoSize || 48) * 0.8)}px`,
                      borderRadius: '10px',
                      background: 'var(--primary-color, #0f172a)',
                      color: '#fff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: `${Math.max(14, Math.round((footerConfig.logoSize || 48) * 0.35))}px`,
                    }}
                  >
                    {branding.mark || 'B'}
                  </span>
                  <div style={{ lineHeight: 1.05 }}>
                    <span style={{ display: 'block', fontWeight: 800, fontSize: `${Math.max(14, Math.round((footerConfig.logoSize || 48) * 0.35))}px`, letterSpacing: '0.04em' }}>
                      {branding.primaryText || 'BOTHRA'}
                    </span>
                    <span style={{ display: 'block', fontWeight: 700, fontSize: `${Math.max(10, Math.round((footerConfig.logoSize || 48) * 0.22))}px`, letterSpacing: '0.14em', opacity: 0.7 }}>
                      {branding.secondaryText || 'BUILDTECH'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <p style={{ margin: '0 0 14px 0', fontSize: '0.92rem', lineHeight: 1.6, opacity: 0.78 }}>
              {footerConfig.description}
            </p>

            {(footerConfig.email || footerConfig.phone) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
                {footerConfig.email && (
                  <a
                    href={`mailto:${footerConfig.email}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', opacity: 0.85 }}
                  >
                    <Mail size={15} aria-hidden="true" />
                    <span>{footerConfig.email}</span>
                  </a>
                )}
                {footerConfig.phone && (
                  <a
                    href={`tel:${footerConfig.phone.replace(/\s+/g, '')}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', opacity: 0.85 }}
                  >
                    <Phone size={15} aria-hidden="true" />
                    <span>{footerConfig.phone}</span>
                  </a>
                )}
              </div>
            )}

          </div>

          <div
            className="modern-footer-nav"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'flex-start',
              gap: 'clamp(48px, 6vw, 88px)',
            }}
          >
            <div className="modern-nav-column" style={{ textAlign: 'left' }}>
              <h4 style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px', opacity: 0.65 }}>Navigation</h4>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: 0, padding: 0, listStyle: 'none' }}>
                {footerConfig.navigationLinks.map((item) => (
                  <li key={item.label}>
                    <NavLink to={item.to} className={({ isActive }) => (isActive ? 'is-accent' : undefined)}>{item.label}</NavLink>
                  </li>
                ))}
              </ul>
            </div>

            <div className="modern-nav-column" style={{ textAlign: 'left' }}>
              <h4 style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px', opacity: 0.65 }}>Ventures</h4>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: 0, padding: 0, listStyle: 'none' }}>
                {footerConfig.ventureLinks.map((item, idx) => (
                  <li key={item.label}>
                    <Link to={item.to} className={idx === 0 ? 'is-accent' : undefined}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="modern-nav-column" style={{ textAlign: 'left' }}>
              <h4 style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px', opacity: 0.65 }}>Bothra</h4>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: 0, padding: 0, listStyle: 'none' }}>
                {footerConfig.companyLinks.map((item) => (
                  <li key={item.label}>
                    <Link to={item.to}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {(footerConfig.socialLinks || socialLinks).length > 0 && (
              <div className="modern-nav-column" style={{ textAlign: 'left' }}>
                <h4 style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '16px', opacity: 0.65 }}>Follow Us</h4>
                <div className="modern-social-row" aria-label="Social links" style={{ marginTop: 0 }}>
                  {(footerConfig.socialLinks || socialLinks).map(([key, url], idx) => (
                    <a key={`${key}-${idx}`} href={url} target="_blank" rel="noreferrer" aria-label={socialLabels[key] || key} className="modern-social-circle">
                      {socialIcons[key] || <span style={{ fontSize: '11px', textTransform: 'uppercase' }}>{String(key).slice(0, 2)}</span>}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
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
