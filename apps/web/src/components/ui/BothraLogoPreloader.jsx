import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { usePageTransition } from '../../context/usePageTransition.js';

const LOGO_URL =
  'https://framerusercontent.com/images/5b3oxGQzlI3J9Vejg7OisQI3cR8.png?width=837&height=771&kb=564';

const abs = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
};

const outline = 'M401 597 H301 C18 597 14 284 301 284 C60 284 62 17 301 17 H401 V597';
const inside = 'M391 588 H301 C90 588 91 291 301 291 H391 M391 277 H301 C143 277 142 26 301 26 H391';

const tips = [
  [344, 26],
  [300, 26],
  [249, 41],
  [211, 73],
  [187, 113],
  [182, 163],
  [198, 218],
  [155, 368],
  [145, 422],
  [147, 472],
  [167, 516],
  [201, 554],
  [247, 577],
  [297, 589],
  [346, 589],
];

let artPromise;
function preloadLogoArt() {
  return (artPromise ??= new Promise((resolve) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onerror = () => resolve(LOGO_URL);
    im.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 837;
        c.height = 771;
        const ctx = c.getContext('2d');
        if (!ctx) {
          resolve(LOGO_URL);
          return;
        }
        ctx.drawImage(im, 0, 0, 837, 771);
        const data = ctx.getImageData(0, 0, 837, 771);
        for (let i = 0; i < data.data.length; i += 4) {
          const p = data.data;
          p[i + 3] =
            (i / 4) % 837 > 832
              ? 0
              : 255 * Math.max(0, Math.min(1, (p[i] - p[i + 2] - 4) / 43));
        }
        ctx.putImageData(data, 0, 0);
        resolve(c.toDataURL());
      } catch {
        resolve(LOGO_URL);
      }
    };
    im.src = LOGO_URL;
  }));
}

