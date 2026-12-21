import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null })
    }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an unhandled render error:', error, errorInfo)
    const msg = String(error?.message || error || '')
    const isChunkError =
      error?.name === 'ChunkLoadError' ||
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('Loading chunk') ||
      msg.includes('error loading dynamically imported module')

    if (isChunkError && typeof window !== 'undefined') {
      const lastReload = Number(sessionStorage.getItem('bb_chunk_reload_ts') || '0')
      if (Date.now() - lastReload > 10000) {
        sessionStorage.setItem('bb_chunk_reload_ts', String(Date.now()))
        window.location.reload()
      }
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }
      return (
        <div
          style={{
            minHeight: '60vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 20px',
            textAlign: 'center',
            background: 'var(--bg-primary, #0a0e17)',
            color: 'var(--text-primary, #ffffff)',
          }}
        >
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <span
              style={{
                display: 'inline-block',
                fontSize: '12px',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: 'var(--primary-color, #c5a880)',
                marginBottom: '16px',
                fontWeight: 600,
              }}
            >
              Notice
            </span>
            <h2
              style={{
                fontSize: '28px',
                fontWeight: 600,
                marginBottom: '16px',
                color: 'var(--text-primary, #111827)',
              }}
            >
              Something went wrong loading this content
            </h2>
            <p
              style={{
                color: 'var(--text-muted, #94a3b8)',
                fontSize: '15px',
                lineHeight: 1.6,
                marginBottom: '24px',
              }}
            >
              We encountered a temporary rendering issue. Please try refreshing the page or returning home.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={{
                  padding: '12px 24px',
                  background: 'var(--accent, #c5a880)',
                  color: '#0a0e17',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                Reload Page
              </button>
              <a
                href="/"
                style={{
                  padding: '12px 24px',
                  background: 'transparent',
                  color: 'var(--text-primary, #111827)',
                  border: '1px solid var(--border-color, rgba(148,163,184,0.4))',
                  borderRadius: '6px',
                  fontWeight: 600,
                  fontSize: '14px',
                  textDecoration: 'none',
                  display: 'inline-block',
                }}
              >
                Return Home
              </a>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
