import { useCallback, useEffect, useRef, useState } from 'react';
import { usePageTransition } from '../../context/usePageTransition.js';

const WEB_VIDEO_URL = '/web-preload.mp4';
const MOBILE_VIDEO_URL = '/mobile-preload.mp4';

function shouldSkipPreloader() {
  if (typeof window === 'undefined') return true;
  try {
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
  const videoRef = useRef(null);
  const startedRef = useRef(false);
  const dismissedRef = useRef(false);
  const { setInitialLoading } = usePageTransition();

  const finishPreloader = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setPhase('exiting');
    setInitialLoading(false);
    setTimeout(() => {
      setPhase('done');
    }, 1180);
  }, [setInitialLoading]);

  useEffect(() => {
    if (phase === 'done') {
      setInitialLoading(false);
      return undefined;
    }

    setInitialLoading(true);

    // If video fails to start playing within 5s (slow network), don't stall the user
    const stallTimer = setTimeout(() => {
      if (!startedRef.current) {
        finishPreloader();
      }
    }, 5000);

    // Hard upper bound so the preloader can never block the website indefinitely
    const maxTimer = setTimeout(() => {
      finishPreloader();
    }, 8500);

    return () => {
      clearTimeout(stallTimer);
      clearTimeout(maxTimer);
    };
  }, [phase, finishPreloader, setInitialLoading]);

  useEffect(() => {
    if (phase !== 'active' || !videoRef.current) return;
    const el = videoRef.current;
    el.muted = true;
    const playPromise = el.play?.();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        finishPreloader();
      });
    }
  }, [phase, finishPreloader]);

  if (phase === 'done') return null;

  const isMobile = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 768px)').matches;
  const videoSrc = isMobile ? MOBILE_VIDEO_URL : WEB_VIDEO_URL;

  return (
    <div
      className={`video-preloader ${phase === 'exiting' ? 'is-exiting' : ''}`}
      role="status"
      aria-label="Loading Bothra Buildtech"
    >
      <video
        ref={videoRef}
        className={`video-preloader__video ${videoReady ? 'is-ready' : ''}`}
        src={videoSrc}
        autoPlay
        muted
        playsInline
        preload="auto"
        onPlaying={() => {
          startedRef.current = true;
          setVideoReady(true);
        }}
        onCanPlay={() => setVideoReady(true)}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration && v.duration - v.currentTime <= 0.5) {
            finishPreloader();
          }
        }}
        onEnded={finishPreloader}
        onError={finishPreloader}
      />
    </div>
  );
}
