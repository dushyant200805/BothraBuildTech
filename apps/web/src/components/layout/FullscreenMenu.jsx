import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { gsap } from 'gsap'
import { useTheme } from '../../context/useTheme.js'
import { useSiteBranding } from '../../hooks/useSiteBranding.js'
import { resolveImageUrl } from '../../utils/url.js'
import navigationService from '../../services/navigationService.js'

const DEFAULT_LINKS = [
  ['01', 'Home', '/'],
  ['02', 'About us', '/about-us'],
  ['03', 'Founders', '/founders'],
  ['04', 'Projects', '/projects'],
  ['05', 'Other businesses', '/businesses'],
  ['06', 'Articles & Insights', '/blogs'],
  ['07', 'Contact', '/contact'],
]

export default function FullscreenMenu({ open, onClose }) {
  const panelRef = useRef(null)
  const closeRef = useRef(null)
  const previousFocus = useRef(null)
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()
  const [navItems, setNavItems] = useState(DEFAULT_LINKS)
  const branding = useSiteBranding()
  const activeLogoUrl = theme === 'dark' && branding.logoDarkImageUrl ? branding.logoDarkImageUrl : branding.logoImageUrl
  const brandLabel = `${branding.primaryText || 'Bothra'} ${branding.secondaryText || 'Buildtech'}`

  useEffect(() => {
    let mounted = true
    navigationService.getMenu('sidebar').then((menu) => {
      if (mounted && menu && menu.items && menu.items.length > 0) {
        const formatted = menu.items.map((item, index) => {
          const num = String(index + 1).padStart(2, '0')
          return [num, item.label, item.url]
        })
        setNavItems(formatted)
      }
    }).catch(() => {})

    return () => { mounted = false }
  }, [])

  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return undefined
    if (open) {
      previousFocus.current = document.activeElement
      document.body.style.overflow = 'hidden'
      closeRef.current?.focus()
      const context = gsap.context(() => {
        gsap.fromTo(
          '.menu-item',
          { y: 35, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.07, delay: 0.16, ease: 'power3.out' }
        )
      }, panel)
      return () => context.revert()
    }
    document.body.style.overflow = ''
    if (previousFocus.current instanceof HTMLElement) previousFocus.current.focus()
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    function handleKey(event) {
      if (!open) return
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab') {
        const focusable = panelRef.current?.querySelectorAll('a[href], button:not([disabled])')
        const first = focusable?.[0]
        const last = focusable?.[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  return (
    <div className={`menu-overlay ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="menu-panel" ref={panelRef} inert={!open} data-lenis-prevent>
        <div className="menu-panel-top">
          <Link className="wordmark wordmark--light" to="/" onClick={onClose} aria-label={`${brandLabel} home`}>
            {branding.mode === 'image' && activeLogoUrl ? (
              <img
                src={resolveImageUrl(activeLogoUrl)}
                alt={branding.altText || brandLabel}
                className="header-custom-logo"
                style={{ maxHeight: `${branding.logoHeight || 38}px` }}
                onError={(e) => {
                  e.target.style.display = 'none'
                  const fallback = e.target.nextElementSibling
                  if (fallback) fallback.style.display = 'inline-flex'
                }}
              />
            ) : (
              <>
                <span className="wordmark-mark">{branding.mark || 'B'}</span>
                <span>{branding.primaryText || 'BOTHRA'} <b>{branding.secondaryText || 'BUILDTECH'}</b></span>
              </>
            )}
          </Link>
          <button ref={closeRef} className="icon-button menu-close" onClick={onClose} aria-label="Close navigation">
            <X size={22} />
          </button>
        </div>
        <div className="menu-panel-content">
          <nav className="menu-list" aria-label="Full-screen navigation">
            {navItems.map(([number, label, to]) => (
              <Link
                className="menu-item"
                key={number}
                to={to}
                onClick={onClose}
                aria-current={location.pathname === to ? 'page' : undefined}
              >
                <span>{number}</span>
                <b>{label}</b>
                <ArrowUpRight size={22} />
              </Link>
            ))}
          </nav>
          <aside className="menu-aside">
            <span className="eyebrow">Bothra Buildtech</span>
            <p>Building spaces.<br />Shaping tomorrow.</p>
            <div className="menu-aside-bottom">
              <button className="text-link theme-inline" type="button" onClick={toggleTheme}>
                {theme === 'light' ? 'Dark presentation' : 'Light presentation'} <ArrowUpRight size={15} />
              </button>
              <Link className="text-link" to="/contact" onClick={onClose}>
                Start a conversation <ArrowUpRight size={15} />
              </Link>
              <a className="text-link" href="tel:+911412378900">
                Direct: +91 141 237 8900 <ArrowUpRight size={15} />
              </a>
              <a className="text-link" href="https://wa.me/911412378900?text=Hello%20Bothra%20Buildtech%2C%20I%20would%20like%20to%20inquire%20about%20your%20projects" target="_blank" rel="noopener noreferrer">
                WhatsApp Relationship Desk <ArrowUpRight size={15} />
              </a>
              <small>Delivering engineering excellence across Eastern India.</small>
            </div>
          </aside>
        </div>
        <div className="menu-panel-foot">
          <span>Bothra Group Enterprise</span>
          <span>Bothra Buildtech</span>
        </div>
      </div>
    </div>
  )
}