function Background({ navy }) {
  const id = useId();
  return (
    <div
      style={{
        ...abs,
        background: `radial-gradient(ellipse at 57% -10%,#354450,transparent 77%),radial-gradient(ellipse at 4% 96%,#080e15,transparent 78%),${navy}`,
      }}
    >
      <svg style={{ ...abs, opacity: 0.12, mixBlendMode: 'soft-light' }}>
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency=".78" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${id})`} />
      </svg>
    </div>
  );
}

function Beam() {
  return (
    <motion.div
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: '50%',
        width: 2,
        background: 'linear-gradient(transparent,#e6b972 23%,#fff7db 45%,#c7964b 68%,transparent)',
        boxShadow: '0 0 12px #ffdc95',
      }}
      initial={{ scaleY: 0.08, opacity: 0 }}
      animate={{ scaleY: [0.08, 1, 1], opacity: [0, 0.86, 0] }}
      transition={{ duration: 1.86, times: [0, 0.3, 1] }}
    />
  );
}

function Draw({ d, delay, duration, width = 2.7 }) {
  return (
    <motion.path
      d={d}
      pathLength={1}
      strokeDasharray="1 1"
      fill="none"
      stroke="#ffe2a1"
      strokeWidth={width}
      strokeLinecap="round"
      initial={{ strokeDashoffset: 1 }}
      animate={{ strokeDashoffset: 0 }}
      transition={{ delay, duration, ease: 'easeInOut' }}
    />
  );
}

function Monogram() {
  return (
    <>
      <Draw d="M415 285 V15 M415 285 V599" delay={0.41} duration={0.91} />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(830 0) scale(-1 1)' : undefined}>
          <Draw d={outline} delay={0.61} duration={0.78} />
          <Draw d={inside} delay={0.76} duration={0.73} width={1.7} />
        </g>
      ))}
    </>
  );
}

function Radials() {
  return (
    <>
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(830 0) scale(-1 1)' : undefined}>
          {tips.map(([x, y], i) => (
            <Draw
              key={i}
              d={`M392 ${y < 280 ? 277 : 291} L${x} ${y}`}
              duration={0.43}
              delay={1.44 + Math.abs(i - 6) * 0.019}
              width={2}
            />
          ))}
        </g>
      ))}
    </>
  );
}

function Reveal({ src, clip, delay, wipe = false }) {
  return (
    <div style={{ ...abs, clipPath: clip }}>
      <motion.img
        alt=""
        src={src}
        style={abs}
        initial={wipe ? { opacity: 0, clipPath: 'inset(0 100% 0 0)' } : { opacity: 0 }}
        animate={wipe ? { opacity: 1, clipPath: 'inset(0 0% 0 0)' } : { opacity: 1 }}
        transition={{
          delay,
          duration: wipe ? 0.49 : 0.41,
          ease: 'easeOut',
        }}
      />
    </div>
  );
}

function Sweep() {
  return (
    <motion.div
      style={{
        position: 'absolute',
        left: '-48%',
        top: '82%',
        width: '53%',
        height: '6%',
        background: 'radial-gradient(ellipse,#fffbea 0%,#ffdd999c 14%,transparent 71%)',
      }}
      initial={{ x: '0%', opacity: 0 }}
      animate={{ x: '330%', opacity: [0, 1, 0.85, 0] }}
      transition={{ delay: 2.41, duration: 0.73, ease: 'linear' }}
    />
  );
}

export default function BothraLogoPreloader({ navy = '#101a24', animateLogo = true }) {
  const reduced = useReducedMotion();
  const [src, setSrc] = useState('');
  const [phase, setPhase] = useState(() => (reduced ? 'done' : 'active'));
  const dismissedRef = useRef(false);
  const { setInitialLoading } = usePageTransition();

  const finishPreloader = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setPhase('exiting');
    setInitialLoading(false);
    setTimeout(() => {
      setPhase('done');
    }, 1150);
  }, [setInitialLoading]);

  useEffect(() => {
    if (reduced || phase === 'done') {
      setInitialLoading(false);
      return undefined;
    }
    setInitialLoading(true);

    // Safety cap so the preloader never blocks the site indefinitely on slow networks
    const maxTimer = setTimeout(() => {
      finishPreloader();
    }, 6500);

    return () => clearTimeout(maxTimer);
  }, [reduced, phase, finishPreloader, setInitialLoading]);

  useEffect(() => {
    if (reduced) return undefined;
    let live = true;
    preloadLogoArt().then((s) => {
      if (live) setSrc(s);
    });
    return () => {
      live = false;
    };
  }, [reduced]);

  const playing = !!src && src !== LOGO_URL && animateLogo && phase === 'active' && !reduced;

  useEffect(() => {
    if (phase !== 'active' || !src) return undefined;
    const durationMs = playing ? 4430 : 700;
    const timer = setTimeout(() => {
      finishPreloader();
    }, durationMs);
    return () => clearTimeout(timer);
  }, [phase, src, playing, finishPreloader]);

  if (phase === 'done' || reduced) return null;

  return (
    <section
      role="status"
      aria-label="Bothra Buildtech — Building Eternity"
      className={`video-preloader ${phase === 'exiting' ? 'is-exiting' : ''}`}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        width: '100%',
        height: '100dvh',
        boxSizing: 'border-box',
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: navy,
        padding:
          'env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)',
      }}
    >
      <Background navy={navy} />
      {playing && <Beam />}
      <div
        style={{
          position: 'relative',
          width: 'min(89vw, 72dvh, max(350px, 55vw), 1080px)',
          maxWidth: '100%',
          aspectRatio: '837/771',
          marginTop: '-1dvh',
        }}
      >
        {playing ? (
          <>
            <motion.svg
              viewBox="0 0 837 771"
              style={{
                ...abs,
                filter: 'drop-shadow(0 0 4px #ffd48b88)',
              }}
              initial={{ opacity: 1 }}
              animate={{ opacity: [1, 1, 0] }}
              transition={{ duration: 2.28, times: [0, 0.79, 1] }}
            >
              <Monogram />
              <Radials />
            </motion.svg>
            <Reveal src={src} clip="inset(0 0 21.2% 0)" delay={1.83} />
            <Reveal src={src} clip="inset(79% 0 11% 0)" delay={2.53} wipe />
            <Reveal src={src} clip="inset(89% 0 0 0)" delay={2.67} wipe />
            <Sweep />
          </>
        ) : src ? (
          <img alt="" src={src} style={abs} />
        ) : null}
      </div>
    </section>
  );
}
