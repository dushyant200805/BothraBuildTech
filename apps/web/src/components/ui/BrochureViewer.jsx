import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { resolveImageUrl } from '../../utils/url.js'

/**
 * Full-screen brochure viewer. Shows one page image at a time and lets the
 * visitor move through pages with the on-screen arrows or the keyboard.
 */
export default function BrochureViewer({ pages = [], open = false, onClose, title = 'Brochure' }) {
  const [index, setIndex] = useState(0)
  const count = pages.length

  // Reset to the first page each time the viewer is opened
  useEffect(() => {
    if (open) setIndex(0)
  }, [open])

  const goPrev = useCallback(() => {
    setIndex((i) => (count ? (i - 1 + count) % count : 0))
  }, [count])

  const goNext = useCallback(() => {
    setIndex((i) => (count ? (i + 1) % count : 0))
  }, [count])

  // Keyboard navigation + lock background scroll while open
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
      else if (e.key === 'ArrowLeft') goPrev()
      else if (e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, goPrev, goNext, onClose])

  if (!open || count === 0) return null

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} viewer`}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 4000,
        background: 'rgba(8, 12, 24, 0.985)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      {/* Top bar: title, page counter, close */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 22px',
          color: '#fff',
        }}
      >
        <span style={{ fontSize: '13px', letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.85 }}>{title}</span>
        <span style={{ fontSize: '14px', fontWeight: 600 }}>{index + 1} / {count}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close brochure"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.25)',
            background: 'rgba(255,255,255,0.08)',
            color: '#fff',
            cursor: 'pointer',
          }}
        >
          <X size={20} />
        </button>
      </div>

      {/* Previous */}
      {count > 1 && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); goPrev() }}
          aria-label="Previous page"
          style={navBtnStyle('left')}
        >
          <ChevronLeft size={26} />
        </button>
      )}

      {/* Page image */}
      <img
        key={index}
        onClick={(e) => e.stopPropagation()}
        src={resolveImageUrl(pages[index])}
        alt={`${title} page ${index + 1}`}
        style={{
          maxWidth: 'min(1100px, 92vw)',
          maxHeight: '84vh',
          objectFit: 'contain',
          borderRadius: '8px',
          boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
          background: '#fff',
        }}
      />

      {/* Next */}
      {count > 1 && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); goNext() }}
          aria-label="Next page"
          style={navBtnStyle('right')}
        >
          <ChevronRight size={26} />
        </button>
      )}
    </div>,
    document.body,
  )
}

function navBtnStyle(side) {
  return {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    [side]: 'clamp(10px, 3vw, 32px)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    border: '1px solid rgba(255,255,255,0.25)',
    background: 'rgba(255,255,255,0.1)',
    color: '#fff',
    cursor: 'pointer',
    backdropFilter: 'blur(4px)',
  }
}
