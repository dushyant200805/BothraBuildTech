import React, { useEffect, useState } from 'react';
import TestimonialMarquee from '../sections/TestimonialMarquee.jsx';
import companiesService from '../../services/companiesService';

export default function TestimonialsSection({ data = {}, section = {} }) {
  const heading = data.heading || section.heading || 'Client perspectives';
  const assignedAssetIds = data.assignedAssetIds || section.assignedAssetIds;
  const [items, setItems] = useState(null);

  useEffect(() => {
    let mounted = true;
    if (Array.isArray(assignedAssetIds) && assignedAssetIds.length > 0) {
      companiesService.getTestimonials().then((res) => {
        if (mounted && Array.isArray(res) && res.length > 0) {
          const map = new Map(res.map((t) => [t.id, t]));
          const sorted = assignedAssetIds.map((id) => map.get(id)).filter(Boolean);
          if (sorted.length > 0) {
            setItems(
              sorted.map((t, i) => ({
                id: t.id || `testi_${i}`,
                name: t.client_name || t.author_name || t.name || t.author || 'Client',
                role: t.client_designation || t.role || t.title || 'Client',
                company: t.client_company || t.company || '',
                quote: t.testimonial || t.content || t.quote || '',
                rating: t.rating || 5,
                project: t.project_name || t.project_tag || t.project || '',
                projectImage: t.project_image || t.projectImage || '',
                avatar: t.client_avatar || t.avatar || '',
                sample: false,
              }))
            );
          }
        }
      });
    }
    return () => {
      mounted = false;
    };
  }, [JSON.stringify(assignedAssetIds)]);

  return (
    <TestimonialMarquee
      items={items}
      title={heading}
    />
  );
}
