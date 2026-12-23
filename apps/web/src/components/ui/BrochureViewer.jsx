import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react'
import { resolveImageUrl } from '../../utils/url.js'

// Work out whether the uploaded document is a PDF (renders inline) or an Office
// file (PPT/DOC — rendered through the Microsoft Office online viewer).
function getDocKind(fileUrl = '', fileName = '') {
  const name = String(fileName || '').toLowerCase()
  const ext = name.includes('.') ? name.split('.').pop() : ''
  const head = String(fileUrl).slice(0, 80).toLowerCase()
  if (ext === 'pdf' || head.startsWith('data:application/pdf')) return 'pdf'
  if (['ppt', 'pptx', 'doc', 'docx'].includes(ext)) return 'office'
  if (/officedocument|ms-powerpoint|msword/.test(head)) return 'office'
  const uext = String(fileUrl).split('?')[0].split('.').pop().toLowerCase()
  if (uext === 'pdf') return 'pdf'
  if (['ppt', 'pptx', 'doc', 'docx'].includes(uext)) return 'office'
  return 'pdf'
}

/**
 * Full-screen brochure viewer. Shows an uploaded document (PDF inline, or
 * PPT/DOC through the Office online viewer) when a file is provided; otherwise
 * shows uploaded page images one at a time with on-screen / keyboard arrows.
 */
export default function BrochureViewer({ fileUrl = '', fileName = '', pages = [], open = false, onClose, title = 'Brochure' }) {
  const [index, setIndex] = useState(0)
  const hasFile = Boolean(fileUrl)
  const count = pages.length
  // Uploaded slide/page images take precedence: if they exist, show the
  // flip-through gallery even when a document file is also attached.
  const showPages = count > 0

  useEffect(() => {
    if (open) setIndex(0)
  }, [open])

  const goPrev = useCallback(() => {
    setIndex((i) => (count ? (i - 1 + count) % count : 0))
  }, [count])

  const goNext = useCallback(() => {
    setIndex((i) => (count ? (i + 1) % count : 0))
  }, [count])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
      else if (showPages && e.key === 'ArrowLeft') goPrev()
      else if (showPages && e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, showPages, goPrev, goNext, onClose])

  if (!open) return null
  if (!hasFile && count === 0) return null

  const kind = hasFile ? getDocKind(fileUrl, fileName) : null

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
      {/* Top bar: title, page counter (image mode), open/download, close */}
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
          gap: '12px',
          padding: '16px 20px',
          color: '#fff',
        }}
      >
        <span style={{ fontSize: '13px', letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.85, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {showPages && count > 1 && (
            <span style={{ fontSize: '14px', fontWeight: 600 }}>{index + 1} / {count}</span>
          )}
          {!showPages && hasFile && (
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open brochure in a new tab"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '8px 14px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.25)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              <Download size={16} /> Open / Download
            </a>
          )}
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
      </div>

      {/* Document mode: PDF renders inline directly; PPT/DOC can't be shown
          natively in a browser, so offer a clean open/download card instead of
          an unreliable third-party embed. */}
      {!showPages && hasFile && kind === 'pdf' ? (
        <iframe
          onClick={(e) => e.stopPropagation()}
          title={`${title} document`}
          src={fileUrl}
          style={{
            width: 'min(1100px, 94vw)',
            height: '86vh',
            border: 0,
            borderRadius: '8px',
            background: '#fff',
            boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
          }}
        />
      ) : !showPages && hasFile ? (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            width: 'min(560px, 92vw)',
            background: '#fff',
            borderRadius: '14px',
            padding: '40px 32px',
            textAlign: 'center',
            boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
          }}
        >
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f1729', marginBottom: '8px', wordBreak: 'break-word' }}>
            {fileName || 'Brochure document'}
          </div>
          <p style={{ fontSize: '13.5px', lineHeight: 1.6, color: '#475569', margin: '0 0 22px' }}>
            This brochure is a PowerPoint/Word file, which browsers can't display inline. Click below to open or download it.
          </p>
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '11px 22px',
              borderRadius: '10px',
              background: 'var(--primary-color, #B07A3C)',
              color: '#fff',
              fontSize: '14px',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <Download size={17} /> Open brochure
          </a>
        </div>
      ) : (
        <>
          {count > 1 && (
            <button type="button" onClick={(e) => { e.stopPropagation(); goPrev() }} aria-label="Previous page" style={navBtnStyle('left')}>
              <ChevronLeft size={26} />
            </button>
          )}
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
          {count > 1 && (
            <button type="button" onClick={(e) => { e.stopPropagation(); goNext() }} aria-label="Next page" style={navBtnStyle('right')}>
              <ChevronRight size={26} />
            </button>
          )}
        </>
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
