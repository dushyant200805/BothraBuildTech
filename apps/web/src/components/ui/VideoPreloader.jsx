import { useCallback, useEffect, useRef, useState } from 'react';
import { useSiteBranding } from '../../hooks/useSiteBranding.js';
import { usePageTransition } from '../../context/usePageTransition.js';
import { resolveImageUrl } from '../../utils/url.js';

const VIDEO_URL_DESKTOP = 'https://res.cloudinary.com/myqsrlln/video/upload/f_auto,q_auto/Video_Project_2.mp4';
const VIDEO_URL_MOBILE = 'https://res.cloudinary.com/myqsrlln/video/upload/f_auto,q_auto:eco,w_720/Video_Project_2.mp4';
const POSTER_URL = 'https://res.cloudinary.com/myqsrlln/video/upload/so_0,f_auto,q_auto/Video_Project_2.jpg';
const SESSION_KEY = 'bothra_preloader_seen';

function shouldSkipPreloader() {
  if (typeof window === 'undefined') return true;
  try {
    if (sessionStorage.getItem(SESSION_KEY) === '1') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn) {
      if (conn.saveData) return true;
      if (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g') return true;
    }
  } catch {
    return false;
  }
  return false;
}

export default function VideoPreloader() {
  const [phase, setPhase] = useState(() => (shouldSkipPreloader() ? 'done' : 'active'));
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef(null);
  const startedRef = useRef(false);
  const dismissedRef = useRef(false);
  const branding = useSiteBranding();
  const { setInitialLoading } = usePageTransition();

  const finishPreloader = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {}
    setPhase('exiting');
    setInitialLoading(false);
    setTimeout(() => {
      setPhase('done');
    }, 520);
  }, [setInitialLoading]);

  useEffect(() => {
    if (phase === 'done') {
      setInitialLoading(false);
      return undefined;
    }

    setInitialLoading(true);

    // If video fails to start playing within 2.2s (slow network / blocked), don't stall the user
    const stallTimer = setTimeout(() => {
      if (!startedRef.current) {
        finishPreloader();
      }
    }, 2200);

    // Hard upper bound so the preloader can never block the website indefinitely
    const maxTimer = setTimeout(() => {
      finishPreloader();
    }, 4500);

    return () => {
      clearTimeout(stallTimer);
      clearTimeout(maxTimer);
    };
  }, [phase, finishPreloader, setInitialLoading]);

  // Ensure autoplay starts reliably on browsers that block initial attribute-only autoplay
  useEffect(() => {
    if (phase !== 'active' || !videoRef.current) return;
    const el = videoRef.current;
    el.muted = true;
    const playPromise = el.play?.();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setVideoFailed(true);
      });
    }
  }, [phase]);

  if (phase === 'done') return null;

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
  const videoSrc = isMobile ? VIDEO_URL_MOBILE : VIDEO_URL_DESKTOP;
  const logoSrc = branding?.logoDarkImageUrl || branding?.logoImageUrl;

  return (
    <div
      className={`video-preloader ${phase === 'exiting' ? 'is-exiting' : ''}`}
      role="status"
      aria-label="Loading Bothra Buildtech"
    >
      <div className="video-preloader__fallback" aria-hidden={videoReady && !videoFailed}>
        <div className="video-preloader__brand">
          {branding?.mode === 'image' && logoSrc ? (
            <img
              src={resolveImageUrl(logoSrc)}
              alt={branding.altText || 'Bothra Buildtech'}
              className="video-preloader__logo-img"
            />
          ) : (
            <div className="video-preloader__wordmark">
              <span className="video-preloader__mark">{branding?.mark || 'B'}</span>
              <span className="video-preloader__title">
                <strong>{branding?.primaryText || 'BOTHRA'}</strong>
                <span>{branding?.secondaryText || 'BUILDTECH'}</span>
              </span>
            </div>
          )}
          <div className="video-preloader__bar">
            <span />
          </div>
        </div>
      </div>

      {!videoFailed && (
        <video
          ref={videoRef}
          className={`video-preloader__video ${videoReady ? 'is-ready' : ''}`}
          src={videoSrc}
          poster={POSTER_URL}
          autoPlay
          muted
          playsInline
          preload="auto"
          onPlaying={() => {
            startedRef.current = true;
            setVideoReady(true);
          }}
          onCanPlay={() => setVideoReady(true)}
          onEnded={finishPreloader}
          onError={() => {
            setVideoFailed(true);
            setTimeout(finishPreloader, 700);
          }}
        />
      )}

      <button
        type="button"
        className="video-preloader__skip"
        onClick={finishPreloader}
        aria-label="Skip intro"
      >
        Skip
      </button>
    </div>
  );
}
