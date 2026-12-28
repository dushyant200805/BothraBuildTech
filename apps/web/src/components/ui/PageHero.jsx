import { useRef } from 'react'
import { cubicBezier, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import useReveal from '../../animations/useReveal.js'
import TypewriterHeading from './TypewriterHeading.jsx'
import Button from './Button.jsx'
import { resolveImageUrl } from '../../utils/url.js'

const cinematicEase = cubicBezier(0.25, 0.1, 0.25, 1)

export default function PageHero({
  eyebrow = 'Bothra Buildtech',
  title,
  description,
  image = '/architecture-white-tower.jpg',
  size = 'default',
  buttonLabel,
  buttonUrl,
  primaryBtnLabel,
  primaryBtnUrl,
  buttonText,
  primaryButtonText,
  destinationUrl,
  secondaryBtnLabel,
  secondaryBtnUrl,
  secondaryButtonText,
  secondaryDestinationUrl,
}) {
  useReveal()
  const heroRef = useRef(null)
  const prefersReducedMotion = useReducedMotion()

  const primaryText = buttonLabel || primaryBtnLabel || buttonText || primaryButtonText || ''
  const primaryLink = buttonUrl || primaryBtnUrl || destinationUrl || ''
  const secondaryText = secondaryBtnLabel || secondaryButtonText || ''
  const secondaryLink = secondaryBtnUrl || secondaryDestinationUrl || ''

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  // 1. Hero background image slowly scales from 1 to 1.08
  const bgScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1, 1.08],
    { ease: cinematicEase }
  )

  // 2. Background blur increases from 0px to 8px
  const bgBlur = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['blur(0px)', 'blur(0px)'] : ['blur(0px)', 'blur(8px)'],
    { ease: cinematicEase }
  )

  // 3. Hero content moves upward smoothly
  const contentY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0px', '0px'] : ['0px', '-70px'],
    { ease: cinematicEase }
  )

  // 4. Hero text opacity fades from 1 to 0
  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.75],
    [1, 0],
    { ease: cinematicEase }
  )

  // 5. Subtle darkening overlay as user scrolls down
  const overlayOpacity = useTransform(
    scrollYProgress,
    [0, 1],
    [0.6, 0.92],
    { ease: cinematicEase }
  )

  const resolvedImage = resolveImageUrl(image)

  return (
    <section
      ref={heroRef}
      className={`page-hero ${size === 'compact' ? 'page-hero--compact' : ''}`.trim()}
      style={resolvedImage ? { '--page-image': `url(${resolvedImage})` } : undefined}
    >
      {/* Scroll-driven background scaling and blur */}
      <motion.div
        className="page-hero__media"
        style={{
          scale: bgScale,
          filter: bgBlur,
        }}
        aria-hidden="true"
      >
        {resolvedImage && (
          <img
            src={resolvedImage}
            alt=""
            fetchPriority="high"
            decoding="async"
            aria-hidden="true"
            style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
          />
        )}
        <div
          className="page-hero__bg-image"
          style={resolvedImage ? { backgroundImage: `url(${resolvedImage})` } : undefined}
        />
        <motion.div
          className="page-hero__overlay"
          style={{ opacity: overlayOpacity }}
        />
      </motion.div>

      {/* Scroll-driven upward movement and text opacity fade */}
      <motion.div
        className="wrap page-hero__content text-white"
        style={{
          y: contentY,
          opacity: contentOpacity,
          color: '#FFFFFF',
        }}
      >
        {eyebrow && <span className="eyebrow" style={{ color: 'var(--sandstone-light, #D3A574)' }}>{eyebrow}</span>}
        <TypewriterHeading title={title} style={{ color: '#FFFFFF' }} />
        {description && <p style={{ color: 'rgba(255, 255, 255, 0.92)' }}>{description}</p>}
        {(primaryText || secondaryText) && (
          <div className="hero-actions" style={{ marginTop: '28px' }}>
            {primaryText && (
              <Button to={primaryLink || '#'}>
                {primaryText}
              </Button>
            )}
            {secondaryText && (
              <Button to={secondaryLink || '#'} variant="outline">
                {secondaryText}
              </Button>
            )}
          </div>
        )}
      </motion.div>

      {/* Smooth bottom feather gradient transition to next section */}
      <div className="page-hero__bottom-feather" aria-hidden="true" />

      <span className="page-hero-caption">Illustrative image</span>
    </section>
  )
}
