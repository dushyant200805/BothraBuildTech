import React, { useState } from 'react';
import { resolveImageUrl } from '../../utils/url';
import { bgColorStyle } from '../../utils/color';

export default function TimelineSection({ data = {} }) {
  const {
    subheading = 'Our Journey',
    heading = 'Family Business Roadmap',
    items = [],
    steps = [],
    bgColor,
  } = data;

  const rawList = Array.isArray(items) && items.length > 0
    ? items
    : (Array.isArray(steps) && steps.length > 0 ? steps : []);

  const milestones = rawList.length > 0 ? rawList : [
    {
      year: '1994',
      title: 'Bothra International Founded',
      description: 'Established our foundational enterprise in Jodhpur, building global trade and manufacturing excellence with uncompromising quality.',
      imageUrl: '/office-glass-facade-blue.jpg',
    },
    {
      year: '2008',
      title: 'Diversification & Agro Ventures',
      description: 'Expanded the family enterprise footprint into agro-plantations and institutional development across India.',
      imageUrl: '/tea-plantation-fields.jpg',
    },
    {
      year: '2024',
      title: 'Bothra Buildtech & Landmark Architecture',
      description: 'Advancing residential, commercial, and institutional infrastructure with sustainable engineering and architectural precision.',
      imageUrl: '/architecture-white-tower.jpg',
    },
  ];

  const [expandedMap, setExpandedMap] = useState({});

  return (
    <section className="section roadmap-timeline-section" style={bgColorStyle(bgColor)}>
      <div className="wrap">
        {(subheading || heading) && (
          <div className="section-heading" style={{ marginBottom: '40px' }}>
            {subheading && <span className="eyebrow">{subheading}</span>}
            {heading && <h2>{heading}</h2>}
          </div>
        )}

        <div className="roadmap-timeline-list">
          {milestones.map((m, i) => {
            const dateLabel = m.date || m.year || m.number || '';
            const imgSrc = m.imageUrl || m.image ? resolveImageUrl(m.imageUrl || m.image) : '';
            const isExpanded = Boolean(expandedMap[i]);
            const desc = m.description || m.copy || '';
            const hasMore = Boolean(m.linkUrl) || desc.length > 220;

            return (
              <article className="roadmap-timeline-row" key={m.id || i}>
                <div className="roadmap-timeline-date">
                  {dateLabel}
                </div>

                <div className="roadmap-timeline-media">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={m.title || 'Roadmap milestone'}
                      loading="lazy"
                    />
                  ) : (
                    <div className="roadmap-timeline-media-placeholder" />
                  )}
                </div>

                <div className="roadmap-timeline-body">
                  {m.title && <h3 className="roadmap-timeline-title">{m.title}</h3>}
                  {desc && (
                    <p className={`roadmap-timeline-desc ${!isExpanded && !m.linkUrl && desc.length > 220 ? 'is-clamped' : ''}`}>
                      {desc}
                    </p>
                  )}
                  {m.linkUrl ? (
                    <a href={m.linkUrl} className="roadmap-timeline-more">
                      READ MORE
                    </a>
                  ) : hasMore ? (
                    <button
                      type="button"
                      className="roadmap-timeline-more"
                      onClick={() => setExpandedMap((prev) => ({ ...prev, [i]: !prev[i] }))}
                    >
                      {isExpanded ? 'SHOW LESS' : 'READ MORE'}
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
