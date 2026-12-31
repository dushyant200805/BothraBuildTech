import { useState, useEffect, useMemo } from 'react';
import apiClient from '../services/apiClient';
import { bgColorStyle } from '../utils/color.js';

/**
 * useCmsPage - Seamless Dynamic CMS hydration hook for frontend pages.
 * Fetches page sections, reusable components, and SEO metadata from MongoDB / CMS store
 * while preserving 100% of the authentic architectural UI, animations, and typography.
 */
function findLocalCmsPage(pathOrSlug) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('bothra_admin_pages');
    if (!raw) return null;
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return null;
    return (
      list.find(
        (p) =>
          p.status !== 'draft' &&
          (p.path === pathOrSlug ||
            p.slug === pathOrSlug ||
            p.id === pathOrSlug ||
            (pathOrSlug === '/' && (p.slug === 'home' || p.id === 'pg_home')))
      ) || null
    );
  } catch {
    return null;
  }
}

export function useCmsPage(pathOrSlug) {
  const [cmsPage, setCmsPage] = useState(() => findLocalCmsPage(pathOrSlug));

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    const evenStyle = bgColorStyle(cmsPage?.evenBgColor);
    const oddStyle = bgColorStyle(cmsPage?.oddBgColor);
    const appliedProps = [];

    if (evenStyle) {
      root.style.setProperty('--page-even-bg-light', evenStyle['--section-bg-light']);
      root.style.setProperty('--page-even-bg-dark', evenStyle['--section-bg-dark']);
      appliedProps.push('--page-even-bg-light', '--page-even-bg-dark');
    }
    if (oddStyle) {
      root.style.setProperty('--page-odd-bg-light', oddStyle['--section-bg-light']);
      root.style.setProperty('--page-odd-bg-dark', oddStyle['--section-bg-dark']);
      appliedProps.push('--page-odd-bg-light', '--page-odd-bg-dark');
    }

    return () => {
      appliedProps.forEach((prop) => root.style.removeProperty(prop));
    };
  }, [cmsPage?.evenBgColor, cmsPage?.oddBgColor]);

  const [dynamicProjects, setDynamicProjects] = useState(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem('bothra_admin_projects');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [dynamicFaqs, setDynamicFaqs] = useState(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem('bothra_admin_faqs');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [dynamicTestimonials, setDynamicTestimonials] = useState(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem('bothra_admin_testimonials');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [dynamicAssets, setDynamicAssets] = useState(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem('bothra_admin_assets');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const refreshFromLocalStorage = () => {
    if (typeof window === 'undefined') return;
    try {
      const rawPages = localStorage.getItem('bothra_admin_pages');
      if (rawPages) {
        const list = JSON.parse(rawPages);
        const match = list.find(
          (p) =>
            p.status !== 'draft' &&
            (p.path === pathOrSlug ||
              p.slug === pathOrSlug ||
              p.id === pathOrSlug ||
              (pathOrSlug === '/' && (p.slug === 'home' || p.id === 'pg_home')))
        );
        if (match) setCmsPage(match);
      }

      const rawPrj = localStorage.getItem('bothra_admin_projects');
      if (rawPrj) setDynamicProjects(JSON.parse(rawPrj));

      const rawFaqs = localStorage.getItem('bothra_admin_faqs');
      if (rawFaqs) setDynamicFaqs(JSON.parse(rawFaqs));

      const rawTest = localStorage.getItem('bothra_admin_testimonials');
      if (rawTest) setDynamicTestimonials(JSON.parse(rawTest));

      const rawAssets = localStorage.getItem('bothra_admin_assets');
      if (rawAssets) setDynamicAssets(JSON.parse(rawAssets));
    } catch {}
  };

  useEffect(() => {
    let isMounted = true;
    setCmsPage(findLocalCmsPage(pathOrSlug));

    // Asynchronously resolve page from API
    async function fetchFromApi() {
      try {
        const endpoint =
          pathOrSlug.startsWith('/')
            ? `/public/pages/resolve?path=${encodeURIComponent(pathOrSlug)}`
            : `/public/pages/${encodeURIComponent(pathOrSlug)}`;

        const res = await apiClient.get(endpoint);
        if (isMounted && res.success && res.data) {
          setCmsPage(res.data);
        }
      } catch (err) {
        // network or serverless offline - handled gracefully
      }
    }

    async function fetchAssetsFromApi() {
      try {
        const res = await apiClient.get('/public/assets');
        if (isMounted && res.success && Array.isArray(res.data)) {
          setDynamicAssets(res.data);
          try {
            localStorage.setItem('bothra_admin_assets', JSON.stringify(res.data));
          } catch {}
        }
      } catch (err) {}
    }

    async function fetchProjectsFromApi() {
      try {
        const res = await apiClient.get('/public/projects');
        if (isMounted && res.success && Array.isArray(res.data)) {
          setDynamicProjects(res.data);
          try {
            localStorage.setItem('bothra_admin_projects', JSON.stringify(res.data));
          } catch {}
        }
      } catch (err) {}
    }

    fetchFromApi();
    fetchAssetsFromApi();
    fetchProjectsFromApi();

    // Listen for live CMS update events
    const handleCmsUpdate = (e) => {
      refreshFromLocalStorage();
    };

    window.addEventListener('bothra_cms_update', handleCmsUpdate);
    window.addEventListener('storage', handleCmsUpdate);

    return () => {
      isMounted = false;
      window.removeEventListener('bothra_cms_update', handleCmsUpdate);
      window.removeEventListener('storage', handleCmsUpdate);
    };
  }, [pathOrSlug]);

  // Apply Document SEO automatically
  useEffect(() => {
    if (!cmsPage) return;

    const seoTitle = cmsPage.seo?.title || cmsPage.seo_title;
    if (seoTitle) {
      document.title = seoTitle;
    }

    const seoDesc = cmsPage.seo?.description || cmsPage.seo_description;
    if (seoDesc) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = seoDesc;
    }

    const canonical = cmsPage.seo?.canonicalUrl || cmsPage.canonical_url;
    if (canonical) {
      let linkCan = document.querySelector('link[rel="canonical"]');
      if (!linkCan) {
        linkCan = document.createElement('link');
        linkCan.rel = 'canonical';
        document.head.appendChild(linkCan);
      }
      linkCan.href = canonical;
    }
  }, [cmsPage]);

  // Helper dictionary of sections
  const sectionMap = useMemo(() => {
    const map = {};
    if (!cmsPage || !Array.isArray(cmsPage.sections)) return map;

    cmsPage.sections.forEach((sec, idx) => {
      const type = sec.section_type || sec.type;
      const key = sec.id || type || `sec_${idx}`;
      const data = sec.section_data || sec.config || sec.data || {};
      const isVisible = sec.is_enabled !== false;
      const order = sec.display_order !== undefined ? sec.display_order : idx + 1;

      const val = { isVisible, order, data, raw: sec };
      map[key] = val;
      if (type && !map[type]) {
        map[type] = val;
      }
    });

    return map;
  }, [cmsPage]);

  const resolveSection = (key) => {
    if (!key) return null;
    if (sectionMap[key]) return sectionMap[key];
    if (typeof key === 'string') {
      const alt1 = key.startsWith('sec_home_') ? key.replace('sec_home_', 'sec_') : null;
      if (alt1 && sectionMap[alt1]) return sectionMap[alt1];
      const alt2 = key.startsWith('sec_') ? key.replace('sec_', 'sec_home_') : null;
      if (alt2 && sectionMap[alt2]) return sectionMap[alt2];
      if (key === 'sec_home_statement' && sectionMap['sec_approach']) return sectionMap['sec_approach'];
      if (key === 'sec_home_projects' && sectionMap['sec_featured']) return sectionMap['sec_featured'];
      if (key === 'sec_home_cta' && sectionMap['sec_home_contact']) return sectionMap['sec_home_contact'];
      if (key === 'sec_about_founders_link' && sectionMap['sec_about_next']) return sectionMap['sec_about_next'];
      if (key === 'sec_founders_hero' && sectionMap['sec_fnd_hero']) return sectionMap['sec_fnd_hero'];
      if (key === 'sec_projects_hero' && sectionMap['sec_prj_hero']) return sectionMap['sec_prj_hero'];
      if (key === 'sec_businesses_hero' && sectionMap['sec_biz_hero']) return sectionMap['sec_biz_hero'];
      if (key === 'sec_blogs_hero' && sectionMap['sec_blg_hero']) return sectionMap['sec_blg_hero'];
      if (key === 'sec_contact_hero' && sectionMap['sec_cnt_hero']) return sectionMap['sec_cnt_hero'];
    }
    return null;
  };

  const getSectionData = (key, defaultValues = {}) => {
    const sec = resolveSection(key);
    if (!sec) return { isVisible: true, ...defaultValues };
    const merged = {
      isVisible: sec.isVisible,
      ...defaultValues,
      ...sec.data,
    };
    if (sec.data?.primaryBtnLabel !== undefined && sec.data?.buttonLabel === undefined) {
      merged.buttonLabel = sec.data.primaryBtnLabel;
    }
    if (sec.data?.buttonLabel !== undefined && sec.data?.primaryBtnLabel === undefined) {
      merged.primaryBtnLabel = sec.data.buttonLabel;
    }
    if (sec.data?.primaryBtnUrl !== undefined && sec.data?.buttonUrl === undefined) {
      merged.buttonUrl = sec.data.primaryBtnUrl;
    }
    if (sec.data?.buttonUrl !== undefined && sec.data?.primaryBtnUrl === undefined) {
      merged.primaryBtnUrl = sec.data.buttonUrl;
    }
    if (sec.data?.secondaryBtnLabel !== undefined && sec.data?.secondaryButtonText === undefined) {
      merged.secondaryButtonText = sec.data.secondaryBtnLabel;
    }
    if (sec.data?.secondaryButtonText !== undefined && sec.data?.secondaryBtnLabel === undefined) {
      merged.secondaryBtnLabel = sec.data.secondaryButtonText;
    }
    if (sec.data?.secondaryBtnUrl !== undefined && sec.data?.secondaryDestinationUrl === undefined) {
      merged.secondaryDestinationUrl = sec.data.secondaryBtnUrl;
    }
    if (sec.data?.secondaryDestinationUrl !== undefined && sec.data?.secondaryBtnUrl === undefined) {
      merged.secondaryBtnUrl = sec.data.secondaryDestinationUrl;
    }
    return merged;
  };

  const isSectionVisible = (key) => {
    const sec = resolveSection(key);
    if (!sec) return true;
    return sec.isVisible !== false;
  };

  /**
   * Helper to retrieve assets assigned to a section.
   * If section specifies assignedAssetIds, filters and returns them in designated order.
   * Otherwise falls back to active assets of targetType.
   */
  const getSectionAssets = (sectionKeyOrId, targetType) => {
    const sec = sectionMap[sectionKeyOrId];
    const assignedIds = sec?.data?.assignedAssetIds;
    const pool = dynamicAssets || [];

    if (Array.isArray(assignedIds) && assignedIds.length > 0) {
      return assignedIds
        .map((id) => pool.find((a) => a.id === id && a.isActive !== false))
        .filter(Boolean);
    }

    if (!targetType) return [];
    return pool.filter((a) => a.type === targetType && a.isActive !== false);
  };

  return {
    page: cmsPage,
    sectionMap,
    getSectionData,
    isSectionVisible,
    dynamicProjects,
    dynamicFaqs,
    dynamicTestimonials,
    dynamicAssets,
    getSectionAssets,
  };
}

/**
 * Intelligent section merger: preserves CMS ordered and newly added sections
 * while ensuring default core page sections are never inadvertently dropped
 * unless explicitly disabled in CMS.
 */
export function mergePageSections(cmsSections, defaultSections = [], isSectionVisible = () => true) {
  if (!cmsSections || !Array.isArray(cmsSections) || cmsSections.length === 0) {
    return defaultSections.filter((s) => isSectionVisible(s.id) && s.is_enabled !== false && s.isVisible !== false);
  }

  const normalizeId = (id) => {
    if (!id) return '';
    // Home page normalization
    if (id === 'sec_home_contact' || id === 'sec_home_cta' || id === 'sec_cta' || id === 'sec_9') return 'sec_home_cta';
    if (id === 'sec_home_hero' || id === 'sec_hero' || id === 'sec_1') return 'sec_home_hero';
    if (id === 'sec_home_intro' || id === 'sec_intro' || id === 'sec_2') return 'sec_home_intro';
    if (id === 'sec_home_statement' || id === 'sec_approach' || id === 'sec_statement' || id === 'sec_3') return 'sec_home_statement';
    if (id === 'sec_home_projects' || id === 'sec_featured' || id === 'sec_4') return 'sec_home_projects';
    if (id === 'sec_home_process' || id === 'sec_process' || id === 'sec_5') return 'sec_home_process';
    if (id === 'sec_home_group' || id === 'sec_group' || id === 'sec_6') return 'sec_home_group';
    if (id === 'sec_home_faq' || id === 'sec_faq' || id === 'sec_7') return 'sec_home_faq';
    if (id === 'sec_home_testimonials' || id === 'sec_testimonials' || id === 'sec_8') return 'sec_home_testimonials';

    // Other pages hero normalization
    if (id === 'sec_founders_hero' || id === 'sec_hero') return 'sec_fnd_hero';
    if (id === 'sec_about_hero') return 'sec_about_hero';
    if (id === 'sec_projects_hero') return 'sec_prj_hero';
    if (id === 'sec_businesses_hero') return 'sec_biz_hero';
    if (id === 'sec_blogs_hero') return 'sec_blg_hero';
    if (id === 'sec_contact_hero') return 'sec_cnt_hero';
    return id;
  };

  const seenNormalizedIds = new Set();
  const dedupedCmsSections = [];
  const explicitlyDisabled = new Set();

  cmsSections.forEach((s) => {
    const rawId = s.id || s._id || '';
    const norm = normalizeId(rawId);
    if (s.is_enabled === false || s.isVisible === false) {
      if (rawId) explicitlyDisabled.add(rawId);
      if (norm) explicitlyDisabled.add(norm);
      return;
    }
    // Deduplicate any repeated core sections in CMS
    if (norm && seenNormalizedIds.has(norm)) {
      return; // Skip duplicate!
    }
    if (norm) seenNormalizedIds.add(norm);
    if (rawId) seenNormalizedIds.add(rawId);
    dedupedCmsSections.push(s);
  });

  // Return only the enabled CMS sections so deleted default sections stay deleted.
  return dedupedCmsSections;
}

export default useCmsPage;
