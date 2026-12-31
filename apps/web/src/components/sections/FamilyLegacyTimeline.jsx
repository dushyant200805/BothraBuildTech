import React from 'react'
import { bgColorStyle } from '../../utils/color.js'

const DEFAULT_LEGACY_ENTRIES = [
  {
    id: 'leg_1',
    period: '1985–1995',
    subtitle: 'Founding Roots',
    title: 'THE FOUNDATION',
    description:
      'Built on a legacy of entrepreneurship and disciplined craftsmanship in Jodhpur, laying the groundwork for long-term industrial and real-estate stewardship.',
  },
  {
    id: 'leg_2',
    period: '1996–2010',
    subtitle: 'Industrial Expansion',
    title: 'SCALING OPERATIONS',
    description:
      'Expanded manufacturing and operational capabilities across Rajasthan, establishing lasting standards in quality, supply chain reliability, and institutional governance.',
  },
  {
    id: 'leg_3',
    period: '2011–Present',
    subtitle: 'Next-Generation Vision',
    title: 'BOTHRA BUILDTECH',
    description:
      'Channeling decades of multi-generational enterprise experience into modern residential, commercial, and infrastructure developments built for enduring value.',
  },
]

export default function FamilyLegacyTimeline({ section = {}, data: propData }) {
  const secData = propData || section.data || section.section_data || {}
  const bgTheme = secData.backgroundTheme
  const bgClass = bgTheme && bgTheme !== 'default' ? `section-bg-${bgTheme}` : ''

  const subheading = secData.subheading ?? 'About our history'
  const heading = secData.heading ?? 'Our Family Legacy'
  const description =
    secData.description ??
    'A multi-generational journey of entrepreneurship, disciplined execution, and lasting value.'

  const entries =
    Array.isArray(secData.entries) && secData.entries.length > 0
      ? secData.entries
      : DEFAULT_LEGACY_ENTRIES

  return (
    <section
      className={`section legacy-timeline-section ${bgClass}`.trim()}
      style={bgColorStyle(secData.bgColor)}
      aria-label={heading}
    >
      <div className="wrap">
        <header className="legacy-timeline-header" data-reveal>
          {subheading && <span className="legacy-timeline-eyebrow">{subheading}</span>}
          <div className="legacy-timeline-title-row">
            <span className="legacy-timeline-title-line" aria-hidden="true" />
            <h2 className="legacy-timeline-title">{heading}</h2>
            <span className="legacy-timeline-title-line" aria-hidden="true" />
          </div>
          {description && <p className="legacy-timeline-intro">{description}</p>}
        </header>

        <div className="legacy-timeline">
          <div className="legacy-timeline-spine" aria-hidden="true" />
          {entries.map((entry, idx) => {
            const side = idx % 2 === 0 ? 'right' : 'left'
            const paragraphs = String(entry.description || '')
              .split(/\r?\n+/)
              .map((p) => p.trim())
              .filter(Boolean)

            return (
              <article
                className={`legacy-timeline-item legacy-timeline-item--${side}`}
                key={entry.id || `${entry.period}_${idx}`}
                data-reveal
              >
                <span className="legacy-timeline-node" aria-hidden="true" />
                <div className="legacy-timeline-card">
                  <div className="legacy-timeline-period-row">
                    <span className="legacy-timeline-branch" aria-hidden="true" />
                    {entry.period && (
                      <span className="legacy-timeline-period">{entry.period}</span>
                    )}
                  </div>
                  <div className="legacy-timeline-body">
                    {entry.subtitle && (
                      <span className="legacy-timeline-subtitle">{entry.subtitle}</span>
                    )}
                    {entry.title && (
                      <h3 className="legacy-timeline-item-title">{entry.title}</h3>
                    )}
                    {paragraphs.map((para, pIdx) => (
                      <p className="legacy-timeline-desc" key={pIdx}>
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
