import { useState, useEffect } from 'react';
import apiClient from '../services/apiClient.js';

export const DEFAULT_BRANDING = {
  mode: 'text', // 'text' | 'image'
  logoImageUrl: '',
  logoDarkImageUrl: '',
  faviconUrl: '',
  logoHeight: 38,
  mark: 'B',
  primaryText: 'BOTHRA',
  secondaryText: 'BUILDTECH',
  altText: 'Bothra Buildtech Logo',
};

export function useSiteBranding() {
  const [branding, setBranding] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_BRANDING;
    try {
      const stored = localStorage.getItem('bothra_site_branding');
      if (stored) {
        return { ...DEFAULT_BRANDING, ...JSON.parse(stored) };
      }
    } catch {}
    return DEFAULT_BRANDING;
  });

  useEffect(() => {
    let active = true;
    apiClient
      .get('/public/settings')
      .then((res) => {
        if (!active || !res?.success || !res?.data?.site_branding) return;
        const merged = { ...DEFAULT_BRANDING, ...res.data.site_branding };
        setBranding(merged);
        try {
          localStorage.setItem('bothra_site_branding', JSON.stringify(merged));
        } catch {}
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleUpdate = () => {
      try {
        const stored = localStorage.getItem('bothra_site_branding');
        if (stored) {
          setBranding({ ...DEFAULT_BRANDING, ...JSON.parse(stored) });
        } else {
          setBranding(DEFAULT_BRANDING);
        }
      } catch {}
    };

    window.addEventListener('bothra_branding_update', handleUpdate);
    window.addEventListener('bothra_cms_update', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('bothra_branding_update', handleUpdate);
      window.removeEventListener('bothra_cms_update', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined' || !branding.faviconUrl) return;
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = branding.faviconUrl;
  }, [branding.faviconUrl]);

  return branding;
}
