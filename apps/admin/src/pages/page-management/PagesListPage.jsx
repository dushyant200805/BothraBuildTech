import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  FileText,
  Search,
  ExternalLink,
  Save,
  CheckCircle2,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Image as ImageIcon,
  Layers,
  Globe,
  Settings,
  Sparkles,
  RotateCcw,
  Building2,
  MessageSquareQuote,
  HelpCircle,
  Users,
  Briefcase,
  AlertTriangle,
  ArrowRight,
  History,
  Undo2,
  Redo2,
  Split,
  ChevronRight,
  Boxes,
  Send,
  GripVertical,
} from 'lucide-react';
import ImageFieldControl from '../../components/ui/ImageFieldControl';
import pagesService from '../../services/pagesService';
import assetsService from '../../services/assetsService';
import { projectsService } from '../../services/contentService';
import { SEED_PAGES, SEED_FALLBACK } from '../../services/fallbackData';
import MediaPickerModal from '../../components/ui/MediaPickerModal';
import SectionSelectorModal from '../../components/cms/SectionSelectorModal';
import AssetSelectorModal from '../../components/cms/AssetSelectorModal';
import ImageHistoryModal from '../../components/history/ImageHistoryModal';
import { getPublicWebsiteUrl, resolveImageUrl } from '../../utils/url';

const DEFAULT_HOME_SECTION_COPY = {
  sec_hero: {
    description: 'Thoughtful places begin with a clear vision. Discover the next chapter of Bothra Buildtech.',
    buttonLabel: 'Explore projects',
    buttonUrl: '/projects',
  },
  sec_home_hero: {
    description: 'Thoughtful places begin with a clear vision. Discover the next chapter of Bothra Buildtech.',
    buttonLabel: 'Explore projects',
    buttonUrl: '/projects',
  },
  sec_intro: {
    description: 'Bothra Buildtech is a construction and real-estate development brand. Company history, capabilities and project information will be added here once approved details are available.',
    buttonLabel: 'Discover more',
    buttonUrl: '/about-us',
  },
  sec_home_intro: {
    description: 'Bothra Buildtech is a construction and real-estate development brand. Company history, capabilities and project information will be added here once approved details are available.',
    buttonLabel: 'Discover more',
    buttonUrl: '/about-us',
  },
  sec_approach: {
    description: 'We believe the built environment should feel considered at every scale. Our specific approach and services are being confirmed.',
  },
  sec_home_statement: {
    description: 'We believe the built environment should feel considered at every scale. Our specific approach and services are being confirmed.',
  },
  sec_featured: {
    description: 'A look across completed, ongoing and upcoming developments. Project details are being verified before final publication.',
    buttonLabel: 'View all projects',
    buttonUrl: '/projects',
  },
  sec_home_projects: {
    description: 'A look across completed, ongoing and upcoming developments. Project details are being verified before final publication.',
    buttonLabel: 'View all projects',
    buttonUrl: '/projects',
  },
  sec_process: {
    description: 'A clear framework helps every decision feel connected. Company-specific processes are pending approval.',
  },
  sec_home_process: {
    description: 'A clear framework helps every decision feel connected. Company-specific processes are pending approval.',
  },
  sec_group: {
    description: 'The following names and official references were supplied for review. Their relationship to Bothra Buildtech has not been confirmed.',
    buttonLabel: 'View all business references',
    buttonUrl: '/other-businesses',
  },
  sec_home_group: {
    description: 'The following names and official references were supplied for review. Their relationship to Bothra Buildtech has not been confirmed.',
    buttonLabel: 'View all business references',
    buttonUrl: '/other-businesses',
  },
  sec_testimonials: {
    description: 'Shared with permission.',
  },
  sec_home_testimonials: {
    description: 'Shared with permission.',
  },
  sec_cta: {
    description: 'For project or company inquiries, reach out to our team.',
    buttonLabel: 'Contact us',
    buttonUrl: '/contact',
  },
  sec_home_cta: {
    description: 'For project or company inquiries, reach out to our team.',
    buttonLabel: 'Contact us',
    buttonUrl: '/contact',
  },
};

function normalizeSection(s) {
  return {
    ...s,
    section_type: s.section_type || s.type || 'section',
    section_data: s.section_data || s.data || {},
    is_enabled: s.is_enabled !== undefined ? s.is_enabled : (s.isVisible !== undefined ? s.isVisible : true),
    display_order: s.display_order || s.order || 0,
    label: s.label || '',
  };
}

function normalizePage(p) {
  if (!p || !Array.isArray(p.sections)) return p;
  const filtered = p.sections.filter((s) => {
    const id = String(s.id || '').toLowerCase();
    const type = String(s.section_type || s.type || '').toLowerCase();
    const heading = String((s.data || s.section_data || {}).heading || '').toLowerCase();
    return (
      id !== 'sec_home_faq' &&
      id !== 'sec_faq' &&
      type !== 'faq' &&
      !(type === 'statistics' && heading.includes('our impact in numbers')) &&
      !(type === 'stats' && heading.includes('our impact in numbers'))
    );
  });
  return { ...p, sections: filtered.map(normalizeSection) };
}

const ensureLegalDefaultSections = (page) => {
  if (!page || (Array.isArray(page.sections) && page.sections.length > 0)) return page;
  const isPrivacy = page.slug === 'privacy-policy' || page.id === 'pg_privacy';
  const isTerms = page.slug === 'terms-of-use' || page.id === 'pg_terms';
  if (!isPrivacy && !isTerms) return page;
  return {
    ...page,
    sections: [
      {
        id: isPrivacy ? 'sec_privacy_hero' : 'sec_terms_hero',
        section_type: 'hero',
        label: 'Hero Section',
        is_enabled: true,
        display_order: 1,
        section_data: {
          heading: isPrivacy ? 'Privacy Policy.' : 'Terms of Use.',
          subheading: 'Legal Information',
          description: isPrivacy
            ? 'How Bothra Buildtech collects, uses, and protects your information.'
            : 'Terms and conditions governing the use of the Bothra Buildtech website.',
          imageUrl: '/dark-office-tower.jpg',
        },
      },
      {
        id: isPrivacy ? 'sec_privacy_body' : 'sec_terms_body',
        section_type: 'rich_text',
        label: isPrivacy ? 'Privacy Policy Content' : 'Terms & Conditions Content',
        is_enabled: true,
        display_order: 2,
        section_data: {
          heading: isPrivacy ? 'Privacy Policy' : 'Terms & Conditions',
          subheading: 'Legal Information',
          description: isPrivacy
            ? '### 1. Information We Collect\nWe collect information you provide directly through our inquiry forms, including your name, email address, phone number, and project requirements.\n\n### 2. How We Use Information\n- Respond to project, partnership, and general inquiries\n- Provide architectural, engineering, and development updates\n- Improve website performance and user experience\n\n### 3. Data Security & Contact\nWe implement appropriate technical and organizational measures to safeguard your information. For privacy-related questions, contact us at supportbothrabuildtech@gmail.com.'
            : '### 1. Acceptance of Terms\nBy accessing and using the Bothra Buildtech website, you agree to comply with these Terms & Conditions and all applicable laws.\n\n### 2. Intellectual Property\nAll architectural renders, project descriptions, trademarks, and brand assets displayed on this website belong to Bothra Group / Bothra Buildtech and may not be reproduced without prior written permission.\n\n### 3. Project Information & Liability\nProject specifications, timelines, and visual representations are for informational purposes and subject to final contractual agreements. For inquiries, contact supportbothrabuildtech@gmail.com.',
        },
      },
    ],
  };
};

// Helper to compute structured diffs between two page snapshots
function computePageDiff(oldPage, newPage) {
  const changes = [];
  if (!oldPage || !newPage) return { summary: 'Page snapshot saved', changes: [] };

  // SEO changes
  if (oldPage.seo?.title !== newPage.seo?.title) {
    changes.push({
      field: 'SEO Title',
      changeType: 'modified',
      previousValue: oldPage.seo?.title,
      newValue: newPage.seo?.title,
      details: 'Updated SEO meta title',
    });
  }
  if (oldPage.seo?.description !== newPage.seo?.description) {
    changes.push({
      field: 'SEO Description',
      changeType: 'modified',
      previousValue: oldPage.seo?.description,
      newValue: newPage.seo?.description,
      details: 'Updated SEO meta description',
    });
  }
  if (oldPage.seo?.ogImage !== newPage.seo?.ogImage) {
    changes.push({
      field: 'SEO Social Image',
      changeType: 'image',
      previousValue: oldPage.seo?.ogImage,
      newValue: newPage.seo?.ogImage,
      details: 'Replaced Open Graph share image',
    });
  }

  // Section level changes
  const oldSecs = oldPage.sections || [];
  const newSecs = newPage.sections || [];

  if (oldSecs.length !== newSecs.length) {
    changes.push({
      field: 'Sections Count',
      changeType: newSecs.length > oldSecs.length ? 'added' : 'removed',
      details: `${Math.abs(newSecs.length - oldSecs.length)} section(s) ${newSecs.length > oldSecs.length ? 'added' : 'removed'}`,
    });
  }

  newSecs.forEach((ns, idx) => {
    const os = oldSecs.find((s) => s.id === ns.id) || oldSecs[idx];
    const secName = ns.label || ns.section_type || `Section ${idx + 1}`;

    if (!os) {
      changes.push({
        field: `${secName} Added`,
        changeType: 'added',
        details: `Added new ${ns.section_type} section`,
        sectionId: ns.id,
      });
      return;
    }

    if (os.is_enabled !== ns.is_enabled) {
      changes.push({
        field: `${secName} Visibility`,
        changeType: 'visibility',
        details: ns.is_enabled !== false ? 'Section enabled' : 'Section hidden',
        sectionId: ns.id,
      });
    }

    const od = os.section_data || {};
    const nd = ns.section_data || {};

    ['heading', 'subheading', 'description', 'content', 'title', 'subtitle'].forEach((f) => {
      if (od[f] !== nd[f] && (od[f] !== undefined || nd[f] !== undefined)) {
        changes.push({
          field: `${secName} ${f}`,
          changeType: 'text',
          previousValue: od[f] || '(empty)',
          newValue: nd[f] || '(empty)',
          details: `Updated ${f}`,
          sectionId: ns.id,
        });
      }
    });

    ['imageUrl', 'backgroundImage', 'secondaryImageUrl'].forEach((f) => {
      if (od[f] !== nd[f] && (od[f] || nd[f])) {
        changes.push({
          field: `${secName} Image`,
          changeType: 'image',
          previousValue: od[f] || '(none)',
          newValue: nd[f] || '(none)',
          details: `Replaced image asset`,
          sectionId: ns.id,
        });
      }
    });

    ['buttonLabel', 'buttonUrl', 'primaryBtnLabel', 'primaryBtnUrl', 'secondaryBtnLabel', 'secondaryBtnUrl'].forEach((f) => {
      if (od[f] !== nd[f] && (od[f] !== undefined || nd[f] !== undefined)) {
        changes.push({
          field: `${secName} Button (${f})`,
          changeType: 'link',
          previousValue: od[f] || '(none)',
          newValue: nd[f] || '(none)',
          details: `Updated button or destination URL`,
          sectionId: ns.id,
        });
      }
    });
  });

  const summary = changes.length > 0
    ? changes.slice(0, 3).map((c) => c.details || c.field).join('; ') + (changes.length > 3 ? ` (+${changes.length - 3} more)` : '')
    : 'Page content revised';

  return { summary, changes };
}

function stableEqual(a, b) {
  if (a === b) return true;
  if (a == null && b == null) return true;
  if (typeof a !== typeof b) return false;
  if (typeof a !== 'object') return false;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

const IMAGE_FIELD_KEYS = new Set([
  'image',
  'imageUrl',
  'backgroundImage',
  'secondaryImageUrl',
  'ogImage',
  'logo',
  'logos',
  'bannerImage',
]);

function computeGranularPagePatch(basePage, currentPage) {
  const empty = {
    hasChanges: false,
    changedCount: 0,
    dirtyItems: [],
    dirtySectionIds: new Set(),
    dirtyTabCounts: { content: 0, sections: 0, media: 0, seo: 0, settings: 0 },
    patchPayload: { fields: {} },
  };
  if (!basePage || !currentPage) return empty;

  const dirtyItems = [];
  const dirtySectionIds = new Set();
  const dirtyTabCounts = { content: 0, sections: 0, media: 0, seo: 0, settings: 0 };
  const patchPayload = {};

  const trackedTopFields = [
    { key: 'title', label: 'Page Title', tab: 'settings' },
    { key: 'slug', label: 'URL Slug', tab: 'settings' },
    { key: 'path', label: 'Route Path', tab: 'settings' },
    { key: 'status', label: 'Publish Status', tab: 'settings' },
    { key: 'evenBgColor', label: 'Even Section Background Color', tab: 'sections' },
    { key: 'oddBgColor', label: 'Odd Section Background Color', tab: 'sections' },
  ];
  const fieldsPatch = {};
  for (const { key, label, tab } of trackedTopFields) {
    if (!stableEqual(basePage[key] ?? '', currentPage[key] ?? '')) {
      fieldsPatch[key] = currentPage[key];
      dirtyItems.push({ id: `field_${key}`, tab, label: `Page → ${label}` });
      dirtyTabCounts[tab] += 1;
    }
  }
  if (Object.keys(fieldsPatch).length > 0) {
    patchPayload.fields = fieldsPatch;
  }

  const baseSeo = basePage.seo || {};
  const currSeo = currentPage.seo || {};
  const seoKeys = new Set([...Object.keys(baseSeo), ...Object.keys(currSeo)]);
  const seoPatch = {};
  for (const k of seoKeys) {
    if (!stableEqual(baseSeo[k], currSeo[k])) {
      seoPatch[k] = currSeo[k];
      const tab = k === 'ogImage' ? 'media' : 'seo';
      dirtyItems.push({ id: `seo_${k}`, tab, label: `SEO → ${k}` });
      dirtyTabCounts[tab] += 1;
    }
  }
  if (Object.keys(seoPatch).length > 0) {
    patchPayload.seo = seoPatch;
  }

  const baseSettings = basePage.settings || {};
  const currSettings = currentPage.settings || {};
  const settingKeys = new Set([...Object.keys(baseSettings), ...Object.keys(currSettings)]);
  const settingsPatch = {};
  for (const k of settingKeys) {
    if (!stableEqual(baseSettings[k], currSettings[k])) {
      settingsPatch[k] = currSettings[k];
      dirtyItems.push({ id: `settings_${k}`, tab: 'settings', label: `Settings → ${k}` });
      dirtyTabCounts.settings += 1;
    }
  }
  if (Object.keys(settingsPatch).length > 0) {
    patchPayload.settings = settingsPatch;
  }

  const baseSecs = Array.isArray(basePage.sections) ? basePage.sections : [];
  const currSecs = Array.isArray(currentPage.sections) ? currentPage.sections : [];
  const baseById = new Map(baseSecs.map((s) => [String(s.id || s._id || ''), s]));
  const currById = new Map(currSecs.map((s) => [String(s.id || s._id || ''), s]));

  const removedSectionIds = [];
  for (const bs of baseSecs) {
    const id = String(bs.id || bs._id || '');
    if (id && !currById.has(id)) {
      removedSectionIds.push(id);
      dirtyItems.push({
        id: `rm_${id}`,
        tab: 'sections',
        sectionId: id,
        label: `Removed section "${bs.label || bs.section_type || id}"`,
      });
      dirtyTabCounts.sections += 1;
    }
  }
  if (removedSectionIds.length > 0) {
    patchPayload.removedSectionIds = removedSectionIds;
  }

  const addedSections = [];
  const sectionPatches = {};

  for (const cs of currSecs) {
    const id = String(cs.id || cs._id || '');
    const bs = baseById.get(id);
    const secLabel = cs.label || cs.section_data?.heading || cs.section_type || id;

    if (!bs) {
      addedSections.push(cs);
      dirtySectionIds.add(id);
      dirtyItems.push({
        id: `add_${id}`,
        tab: 'sections',
        sectionId: id,
        label: `Added section "${secLabel}"`,
      });
      dirtyTabCounts.sections += 1;
      continue;
    }

    const secPatch = {};
    if (!stableEqual(bs.label, cs.label)) {
      secPatch.label = cs.label;
      dirtySectionIds.add(id);
      dirtyItems.push({ id: `sec_${id}_label`, tab: 'sections', sectionId: id, label: `${secLabel} → Label` });
      dirtyTabCounts.sections += 1;
    }
    if ((bs.is_enabled !== false) !== (cs.is_enabled !== false)) {
      secPatch.is_enabled = cs.is_enabled !== false;
      dirtySectionIds.add(id);
      dirtyItems.push({
        id: `sec_${id}_vis`,
        tab: 'sections',
        sectionId: id,
        label: `${secLabel} → ${secPatch.is_enabled ? 'Visible' : 'Hidden'}`,
      });
      dirtyTabCounts.sections += 1;
    }

    const bData = bs.section_data || bs.data || {};
    const cData = cs.section_data || cs.data || {};
    const dataKeys = new Set([...Object.keys(bData), ...Object.keys(cData)]);
    const dataPatch = {};
    for (const dk of dataKeys) {
      if (!stableEqual(bData[dk], cData[dk])) {
        dataPatch[dk] = cData[dk];
        dirtySectionIds.add(id);
        const tab = IMAGE_FIELD_KEYS.has(dk) ? 'media' : 'sections';
        dirtyItems.push({
          id: `sec_${id}_${dk}`,
          tab,
          sectionId: id,
          label: `${secLabel} → ${dk}`,
        });
        dirtyTabCounts[tab] += 1;
      }
    }
    if (Object.keys(dataPatch).length > 0) {
      secPatch.section_data = dataPatch;
    }
    if (Object.keys(secPatch).length > 0) {
      sectionPatches[id] = secPatch;
    }
  }

  if (addedSections.length > 0) {
    patchPayload.addedSections = addedSections;
  }
  if (Object.keys(sectionPatches).length > 0) {
    patchPayload.sectionPatches = sectionPatches;
  }

  const baseOrderIds = baseSecs.map((s) => String(s.id || s._id || ''));
  const currOrderIds = currSecs.map((s) => String(s.id || s._id || ''));
  if (!stableEqual(baseOrderIds, currOrderIds)) {
    patchPayload.sectionsOrder = currOrderIds;
    if (addedSections.length === 0 && removedSectionIds.length === 0) {
      dirtyItems.push({ id: 'sec_order', tab: 'sections', label: 'Sections → Display Order' });
      dirtyTabCounts.sections += 1;
    }
  }

  const changedCount = dirtyItems.length;
  return {
    hasChanges: changedCount > 0,
    changedCount,
    dirtyItems,
    dirtySectionIds,
    dirtyTabCounts,
    patchPayload,
  };
}

export default function PagesListPage() {
  const { pageSlug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedParam = searchParams.get('selected');

  const [pages, setPages] = useState([]);
  const [selectedPageId, setSelectedPageId] = useState('pg_home');
  const [activeTab, setActiveTab] = useState('content'); // 'content', 'sections', 'media', 'seo', 'settings', 'history'
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const DEFAULT_BUSINESS_CARDS = [
    {
      slug: 'bothra-international',
      name: 'Bothra International',
      category: 'International trade',
      location: 'Global Trade',
      description: 'Specializing in global procurement, mineral trading, and diversified cross-border supply chain operations.',
      website: 'https://www.bothrainternational.com/',
      heroImage: '/office-glass-facade-blue.jpg',
    },
    {
      slug: 'bothra-tea-company',
      name: 'Bothra Tea Company',
      category: 'Agro & Tea',
      location: 'Assam & Bengal',
      description: 'Cultivating premium orthodox and CTC tea leaves across lush highland plantations with sustainable processing.',
      website: '',
      heroImage: '/tea-plantation-fields.jpg',
    },
    {
      slug: 'bodhi-international-school',
      name: 'Bodhi International School',
      category: 'Education',
      location: 'Jodhpur',
      description: 'An accredited international day-cum-boarding campus fostering holistic academic, sporting and cultural excellence.',
      website: 'https://www.bodhijodhpur.com/',
      heroImage: '/school-campus-low-rise.jpg',
    },
  ];

  // Expanded section indices for accordion view
  const [expandedSections, setExpandedSections] = useState({ 0: true });
  const [draggedLegacyIdx, setDraggedLegacyIdx] = useState(null);
  const [draggedSectionIdx, setDraggedSectionIdx] = useState(null);

  // Centralized Reusable Assets Cache & Section Assignment State
  const [allAssets, setAllAssets] = useState([]);
  const [founderForm, setFounderForm] = useState({
    open: false,
    id: null,
    name: '',
    role: '',
    biography: '',
    image: '/owner-1.jpg',
    saving: false,
  });
  const [assetSelectorConfig, setAssetSelectorConfig] = useState({
    isOpen: false,
    sectionIdx: null,
    sectionTitle: '',
    assetType: 'project',
    assignedIds: [],
  });

  // Active page draft state & baseline for diffs
  const [activePage, setActivePage] = useState(null);
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState(null);

  const dirtyState = useMemo(
    () => computeGranularPagePatch(lastSavedSnapshot, activePage),
    [lastSavedSnapshot, activePage]
  );

  // In-Editor Undo / Redo history stack
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  // Version History & Rollback States
  const [versions, setVersions] = useState([]);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);
  const [selectedComparisonVersion, setSelectedComparisonVersion] = useState(null);
  const [isRestoreConfirmOpen, setIsRestoreConfirmOpen] = useState(false);
  const [selectedVersionForRestore, setSelectedVersionForRestore] = useState(null);

  // Image History State
  const [isImageHistoryOpen, setIsImageHistoryOpen] = useState(false);
  const [imageHistoryConfig, setImageHistoryConfig] = useState({ section: null, field: null, currentValue: '' });

  // Media Picker & Section Selector Modals
  const [mediaPickerConfig, setMediaPickerConfig] = useState({ isOpen: false, targetField: null, sectionIdx: null });
  const [showSectionSelector, setShowSectionSelector] = useState(false);

  // Initial load
  useEffect(() => {
    loadAllData();
  }, []);

  // Re-fetch when projects are updated elsewhere (e.g. ProjectsManagerPage)
  useEffect(() => {
    const handler = (e) => {
      if (e.detail?.key === 'projects') loadAllData();
    };
    window.addEventListener('bothra_cms_update', handler);
    return () => window.removeEventListener('bothra_cms_update', handler);
  }, []);

  // Determine current slug from route params or pathname
  const currentRouteSlug = useMemo(() => {
    if (pageSlug) return pageSlug.toLowerCase();
    const path = location.pathname.replace(/^\/pages\/?/, '').replace(/^\//, '').toLowerCase();
    if (path) return path;
    if (selectedParam) return selectedParam.toLowerCase();
    return 'home';
  }, [pageSlug, location.pathname, selectedParam]);

  // Sync selected page whenever currentRouteSlug changes or pages load
  useEffect(() => {
    if (!pages || pages.length === 0) return;

    const matched = findMatchingPage(currentRouteSlug, pages);
    if (matched && matched.id !== activePage?.id) {
      setSelectedPageId(matched.id);
      const deepClone = ensureLegalDefaultSections(JSON.parse(JSON.stringify(matched)));
      setActivePage(deepClone);
      setLastSavedSnapshot(JSON.parse(JSON.stringify(deepClone)));
      setUndoStack([]);
      setRedoStack([]);
      setExpandedSections({ 0: true });
      loadVersions(matched.id);
    }
  }, [currentRouteSlug, pages, activePage?.id]);

  const findMatchingPage = (slugOrId, list) => {
    if (!slugOrId || !list || list.length === 0) return list[0];
    const s = slugOrId.toLowerCase().replace(/^\//, '');
    if (s === 'services') return list[0];
    return (
      list.find(
        (p) =>
          p.id?.toLowerCase() === s ||
          p.slug?.toLowerCase() === s ||
          p.path?.toLowerCase().replace(/^\//, '') === s ||
          (s === 'home' && (p.slug === 'home' || p.path === '/' || p.id === 'pg_home')) ||
          (s === 'insights' && (p.slug === 'blogs' || p.id === 'pg_blogs')) ||
          (s === 'our-story' && (p.slug === 'founders' || p.id === 'pg_founders')) ||
          (s === 'about-us' && (p.slug === 'founders' || p.id === 'pg_founders')) ||
          (s === 'founders' && (p.slug === 'founders' || p.id === 'pg_founders')) ||
          (s === 'funders' && (p.slug === 'founders' || p.id === 'pg_founders'))
      ) || list[0]
    );
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      // Load pages first so the editor opens immediately without waiting on heavy project payloads
      const assetsPromise = Promise.all([
        assetsService.getAssets().catch(() => ({ success: false, data: [] })),
        projectsService.getProjects().catch(() => ({ success: false, data: [] })),
      ]);

      const pagesRes = await pagesService.getPages({ per_page: 50 });

      const apiPages =
        pagesRes.success && Array.isArray(pagesRes.data) ? pagesRes.data : [];
      const existingKeys = new Set(
        apiPages.flatMap((p) => [p.id, p.slug, p.path].filter(Boolean).map((v) => String(v).toLowerCase()))
      );
      const missingSeeds = SEED_PAGES.filter(
        (sp) =>
          ![sp.id, sp.slug, sp.path]
            .filter(Boolean)
            .some((v) => existingKeys.has(String(v).toLowerCase()))
      );
      const rawPages = [...apiPages, ...missingSeeds];
      const loadedPagesRaw = rawPages
        .filter((p) => p.id !== 'pg_services' && p.slug !== 'services' && p.path !== '/services')
        .map(normalizePage);
      const aboutPageObj = loadedPagesRaw.find((p) => p.id === 'pg_about' || p.slug === 'about-us');
      const seedAboutObj = SEED_PAGES.find((sp) => sp.id === 'pg_about');
      const loadedPages = loadedPagesRaw.map((p) => {
        if (p.id === 'pg_founders' || p.slug === 'founders') {
          const currentSecs = p.sections || [];
          const hasAnyAboutSec = currentSecs.some((s) => String(s.id || '').startsWith('sec_about_'));
          let nextSections = currentSecs;
          if (!hasAnyAboutSec) {
            const sourceAboutSecs = [
              ...(aboutPageObj?.sections || []),
              ...(seedAboutObj?.sections || []),
            ];
            const existingSecIds = new Set(currentSecs.map((s) => s.id));
            const seenExtra = new Set();
            const extraAboutSections = sourceAboutSecs.filter((s) => {
              if (!s?.id || existingSecIds.has(s.id) || seenExtra.has(s.id)) return false;
              if (['sec_about_hero', 'sec_about_vision', 'sec_about_next', 'sec_about_founders_link'].includes(s.id)) {
                return false;
              }
              seenExtra.add(s.id);
              return true;
            });
            if (extraAboutSections.length > 0) {
              nextSections = [...currentSecs, ...extraAboutSections];
            }
          }
          if (!nextSections.some((s) => s.id === 'sec_about_legacy' || s.section_type === 'family_legacy')) {
            const legacySeedSection = {
              id: 'sec_about_legacy',
              section_type: 'family_legacy',
              label: 'Our Family Legacy',
              is_enabled: true,
              section_data: {
                subheading: 'About our history',
                heading: 'Our Family Legacy',
                description: 'A multi-generational journey of entrepreneurship, disciplined execution, and lasting value.',
                entries: [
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
                ],
              },
              data: {},
            };
            legacySeedSection.data = { ...legacySeedSection.section_data };
            const gridIdx = nextSections.findIndex((s) => s.id === 'sec_fnd_grid' || s.section_type === 'founders');
            if (gridIdx !== -1) {
              nextSections = [
                ...nextSections.slice(0, gridIdx + 1),
                legacySeedSection,
                ...nextSections.slice(gridIdx + 1),
              ];
            } else {
              nextSections = [...nextSections, legacySeedSection];
            }
          }
          return {
            ...p,
            title: 'About Us',
            sections: nextSections.map((s, idx) => ({
              ...s,
              display_order: idx + 1,
              order: idx + 1,
            })),
          };
        }
        return p;
      });
      setPages(loadedPages);

      const matched = findMatchingPage(currentRouteSlug, loadedPages);
      if (matched) {
        setSelectedPageId(matched.id);
        const clone = ensureLegalDefaultSections(JSON.parse(JSON.stringify(matched)));
        setActivePage(clone);
        setLastSavedSnapshot(JSON.parse(JSON.stringify(clone)));
        setUndoStack([]);
        setRedoStack([]);
        loadVersions(matched.id);
      }
      setLoading(false);

      // Clean cached localStorage if it contains pg_services or sec_home_logos
      if (typeof window !== 'undefined') {
        try {
          const cached = localStorage.getItem('bothra_admin_pages');
          if (cached && (cached.includes('pg_services') || cached.includes('"services"') || cached.includes('sec_home_logos'))) {
            const parsed = JSON.parse(cached);
            const filtered = parsed
              .filter((p) => p.id !== 'pg_services' && p.slug !== 'services' && p.path !== '/services')
              .map((p) => {
                if (p.id === 'pg_home' && Array.isArray(p.sections)) {
                  return { ...p, sections: p.sections.filter((s) => s.id !== 'sec_home_logos' && s.section_type !== 'logo_showcase') };
                }
                return p;
              });
            localStorage.setItem('bothra_admin_pages', JSON.stringify(filtered));
          }
        } catch {}
      }

      // Resolve assets & projects in the background
      const [assetsRes, projectsRes] = await assetsPromise;
      const baseAssets =
        (assetsRes.success && assetsRes.data && assetsRes.data.length > 0
          ? assetsRes.data
          : (SEED_FALLBACK.assets || [])).filter((a) => a.type !== 'stat');
      const rawProjects = Array.isArray(projectsRes?.data?.data)
        ? projectsRes.data.data
        : Array.isArray(projectsRes?.data)
          ? projectsRes.data
          : (projectsRes?.data?.projects || []);
      const normalizedProjects = rawProjects.map((p) => ({
        ...p,
        id: p.id || p._id || p.slug,
        type: 'project',
        title: p.name || p.title || 'Untitled Project',
        subtitle: p.category || p.location || p.status || '',
        description: p.description || p.scope || '',
        image: p.image || p.featured_image || p.featuredImage || p.coverImage || '/architecture-white-tower.jpg',
        isActive: p.isActive !== false && p.status !== 'archived',
      }));
      const seenIds = new Set(normalizedProjects.map((p) => p.id));
      const loadedAssets = [
        ...normalizedProjects,
        ...baseAssets.filter((a) => !seenIds.has(a.id)),
      ];
      setAllAssets(loadedAssets);
    } catch (err) {
      console.error('Failed to load CMS data:', err);
      setPages(SEED_PAGES);
      setAllAssets((SEED_FALLBACK.assets || []).filter((a) => a.type !== 'stat'));
      const matched = findMatchingPage(currentRouteSlug, SEED_PAGES);
      if (matched) {
        setSelectedPageId(matched.id);
        setActivePage(JSON.parse(JSON.stringify(matched)));
        setLastSavedSnapshot(JSON.parse(JSON.stringify(matched)));
        loadVersions(matched.id);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadVersions = async (pageId) => {
    if (!pageId) return;
    setVersionsLoading(true);
    try {
      const res = await pagesService.getVersions(pageId);
      if (res.success && res.data) {
        setVersions(res.data);
      } else {
        setVersions([]);
      }
    } catch (err) {
      console.error('Failed to load version history:', err);
      setVersions([]);
    } finally {
      setVersionsLoading(false);
    }
  };

  const selectPage = (page) => {
    setSelectedPageId(page.id);
    const clone = ensureLegalDefaultSections(JSON.parse(JSON.stringify(page)));
    setActivePage(clone);
    setLastSavedSnapshot(JSON.parse(JSON.stringify(page)));
    setUndoStack([]);
    setRedoStack([]);
    setExpandedSections({ 0: true });
    loadVersions(page.id);

    // Sync URL
    const targetSlug = page.slug === 'home' ? 'home' : page.slug;
    navigate(`/pages/${targetSlug}`);
  };

  // State Mutator with In-Editor Undo / Redo tracking
  const mutateActivePage = (updater) => {
    if (!activePage) return;
    const currentStateCopy = JSON.parse(JSON.stringify(activePage));
    const nextState = typeof updater === 'function' ? updater(activePage) : updater;

    setUndoStack((prev) => [...prev.slice(-40), currentStateCopy]);
    setRedoStack([]);
    setActivePage(nextState);
  };

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0 || !activePage) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [...prev, JSON.parse(JSON.stringify(activePage))]);
    setUndoStack((prev) => prev.slice(0, -1));
    setActivePage(previous);
    setStatusMessage({ type: 'info', text: 'Undid last change (Ctrl+Z)' });
    setTimeout(() => setStatusMessage(null), 2000);
  }, [undoStack, activePage]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0 || !activePage) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [...prev, JSON.parse(JSON.stringify(activePage))]);
    setRedoStack((prev) => prev.slice(0, -1));
    setActivePage(next);
    setStatusMessage({ type: 'info', text: 'Redid change (Ctrl+Y)' });
    setTimeout(() => setStatusMessage(null), 2000);
  }, [redoStack, activePage]);

  // Keyboard shortcut listener for Ctrl+Z and Ctrl+Y
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't intercept if user is typing in a textarea or input, unless Ctrl key is pressed
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // Section Management Handlers
  const toggleSectionExpand = (index) => {
    setExpandedSections((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const handleSectionFieldChange = (index, field, value) => {
    if (!activePage) return;
    mutateActivePage((prev) => {
      const updated = JSON.parse(JSON.stringify(prev));
      const sec = updated.sections[index];
      if (!sec) return prev;
      if (!sec.section_data) sec.section_data = {};
      sec.section_data[field] = value;
      if (field === 'description' && sec.section_data.content !== undefined) {
        sec.section_data.content = value;
      } else if (field === 'content' && sec.section_data.description !== undefined) {
        sec.section_data.description = value;
      } else if (field === 'buttonLabel' || field === 'primaryBtnLabel') {
        sec.section_data.buttonLabel = value;
        sec.section_data.primaryBtnLabel = value;
      } else if (field === 'buttonUrl' || field === 'primaryBtnUrl') {
        sec.section_data.buttonUrl = value;
        sec.section_data.primaryBtnUrl = value;
      } else if (field === 'secondaryBtnLabel' || field === 'secondaryButtonText') {
        sec.section_data.secondaryBtnLabel = value;
        sec.section_data.secondaryButtonText = value;
      } else if (field === 'secondaryBtnUrl' || field === 'secondaryDestinationUrl') {
        sec.section_data.secondaryBtnUrl = value;
        sec.section_data.secondaryDestinationUrl = value;
      }
      return updated;
    });
  };

  const handleToggleSectionEnabled = (index) => {
    if (!activePage) return;
    mutateActivePage((prev) => {
      const updated = JSON.parse(JSON.stringify(prev));
      const sec = updated.sections[index];
      if (sec) {
        sec.is_enabled = sec.is_enabled === false ? true : false;
      }
      return updated;
    });
  };

  const reorderSections = (fromIndex, toIndex) => {
    if (!activePage) return;
    if (toIndex < 0 || toIndex >= activePage.sections.length || fromIndex === toIndex) return;
    mutateActivePage((prev) => {
      const sections = [...prev.sections];
      const [moved] = sections.splice(fromIndex, 1);
      sections.splice(toIndex, 0, moved);

      // Re-index positions while preserving any explicit individual Section
      // Background Color (Priority 1). Sections without an individual color
      // automatically adopt the page's Even/Odd background color (Priority 2).
      const synced = sections.map((s, idx) => ({
        ...s,
        display_order: idx + 1,
        order: idx + 1,
      }));

      return { ...prev, sections: synced };
    });
    setExpandedSections({ [toIndex]: true });
  };

  const handleMoveSection = (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    reorderSections(index, targetIndex);
  };

  const handleRemoveSection = (index) => {
    if (!activePage) return;
    const secName = activePage.sections[index]?.label || 'this section';
    mutateActivePage((prev) => {
      const sections = prev.sections.filter((_, idx) => idx !== index);
      sections.forEach((s, idx) => {
        s.display_order = idx + 1;
      });
      return { ...prev, sections };
    });
    setExpandedSections({});
    setStatusMessage({ type: 'info', text: `Removed "${secName}". Click "Publish Changes" to update the live website.` });
    setTimeout(() => setStatusMessage(null), 5000);
  };

  const handleInsertSection = (def) => {
    if (!activePage) return;
    const defaultData = def.defaultData || {};
    const newSection = {
      id: `sec_${def.type}_${Date.now()}`,
      section_type: def.type,
      label: def.label,
      is_enabled: true,
      display_order: (activePage.sections?.length || 0) + 1,
      section_data: {
        heading: defaultData.heading || def.label,
        subheading: defaultData.subheading || '',
        description: defaultData.description || defaultData.content || 'Section descriptive text...',
        content: defaultData.content || defaultData.description || 'Section descriptive text...',
        buttonLabel: defaultData.buttonLabel || '',
        buttonUrl: defaultData.buttonUrl || '',
        ...defaultData,
      },
    };

    mutateActivePage((prev) => {
      const sections = [...(prev.sections || []), newSection];
      return { ...prev, sections };
    });
    setExpandedSections({ [(activePage.sections?.length || 0)]: true });
    setStatusMessage({ type: 'success', text: `Added "${def.label}". Click "Publish Changes" to show on website.` });
    setTimeout(() => setStatusMessage(null), 3500);
  };

  // Media Picker Handler
  const openMediaPickerFor = (sectionIdx, targetField) => {
    setMediaPickerConfig({
      isOpen: true,
      sectionIdx,
      targetField,
    });
  };

  const handleMediaSelected = (url) => {
    if (mediaPickerConfig.targetField === 'og_image') {
      mutateActivePage((prev) => ({
        ...prev,
        seo: { ...(prev.seo || {}), ogImage: url },
      }));
    } else if (typeof mediaPickerConfig.targetField === 'string' && mediaPickerConfig.targetField.startsWith('logo_item_image_')) {
      const itemIdx = parseInt(mediaPickerConfig.targetField.replace('logo_item_image_', ''), 10);
      handleUpdateLogoItem(mediaPickerConfig.sectionIdx, itemIdx, 'imageUrl', url);
    } else if (mediaPickerConfig.sectionIdx !== null && mediaPickerConfig.targetField) {
      handleSectionFieldChange(mediaPickerConfig.sectionIdx, mediaPickerConfig.targetField, url);
    }
    setMediaPickerConfig({ isOpen: false, targetField: null, sectionIdx: null });
  };

  // Logo Showcase Items Handlers
  const handleUpdateLogoItem = (sectionIdx, logoIdx, key, val) => {
    mutateActivePage((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      const sec = copy.sections[sectionIdx];
      if (!sec.section_data) sec.section_data = {};
      if (!Array.isArray(sec.section_data.logos)) sec.section_data.logos = [];
      if (sec.section_data.logos[logoIdx]) {
        sec.section_data.logos[logoIdx][key] = val;
      }
      return copy;
    });
  };

  const handleAddLogoItem = (sectionIdx) => {
    mutateActivePage((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      const sec = copy.sections[sectionIdx];
      if (!sec.section_data) sec.section_data = {};
      if (!Array.isArray(sec.section_data.logos)) sec.section_data.logos = [];
      sec.section_data.logos.push({
        id: `logo_${Date.now()}`,
        name: 'New Partner / Guild',
        subtitle: 'Accreditation or Alliance',
        imageUrl: '/favicon.svg',
        link: '#',
      });
      return copy;
    });
  };

  const handleRemoveLogoItem = (sectionIdx, logoIdx) => {
    mutateActivePage((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      const sec = copy.sections[sectionIdx];
      if (sec.section_data?.logos) {
        sec.section_data.logos.splice(logoIdx, 1);
      }
      return copy;
    });
  };

  const handleMoveLogoItem = (sectionIdx, logoIdx, direction) => {
    mutateActivePage((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      const sec = copy.sections[sectionIdx];
      const list = sec.section_data?.logos;
      if (!Array.isArray(list)) return copy;
      const targetIdx = direction === 'up' ? logoIdx - 1 : logoIdx + 1;
      if (targetIdx < 0 || targetIdx >= list.length) return copy;
      const [moved] = list.splice(logoIdx, 1);
      list.splice(targetIdx, 0, moved);
      return copy;
    });
  };

  // Image History Handler
  const openImageHistoryFor = (section, field, currentValue) => {
    setImageHistoryConfig({
      section,
      field,
      currentValue: currentValue || '',
    });
    setIsImageHistoryOpen(true);
  };

  const handleRestoreHistoricalImage = (url) => {
    if (imageHistoryConfig.section && imageHistoryConfig.field) {
      const secIdx = (activePage.sections || []).findIndex((s) => s.id === imageHistoryConfig.section.id);
      if (secIdx !== -1) {
        handleSectionFieldChange(secIdx, imageHistoryConfig.field, url);
        setStatusMessage({
          type: 'success',
          text: `Restored historical image for ${imageHistoryConfig.section.label || 'section'}.`,
        });
        setTimeout(() => setStatusMessage(null), 3000);
      }
    }
  };

  // Granular Field-Level Save / Publish with Conflict Prevention
  const handleSavePage = async (statusToSet = 'published') => {
    if (!activePage) return;
    const targetStatus = statusToSet === 'draft' ? 'draft' : 'published';
    const baseSnapshot = lastSavedSnapshot || activePage;
    const { hasChanges, changedCount, patchPayload } = computeGranularPagePatch(baseSnapshot, activePage);

    const nextPatch = {
      ...patchPayload,
      fields: { ...(patchPayload.fields || {}) },
      baseUpdatedAt: baseSnapshot?.updatedAt || undefined,
      seedPage: baseSnapshot,
    };
    const statusChanged = (baseSnapshot?.status || 'published') !== targetStatus;
    if (statusChanged) {
      nextPatch.fields.status = targetStatus;
    } else if (!hasChanges) {
      setStatusMessage({
        type: 'info',
        text: 'No pending field changes to publish.',
      });
      setTimeout(() => setStatusMessage(null), 2500);
      return;
    }
    if (Object.keys(nextPatch.fields).length === 0) {
      delete nextPatch.fields;
    }

    setSaving(true);
    const fullPayload = {
      ...activePage,
      status: targetStatus,
      updatedAt: new Date().toISOString(),
    };

    // Calculate diff between lastSavedSnapshot and new payload
    const { summary, changes } = computePageDiff(baseSnapshot, fullPayload);

    try {
      // 1. Send only modified fields via PATCH
      const res = await pagesService.patchPage(activePage.id, nextPatch);

      if (res && res.status === 409) {
        setStatusMessage({
          type: 'error',
          text: res.message || 'Conflict: this page was updated elsewhere. Reload before publishing to prevent overwriting.',
        });
        return;
      }

      if (res && res.success !== false && (res.success || res.data)) {
        const mergedSaved = res.data && res.data.id ? res.data : fullPayload;
        const updatedPages = pages.map((p) => (p.id === activePage.id ? mergedSaved : p));
        setPages(updatedPages);
        setActivePage(mergedSaved);
        setLastSavedSnapshot(JSON.parse(JSON.stringify(mergedSaved)));
        setUndoStack([]);
        setRedoStack([]);

        try {
          localStorage.setItem('bothra_admin_pages', JSON.stringify(updatedPages));
          window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key: 'pages', items: updatedPages } }));
        } catch {}

        setStatusMessage({
          type: 'success',
          text:
            targetStatus === 'draft'
              ? `Saved ${changedCount || 1} modified field(s) as draft.`
              : `Published ${changedCount || 1} modified field(s) live! Unchanged data preserved.`,
        });
        setTimeout(() => setStatusMessage(null), 3500);

        if (targetStatus !== 'draft') {
          pagesService
            .createVersion(activePage.id, {
              snapshot: mergedSaved,
              status: targetStatus,
              summary: summary || 'Published granular revision',
              changes: changes || [],
              author: { name: 'Dushyant Bothra', email: 'admin@bothrabuildtech.com' },
            })
            .then((verRes) => {
              if (verRes?.success && verRes?.data) {
                setVersions((prev) => [verRes.data, ...(Array.isArray(prev) ? prev : [])].slice(0, 15));
              }
            })
            .catch((verErr) => console.warn('Background version snapshot failed:', verErr));
        }
      } else {
        setStatusMessage({
          type: 'error',
          text: res?.message || 'Error saving page changes. Pending modifications preserved.',
        });
      }
    } catch (err) {
      console.error('Error in save/publish flow:', err);
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Failed to save page changes. Pending modifications preserved.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardChanges = () => {
    if (window.confirm('Discard all unsaved edits and reset to saved page state?')) {
      const original = pages.find((p) => p.id === selectedPageId) || SEED_PAGES.find((p) => p.id === selectedPageId);
      if (original) {
        setActivePage(JSON.parse(JSON.stringify(original)));
        setLastSavedSnapshot(JSON.parse(JSON.stringify(original)));
        setUndoStack([]);
        setRedoStack([]);
        setStatusMessage({ type: 'info', text: 'Changes discarded.' });
        setTimeout(() => setStatusMessage(null), 2500);
      }
    }
  };

  // Rollback / Restore Version Handlers
  const openCompareModal = (version) => {
    setSelectedComparisonVersion(version);
    setIsComparisonModalOpen(true);
  };

  const promptRestoreVersion = (version) => {
    setSelectedVersionForRestore(version);
    setIsRestoreConfirmOpen(true);
  };

  const handleConfirmRestore = async (version) => {
    if (!version || !activePage) return;

    try {
      // 1. Create a safety backup version of the current active page before rolling back
      await pagesService.createVersion(activePage.id, {
        snapshot: activePage,
        status: activePage.status || 'published',
        summary: `Pre-restore safety backup (prior to Version ${version.versionNumber})`,
        changes: [{ field: 'Safety Backup', changeType: 'modified', details: `Automatic backup before restoring Version ${version.versionNumber}` }],
        author: { name: 'Dushyant Bothra', email: 'admin@bothrabuildtech.com' },
      });

      // 2. Perform restore
      const res = await pagesService.restoreVersion(activePage.id, version.id || version._id);

      const restoredSnapshot = res.data?.snapshot || version.snapshot || version;
      if (restoredSnapshot) {
        const payload = normalizePage({
          ...restoredSnapshot,
          id: activePage.id,
          slug: activePage.slug,
          updatedAt: new Date().toISOString(),
        });

        // Update database
        await pagesService.updatePage(activePage.id, payload);

        // Update state
        setActivePage(payload);
        setLastSavedSnapshot(JSON.parse(JSON.stringify(payload)));
        setUndoStack([]);
        setRedoStack([]);

        const updatedPages = pages.map((p) => (p.id === activePage.id ? payload : p));
        setPages(updatedPages);

        try {
          localStorage.setItem('bothra_admin_pages', JSON.stringify(updatedPages));
          window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key: 'pages', items: updatedPages } }));
        } catch {}

        await loadVersions(activePage.id);

        setIsRestoreConfirmOpen(false);
        setIsHistoryDrawerOpen(false);
        setIsComparisonModalOpen(false);

        setStatusMessage({
          type: 'success',
          text: `Successfully restored Version ${version.versionNumber}! Prior state was backed up safely.`,
        });
        setTimeout(() => setStatusMessage(null), 4000);
      }
    } catch (err) {
      console.error('Failed to restore version:', err);
      alert('Failed to restore version snapshot.');
    }
  };

  const handleRestoreSection = async (version, sectionId) => {
    if (!version || !sectionId || !activePage) return;

    const sourceSection = (version.snapshot?.sections || []).find((s) => s.id === sectionId);
    if (!sourceSection) {
      alert('Section not found in selected version snapshot.');
      return;
    }

    if (window.confirm(`Restore "${sourceSection.label || sourceSection.section_type}" from Version ${version.versionNumber}?`)) {
      try {
        // Safety backup of current state
        await pagesService.createVersion(activePage.id, {
          snapshot: activePage,
          status: activePage.status || 'published',
          summary: `Pre-restore safety backup (prior to section restore from Version ${version.versionNumber})`,
          changes: [{ field: 'Section Backup', changeType: 'modified', details: `Automatic backup before restoring section from Version ${version.versionNumber}` }],
          author: { name: 'Dushyant Bothra', email: 'admin@bothrabuildtech.com' },
        });

        // Mutate current sections
        const updatedSections = [...activePage.sections];
        const existingIdx = updatedSections.findIndex((s) => s.id === sectionId || s.section_type === sourceSection.section_type);

        if (existingIdx !== -1) {
          updatedSections[existingIdx] = JSON.parse(JSON.stringify(sourceSection));
        } else {
          updatedSections.push(JSON.parse(JSON.stringify(sourceSection)));
        }

        const payload = {
          ...activePage,
          sections: updatedSections,
          updatedAt: new Date().toISOString(),
        };

        await pagesService.updatePage(activePage.id, payload);

        // Record restore section version note
        await pagesService.createVersion(activePage.id, {
          snapshot: payload,
          status: activePage.status || 'published',
          summary: `Restored section "${sourceSection.label || sourceSection.section_type}" from Version ${version.versionNumber}`,
          changes: [{ field: sourceSection.label || sourceSection.section_type, changeType: 'modified', details: `Restored from Version ${version.versionNumber}` }],
          author: { name: 'Dushyant Bothra', email: 'admin@bothrabuildtech.com' },
        });

        setActivePage(payload);
        setLastSavedSnapshot(JSON.parse(JSON.stringify(payload)));

        const updatedPages = pages.map((p) => (p.id === activePage.id ? payload : p));
        setPages(updatedPages);

        try {
          localStorage.setItem('bothra_admin_pages', JSON.stringify(updatedPages));
          window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key: 'pages', items: updatedPages } }));
        } catch {}

        await loadVersions(activePage.id);
        setIsHistoryDrawerOpen(false);

        setStatusMessage({
          type: 'success',
          text: `Section "${sourceSection.label || sourceSection.section_type}" restored successfully!`,
        });
        setTimeout(() => setStatusMessage(null), 3500);
      } catch (err) {
        console.error('Failed to restore section:', err);
        alert('Failed to restore section.');
      }
    }
  };

  // Central Assets Section Assignment Handlers
  const openAssetSelectorForSection = (sectionIdx, rawType, sectionLabel, currentAssignedIds) => {
    let mappedType = 'project';
    const t = (rawType || '').toLowerCase();
    if (t.includes('project')) mappedType = 'project';
    else if (t.includes('testimonial')) mappedType = 'testimonial';
    else if (t.includes('faq')) mappedType = 'faq';
    else if (t.includes('founder')) mappedType = 'founder';
    else if (t.includes('business') || t.includes('group')) mappedType = 'business';
    else if (t.includes('service') || t.includes('feature') || t.includes('discipline')) mappedType = 'service';
    else if (t.includes('slider') || t.includes('carousel') || t.includes('slide')) mappedType = 'slider';

    setAssetSelectorConfig({
      isOpen: true,
      sectionIdx,
      sectionTitle: sectionLabel || 'Section',
      assetType: mappedType,
      assignedIds: currentAssignedIds || [],
    });
  };

  const handleSaveFounder = async (e) => {
    e.preventDefault();
    if (!founderForm.name.trim()) return;
    setFounderForm((prev) => ({ ...prev, saving: true }));
    const founderOrderCount = allAssets.filter((a) => a.type === 'founder').length;
    const payload = {
      type: 'founder',
      title: founderForm.name.trim(),
      subtitle: founderForm.role.trim(),
      description: founderForm.biography.trim(),
      image: founderForm.image.trim() || '/owner-1.jpg',
      isActive: true,
      ...(founderForm.id ? {} : { order: founderOrderCount + 1 }),
      data: {
        role: founderForm.role.trim(),
        designation: founderForm.role.trim(),
        biography: founderForm.biography.trim(),
      },
    };
    try {
      if (founderForm.id) {
        const res = await assetsService.updateAsset(founderForm.id, payload);
        const saved = res?.data || { ...payload, id: founderForm.id };
        setAllAssets((prev) => prev.map((a) => (a.id === founderForm.id ? { ...a, ...saved } : a)));
      } else {
        const res = await assetsService.createAsset(payload);
        const created = res?.data || { ...payload, id: `asset_fnd_${Date.now()}` };
        setAllAssets((prev) => [...prev, created]);
      }
      setFounderForm({ open: false, id: null, name: '', role: '', biography: '', image: '/owner-1.jpg', saving: false });
      setStatusMessage({ type: 'success', text: 'Founder profile saved.' });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch {
      setFounderForm((prev) => ({ ...prev, saving: false }));
      setStatusMessage({ type: 'error', text: 'Failed to save founder profile.' });
    }
  };

  const handleDeleteFounder = async (founderId) => {
    try {
      await assetsService.deleteAsset(founderId);
      setAllAssets((prev) => prev.filter((a) => a.id !== founderId));
      setStatusMessage({ type: 'info', text: 'Founder removed.' });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch {
      setStatusMessage({ type: 'error', text: 'Failed to delete founder.' });
    }
  };

  const handleReorderFounder = async (founderId, targetPosition) => {
    const founders = allAssets
      .filter((a) => a.type === 'founder')
      .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999));
    const currentIndex = founders.findIndex((f) => f.id === founderId);
    const nextIndex = Math.max(0, Math.min(founders.length - 1, Number(targetPosition) - 1));
    if (currentIndex === -1 || currentIndex === nextIndex) return;

    const reordered = [...founders];
    const [moved] = reordered.splice(currentIndex, 1);
    reordered.splice(nextIndex, 0, moved);

    const updatedOrderMap = new Map();
    const changedFounders = [];
    reordered.forEach((f, idx) => {
      const newOrder = idx + 1;
      updatedOrderMap.set(f.id, newOrder);
      if (f.order !== newOrder) {
        changedFounders.push({ id: f.id, order: newOrder });
      }
    });

    setAllAssets((prev) =>
      prev.map((a) => (updatedOrderMap.has(a.id) ? { ...a, order: updatedOrderMap.get(a.id) } : a))
    );

    try {
      await assetsService.reorderAssets(changedFounders);
      setStatusMessage({ type: 'success', text: 'Founder display order saved.' });
      setTimeout(() => setStatusMessage(null), 2500);
    } catch {
      setStatusMessage({ type: 'error', text: 'Failed to save founder order.' });
    }
  };

  const handleSaveSectionAssets = (newAssignedIds) => {
    if (assetSelectorConfig.sectionIdx === null || !activePage) return;
    mutateActivePage((prev) => {
      const updated = JSON.parse(JSON.stringify(prev));
      const sec = updated.sections[assetSelectorConfig.sectionIdx];
      if (sec) {
        if (!sec.section_data) sec.section_data = {};
        sec.section_data.assignedAssetIds = newAssignedIds;
        if (!sec.data) sec.data = { ...sec.section_data };
        sec.data.assignedAssetIds = newAssignedIds;
      }
      return updated;
    });
    setStatusMessage({
      type: 'success',
      text: `Updated assigned assets for ${assetSelectorConfig.sectionTitle}.`,
    });
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleRemoveAssetFromSection = (sectionIdx, assetId, assetTitle) => {
    mutateActivePage((prev) => {
      const updated = JSON.parse(JSON.stringify(prev));
      const sec = updated.sections[sectionIdx];
      if (sec) {
        const existingData = sec.data || sec.section_data || {};
        const currentIds = Array.isArray(existingData.assignedAssetIds)
          ? existingData.assignedAssetIds
          : getSectionAssignedIds(existingData, sec.section_type);
        const nextIds = currentIds.filter((id) => id !== assetId);
        if (!sec.section_data) sec.section_data = {};
        sec.section_data.assignedAssetIds = nextIds;
        if (!sec.data) sec.data = { ...sec.section_data };
        sec.data.assignedAssetIds = nextIds;
      }
      return updated;
    });
    setStatusMessage({
      type: 'info',
      text: `Detached "${assetTitle}" from this section. It remains safely available in the Central Assets library.`,
    });
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const handleMoveAssignedAsset = (sectionIdx, assetIdx, direction) => {
    mutateActivePage((prev) => {
      const updated = JSON.parse(JSON.stringify(prev));
      const sec = updated.sections[sectionIdx];
      if (sec) {
        const existingData = sec.data || sec.section_data || {};
        const currentIds = Array.isArray(existingData.assignedAssetIds)
          ? [...existingData.assignedAssetIds]
          : [...getSectionAssignedIds(existingData, sec.section_type)];
        const targetIdx = direction === 'up' ? assetIdx - 1 : assetIdx + 1;
        if (targetIdx >= 0 && targetIdx < currentIds.length) {
          const temp = currentIds[assetIdx];
          currentIds[assetIdx] = currentIds[targetIdx];
          currentIds[targetIdx] = temp;
          if (!sec.section_data) sec.section_data = {};
          sec.section_data.assignedAssetIds = currentIds;
          if (!sec.data) sec.data = { ...sec.section_data };
          sec.data.assignedAssetIds = currentIds;
        }
      }
      return updated;
    });
  };

  const isReusableSection = (rawType, sectionId) => {
    const t = (rawType || '').toLowerCase();
    const id = (sectionId || '').toLowerCase();
    return (
      t.includes('project') ||
      t.includes('testimonial') ||
      t.includes('faq') ||
      t.includes('business') ||
      t.includes('group') ||
      t.includes('founder') ||
      t.includes('service') ||
      t.includes('discipline') ||
      t.includes('feature') ||
      t.includes('slider') ||
      t.includes('slide') ||
      t.includes('carousel') ||
      id.includes('project') ||
      id.includes('testimonial') ||
      id.includes('faq') ||
      id.includes('group') ||
      id.includes('founder') ||
      id.includes('service')
    );
  };

  const getSectionAssignedIds = (data, rawType) => {
    if (data?.assignedAssetIds && Array.isArray(data.assignedAssetIds)) {
      return data.assignedAssetIds;
    }
    let mappedType = 'project';
    const t = (rawType || '').toLowerCase();
    if (t.includes('project')) mappedType = 'project';
    else if (t.includes('testimonial')) mappedType = 'testimonial';
    else if (t.includes('faq')) mappedType = 'faq';
    else if (t.includes('founder')) mappedType = 'founder';
    else if (t.includes('business') || t.includes('group')) mappedType = 'business';
    else if (t.includes('service') || t.includes('feature') || t.includes('discipline')) mappedType = 'service';
    else if (t.includes('slider') || t.includes('carousel') || t.includes('slide')) mappedType = 'slider';

    const matching = allAssets.filter((a) => a.type === mappedType && a.isActive !== false).map((a) => a.id);
    return mappedType === 'project' ? matching.slice(0, 3) : matching;
  };

  const getAssignedAssetsForSection = (data, rawType) => {
    const ids = getSectionAssignedIds(data, rawType);
    return ids
      .map((id) => allAssets.find((a) => a.id === id || a._id === id || a.slug === id) || { id, title: id, type: rawType })
      .filter(Boolean);
  };

  const getPageLiveUrl = (page) => {
    const base = getPublicWebsiteUrl();
    const cleanPath = (page?.path || `/${page?.slug || ''}`).replace(/^\//, '');
    return cleanPath ? `${base}/${cleanPath}` : base;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast Notification */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between border shadow-sm ${
            statusMessage.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800/60'
              : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button type="button" onClick={() => setStatusMessage(null)} className="hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Dedicated Page Editor */}
      <div className="w-full space-y-6">
        {activePage ? (
          <div className="space-y-5">
            {/* Standard Top Page Header */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900 flex items-center justify-center text-blue-600 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                        {activePage.title}
                      </h1>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          activePage.status === 'published'
                            ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60'
                            : 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/60'
                        }`}
                      >
                        {activePage.status || 'published'}
                      </span>
                      {dirtyState.hasChanges && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300/60 dark:border-amber-700/60">
                          {dirtyState.changedCount} pending {dirtyState.changedCount === 1 ? 'change' : 'changes'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Manage your {(activePage.title || 'page').toLowerCase()} content, sections, images, and SEO
                    </p>
                  </div>
                </div>

                {/* Top Right Actions: Preview, Save Draft, Publish Changes */}
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setShowMobilePreview((p) => !p)}
                    className="xl:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{showMobilePreview ? 'Hide Preview' : 'Preview'}</span>
                  </button>

                  <a
                    href={getPageLiveUrl(activePage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </a>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSavePage('draft')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 disabled:opacity-50 transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Draft</span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSavePage('published')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm disabled:opacity-50 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {saving
                        ? 'Publishing...'
                        : dirtyState.hasChanges
                          ? `Publish Changes (${dirtyState.changedCount})`
                          : 'Publish Changes'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Legal Pages Switcher */}
              {(activePage.slug === 'privacy-policy' ||
                activePage.id === 'pg_privacy' ||
                activePage.slug === 'terms-of-use' ||
                activePage.id === 'pg_terms') && (
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('/pages/privacy-policy')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      activePage.slug === 'privacy-policy' || activePage.id === 'pg_privacy'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    Privacy Policy
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/pages/terms-of-use')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      activePage.slug === 'terms-of-use' || activePage.id === 'pg_terms'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    Terms & Conditions
                  </button>
                </div>
              )}

              {/* 6 Standard Editor Tabs */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto">
                {[
                  { id: 'content', label: 'Content', icon: FileText },
                  { id: 'sections', label: `Sections (${activePage.sections ? activePage.sections.length : 0})`, icon: Layers },
                  { id: 'media', label: 'Images & Media', icon: ImageIcon },
                  { id: 'seo', label: 'SEO', icon: Search },
                  { id: 'settings', label: 'Settings', icon: Settings },
                  { id: 'history', label: 'History', icon: History },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  const tabDirtyCount = dirtyState.dirtyTabCounts[tab.id] || 0;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                        active
                          ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800'
                          : 'bg-transparent text-slate-600 dark:text-slate-400 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                      {tabDirtyCount > 0 && (
                        <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                          {tabDirtyCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {dirtyState.hasChanges && (
                <div className="mt-3 p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center gap-1.5">
                    <span className="font-bold">Pending granular updates:</span>
                    {dirtyState.dirtyItems.slice(0, 5).map((item) => (
                      <span
                        key={item.id}
                        className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-slate-900/70 border border-amber-200/70 dark:border-amber-800/60 text-[11px] font-medium"
                      >
                        {item.label}
                      </span>
                    ))}
                    {dirtyState.dirtyItems.length > 5 && (
                      <span className="text-[11px] font-semibold">
                        +{dirtyState.dirtyItems.length - 5} more
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleDiscardChanges}
                    className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 hover:underline shrink-0 self-start sm:self-center"
                  >
                    Discard Changes
                  </button>
                </div>
              )}
            </div>

            {/* 2-Column Editor + Live Preview Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">

            {/* Tab 0: Content Overview (Quick-Edit Hero & Key Content Cards) */}
            {activeTab === 'content' && (
              <div className="p-5 sm:p-6 space-y-6">
                {(activePage.slug === 'founders' || activePage.id === 'pg_founders') && (
                  <div className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Founders &amp; Leadership Profiles</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Add or edit founder cards (photo, role badge, name, and bio).</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFounderForm({ open: true, id: null, name: '', role: '', biography: '', image: '/owner-1.jpg', saving: false })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Founder</span>
                      </button>
                    </div>

                    {founderForm.open && (
                      <form onSubmit={handleSaveFounder} className="p-4 rounded-xl border border-blue-200 dark:border-blue-900/50 bg-blue-50/40 dark:bg-blue-950/20 space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Founder Name *</label>
                            <input
                              type="text"
                              required
                              value={founderForm.name}
                              onChange={(e) => setFounderForm((p) => ({ ...p, name: e.target.value }))}
                              placeholder="e.g. Rajesh Bothra"
                              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Role / Designation</label>
                            <input
                              type="text"
                              value={founderForm.role}
                              onChange={(e) => setFounderForm((p) => ({ ...p, role: e.target.value }))}
                              placeholder="e.g. Managing Director"
                              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Biography / Description</label>
                          <textarea
                            rows={6}
                            value={founderForm.biography}
                            onChange={(e) => setFounderForm((p) => ({ ...p, biography: e.target.value }))}
                            placeholder="Short executive bio..."
                            className="w-full min-h-[140px] resize-y px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                          />
                        </div>
                        <ImageFieldControl
                          label="Portrait Image"
                          value={founderForm.image}
                          onChange={(url) => setFounderForm((p) => ({ ...p, image: url }))}
                        />
                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setFounderForm((p) => ({ ...p, open: false }))}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={founderForm.saving}
                            className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50"
                          >
                            {founderForm.saving ? 'Saving...' : founderForm.id ? 'Update Founder' : 'Save Founder'}
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {(() => {
                        const sortedFounders = allAssets
                          .filter((a) => a.type === 'founder')
                          .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999));
                        const formatOrdinal = (n) => {
                          const s = ['th', 'st', 'nd', 'rd'];
                          const v = n % 100;
                          return n + (s[(v - 20) % 10] || s[v] || s[0]);
                        };
                        return sortedFounders.map((f, fIdx) => (
                          <div key={f.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
                            <div className="relative h-44 bg-slate-100 dark:bg-slate-800">
                              <img src={resolveImageUrl(f.image || '/owner-1.jpg')} alt={f.title} className="w-full h-full object-cover object-top" />
                              {(f.subtitle || f.data?.role || f.data?.designation) && (
                                <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-white text-slate-900 text-[11px] font-semibold shadow">
                                  {f.subtitle || f.data?.role || f.data?.designation}
                                </span>
                              )}
                              <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-slate-900/80 text-white text-[11px] font-bold shadow">
                                #{fIdx + 1}
                              </span>
                            </div>
                            <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                              <div>
                                <div className="text-sm font-bold text-slate-900 dark:text-white">{f.title}</div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">{f.description || f.data?.biography || ''}</p>
                              </div>
                              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                                <button
                                  type="button"
                                  onClick={() => setFounderForm({
                                    open: true,
                                    id: f.id,
                                    name: f.title || '',
                                    role: f.subtitle || f.data?.role || f.data?.designation || '',
                                    biography: f.description || f.data?.biography || '',
                                    image: f.image || '/owner-1.jpg',
                                    saving: false,
                                  })}
                                  className="text-xs font-semibold text-blue-600 hover:underline"
                                >
                                  Edit
                                </button>
                                <label className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                  <span>Order:</span>
                                  <select
                                    aria-label={`Display order for ${f.title}`}
                                    value={fIdx + 1}
                                    onChange={(e) => handleReorderFounder(f.id, e.target.value)}
                                    className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-blue-500"
                                  >
                                    {sortedFounders.map((_, posIdx) => (
                                      <option key={posIdx + 1} value={posIdx + 1}>
                                        {formatOrdinal(posIdx + 1)}
                                      </option>
                                    ))}
                                  </select>
                                </label>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteFounder(f.id)}
                                  className="text-xs font-semibold text-rose-600 hover:underline"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                )}
                {(activePage.slug === 'other-businesses' || activePage.id === 'pg_businesses') && (() => {
                  const showcaseIdx = (activePage.sections || []).findIndex(
                    (s) => s.id === 'sec_biz_showcase' || s.section_type === 'business_showcase'
                  );
                  const showcaseSec = showcaseIdx !== -1 ? activePage.sections[showcaseIdx] : null;
                  const scData = showcaseSec?.section_data || showcaseSec?.data || {};
                  const bizCards = Array.isArray(scData.businesses) ? scData.businesses : DEFAULT_BUSINESS_CARDS;
                  const updateBizCards = (nextCards) => {
                    mutateActivePage((prev) => {
                      const updated = JSON.parse(JSON.stringify(prev));
                      const idx = (updated.sections || []).findIndex(
                        (s) => s.id === 'sec_biz_showcase' || s.section_type === 'business_showcase'
                      );
                      if (idx !== -1) {
                        if (!updated.sections[idx].section_data) updated.sections[idx].section_data = {};
                        updated.sections[idx].section_data.businesses = nextCards;
                        if (!updated.sections[idx].data) updated.sections[idx].data = { ...updated.sections[idx].section_data };
                        updated.sections[idx].data.businesses = nextCards;
                      }
                      return updated;
                    });
                  };
                  return (
                    <div className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Affiliated Business Cards</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Edit, add, or remove the enterprise cards shown on the Other Businesses page. Click Publish Changes to save.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateBizCards([
                              ...bizCards,
                              {
                                slug: `business-${Date.now()}`,
                                name: 'New Business',
                                category: 'Enterprise',
                                location: 'Rajasthan, India',
                                description: '',
                                website: '',
                                heroImage: '',
                              },
                            ])
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Business Card</span>
                        </button>
                      </div>

                      {bizCards.length === 0 ? (
                        <p className="text-xs text-slate-400 italic py-4 text-center">
                          No business cards configured. Click &quot;Add Business Card&quot; to add one.
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {bizCards.map((biz, bIdx) => (
                            <div
                              key={biz.slug || bIdx}
                              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                  Card {String(bIdx + 1).padStart(2, '0')} — {biz.name || 'Untitled'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateBizCards(bizCards.filter((_, i) => i !== bIdx))}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Business Name</label>
                                  <input
                                    type="text"
                                    value={biz.name || ''}
                                    onChange={(e) => {
                                      const next = [...bizCards];
                                      next[bIdx] = { ...next[bIdx], name: e.target.value };
                                      updateBizCards(next);
                                    }}
                                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Category</label>
                                  <input
                                    type="text"
                                    value={biz.category || ''}
                                    onChange={(e) => {
                                      const next = [...bizCards];
                                      next[bIdx] = { ...next[bIdx], category: e.target.value };
                                      updateBizCards(next);
                                    }}
                                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Location</label>
                                  <input
                                    type="text"
                                    value={biz.location || ''}
                                    onChange={(e) => {
                                      const next = [...bizCards];
                                      next[bIdx] = { ...next[bIdx], location: e.target.value };
                                      updateBizCards(next);
                                    }}
                                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Website URL (Optional)</label>
                                  <input
                                    type="text"
                                    value={biz.website || ''}
                                    onChange={(e) => {
                                      const next = [...bizCards];
                                      next[bIdx] = { ...next[bIdx], website: e.target.value };
                                      updateBizCards(next);
                                    }}
                                    placeholder="https://..."
                                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Description</label>
                                <textarea
                                  rows={2}
                                  value={biz.description || ''}
                                  onChange={(e) => {
                                    const next = [...bizCards];
                                    next[bIdx] = { ...next[bIdx], description: e.target.value };
                                    updateBizCards(next);
                                  }}
                                  className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                                />
                              </div>
                              <ImageFieldControl
                                label="Card Image"
                                value={biz.heroImage || biz.imageUrl || ''}
                                onChange={(url) => {
                                  const next = [...bizCards];
                                  next[bIdx] = { ...next[bIdx], heroImage: url, imageUrl: url };
                                  updateBizCards(next);
                                }}
                                category="Enterprises"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
                {(activePage.sections || []).length > 0 ? (
                  (activePage.sections || []).map((section, idx) => {
                    const data = section.data || section.section_data || {};
                    const rawType = (section.type || section.section_type || 'section').toLowerCase();
                    const imgField = data.backgroundImage !== undefined ? 'backgroundImage' : 'imageUrl';
                    const currentImg = data.backgroundImage || data.imageUrl || data.image || '';
                    const isHero = rawType === 'hero' || String(section.id || '').includes('hero');
                    const isContact = rawType === 'contact_form' || section.id === 'sec_cnt_form';
                    const isTestimonials = rawType === 'testimonials' || String(section.id || '').includes('testimonials');
                    return (
                      <div key={section.id || idx} className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/20 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <ImageIcon className="w-4 h-4 text-blue-600" />
                            <span>{data.heading || data.title || section.label || (isHero ? 'Hero Section' : `Section ${idx + 1}`)}</span>
                          </h3>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('sections');
                              setExpandedSections({ [idx]: true });
                            }}
                            className="text-xs font-semibold text-blue-600 hover:underline"
                          >
                            Advanced Options →
                          </button>
                        </div>

                        {(isHero || Boolean(currentImg)) && (
                          <ImageFieldControl
                            label="Section Image"
                            value={currentImg}
                            onChange={(url) => {
                              const nextSections = [...(activePage.sections || [])];
                              const target = { ...(nextSections[idx] || {}) };
                              const nextData = { ...(target.data || target.section_data || {}), [imgField]: url };
                              if (!url) {
                                if (nextData.backgroundImage !== undefined) nextData.backgroundImage = '';
                                if (nextData.imageUrl !== undefined) nextData.imageUrl = '';
                                if (nextData.image !== undefined) nextData.image = '';
                              }
                              target.data = nextData;
                              target.section_data = nextData;
                              nextSections[idx] = target;
                              mutateActivePage({ ...activePage, sections: nextSections });
                            }}
                          />
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Heading</label>
                            <input
                              type="text"
                              value={data.heading || data.title || ''}
                              onChange={(e) => handleSectionFieldChange(idx, 'heading', e.target.value)}
                              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                              placeholder="Enter heading..."
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Subheading</label>
                            <input
                              type="text"
                              value={data.subheading || data.eyebrow || ''}
                              onChange={(e) => handleSectionFieldChange(idx, 'subheading', e.target.value)}
                              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                              placeholder="Enter subheading..."
                            />
                          </div>
                        </div>

                        {!isTestimonials && (
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                            <textarea
                              rows={6}
                              value={data.description ?? data.content ?? data.subtitle ?? DEFAULT_HOME_SECTION_COPY[section.id]?.description ?? ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                const nextSections = [...(activePage.sections || [])];
                                const target = { ...(nextSections[idx] || {}) };
                                const nextData = { ...(target.data || target.section_data || {}), description: val };
                                if (nextData.content !== undefined) nextData.content = val;
                                if (nextData.subtitle !== undefined) nextData.subtitle = val;
                                target.data = nextData;
                                target.section_data = nextData;
                                nextSections[idx] = target;
                                mutateActivePage({ ...activePage, sections: nextSections });
                              }}
                              className="w-full min-h-[140px] resize-y px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                              placeholder="Enter description..."
                            />
                          </div>
                        )}

                        {isContact && (
                          <p className="text-xs text-slate-500">
                            Manage office addresses, phone numbers, WhatsApp, and checklist in the <strong>Sections</strong> tab under <strong>Contact Form &amp; Office Locations</strong>.
                          </p>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-500 text-center py-8">No sections on this page yet. Switch to the Sections tab to add one.</p>
                )}
              </div>
            )}

            {/* Tab 1: Section-Level Content Management */}
            {activeTab === 'sections' && (
              <div className="p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-4 pb-2 border-b border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Manage each section&apos;s copy, images, buttons, visibility, and display order.
                    </p>
                    <span className="text-[10px] font-mono text-slate-400">
                      • {activePage.sections ? activePage.sections.length : 0} configured
                    </span>
                  </div>
                  <button
                      type="button"
                      onClick={() => setShowSectionSelector(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 text-xs font-semibold transition-all shadow-xs shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Section</span>
                    </button>
                </div>

                {/* Page-Level Even / Odd Section Background Colors (Priority 2) */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/30 space-y-3">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      Even &amp; Odd Section Background Colors
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Used automatically by position when a section&apos;s own Background Color is empty. Individual section colors always take priority.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                        Odd Section Background Color (1st, 3rd, 5th…)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={activePage.oddBgColor || '#ffffff'}
                          onChange={(e) =>
                            mutateActivePage((prev) => ({ ...prev, oddBgColor: e.target.value }))
                          }
                          className="h-9 w-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-1 cursor-pointer shrink-0"
                          title="Choose odd section background color"
                        />
                        <input
                          type="text"
                          value={activePage.oddBgColor || ''}
                          onChange={(e) =>
                            mutateActivePage((prev) => ({ ...prev, oddBgColor: e.target.value }))
                          }
                          className="w-full text-xs font-mono px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                          placeholder="Default theme color"
                        />
                        {activePage.oddBgColor && (
                          <button
                            type="button"
                            onClick={() =>
                              mutateActivePage((prev) => ({ ...prev, oddBgColor: '' }))
                            }
                            className="px-2.5 py-2 text-[11px] font-medium text-slate-500 hover:text-rose-600 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 shrink-0"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                        Even Section Background Color (2nd, 4th, 6th…)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={activePage.evenBgColor || '#f7f6f2'}
                          onChange={(e) =>
                            mutateActivePage((prev) => ({ ...prev, evenBgColor: e.target.value }))
                          }
                          className="h-9 w-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-1 cursor-pointer shrink-0"
                          title="Choose even section background color"
                        />
                        <input
                          type="text"
                          value={activePage.evenBgColor || ''}
                          onChange={(e) =>
                            mutateActivePage((prev) => ({ ...prev, evenBgColor: e.target.value }))
                          }
                          className="w-full text-xs font-mono px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                          placeholder="Default theme color"
                        />
                        {activePage.evenBgColor && (
                          <button
                            type="button"
                            onClick={() =>
                              mutateActivePage((prev) => ({ ...prev, evenBgColor: '' }))
                            }
                            className="px-2.5 py-2 text-[11px] font-medium text-slate-500 hover:text-rose-600 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 shrink-0"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section List Accordion */}
                  <div className="space-y-3">
                    {activePage.sections && activePage.sections.length > 0 ? (
                      activePage.sections.map((section, idx) => {
                        const isExpanded = !!expandedSections[idx];
                        const data = section.section_data || {};
                        const rawType = section.section_type || 'section';
                        const isEnabled = section.is_enabled !== false;
                        const currentImg = data.backgroundImage || data.imageUrl || data.image || '';
                        const imgField = data.backgroundImage !== undefined ? 'backgroundImage' : 'imageUrl';
                        const sectionTitlesById = {
                          sec_hero: 'Hero Banner',
                          sec_intro: 'Company Introduction',
                          sec_approach: 'Our Approach',
                          sec_featured: 'Featured Projects',
                          sec_process: 'Execution Process',
                          sec_group: 'Group Ventures',
                          sec_faq: 'Frequently Asked Questions',
                          sec_testimonials: 'Client Perspectives (Testimonials)',
                          sec_cta: "Let's Build What's Next (CTA)",
                          sec_about_hero: 'About Hero Banner',
                          sec_about_story: 'Our Story',
                          sec_about_vision: 'Vision & Mission',
                          sec_about_values: 'Core Values',
                          sec_about_legacy: 'Our Family Legacy',
                          sec_about_founders_link: 'Founders Link CTA',
                          sec_founders_hero: 'Founders Hero Banner',
                          sec_fnd_hero: 'Founders Hero Banner',
                          sec_fnd_talent: 'Leadership Intro CTA',
                          sec_fnd_grid: 'Founders Grid',
                          sec_fnd_showcase: 'Architectural Governance Showcase',
                          sec_fnd_metrics: 'Skills & Metrics',
                          sec_projects_hero: 'Projects Hero Banner',
                          sec_prj_hero: 'Projects Hero Banner',
                          sec_prj_overview: 'Portfolio Overview & Filters',
                          sec_prj_directory: 'Projects Directory',
                          sec_prj_testimonials: 'Client Perspectives (Testimonials)',
                          sec_businesses_hero: 'Businesses Hero Banner',
                          sec_biz_overview: 'Businesses Overview',
                          sec_biz_showcase: 'Ventures Showcase',
                          sec_biz_vision: 'Group Vision',
                          sec_biz_gallery: 'Ventures Gallery',
                          sec_blogs_hero: 'Insights Hero Banner',
                          sec_blg_feed: 'Insights & Blogs Feed',
                          sec_contact_hero: 'Contact Hero Banner',
                          sec_cnt_hero: 'Contact Hero Banner',
                          sec_cnt_form: 'Contact Form & Office Locations',
                          sec_cnt_testimonials: 'Client Perspectives (Testimonials)',
                        };
                        const sectionTitlesByType = {
                          hero: 'Hero Banner',
                          contact_form: 'Contact Form & Office Locations',
                          testimonials: 'Client Perspectives (Testimonials)',
                          featured_projects: 'Featured Projects',
                          projects_grid: 'Projects Directory',
                          founders: 'Founders Grid',
                          faq: 'Frequently Asked Questions',
                          services: 'Services & Approach',
                          businesses: 'Group Ventures',
                          cta: 'Call to Action Banner',
                          rich_text: 'Content Section',
                          text_image: 'Text & Image Section',
                          full_image: 'Full-Width Image Showcase',
                          statistics: 'Key Metrics & Statistics',
                          gallery: 'Image Gallery',
                          family_legacy: 'Our Family Legacy',
                        };
                        const resolvedSectionTitle =
                          data.heading ||
                          data.title ||
                          section.label ||
                          sectionTitlesById[section.id] ||
                          sectionTitlesByType[rawType] ||
                          `${rawType.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} Section`;
                        const isContactFormSec =
                          rawType === 'contact_form' ||
                          section.id === 'sec_cnt_form' ||
                          (activePage?.slug === 'contact' && idx === 1);
                        const isTestimonialsSec =
                          rawType === 'testimonials' || String(section.id || '').includes('testimonials');
                        const isFamilyLegacySec =
                          rawType === 'family_legacy' || section.id === 'sec_about_legacy';
                        const showImageField =
                          !isContactFormSec &&
                          !isTestimonialsSec &&
                          !isFamilyLegacySec &&
                          (['hero', 'text_image', 'cta', 'full_image', 'gallery'].includes(rawType) || Boolean(currentImg));
                        const showButtonFields =
                          !isContactFormSec &&
                          !isTestimonialsSec &&
                          (['hero', 'cta', 'text_image', 'faq'].includes(rawType) || Boolean(data.buttonLabel || data.primaryBtnLabel));
                        const showDescriptionField = !isTestimonialsSec;

                        return (
                          <div
                            key={section.id || idx}
                            draggable
                            onDragStart={(e) => {
                              if (e.target.closest('input, textarea, select, button')) {
                                e.preventDefault();
                                return;
                              }
                              setDraggedSectionIdx(idx);
                            }}
                            onDragOver={(e) => {
                              if (draggedSectionIdx !== null) e.preventDefault();
                            }}
                            onDrop={() => {
                              if (draggedSectionIdx !== null && draggedSectionIdx !== idx) {
                                reorderSections(draggedSectionIdx, idx);
                              }
                              setDraggedSectionIdx(null);
                            }}
                            onDragEnd={() => setDraggedSectionIdx(null)}
                            className={`rounded-xl border transition-all overflow-hidden ${
                              draggedSectionIdx === idx
                                ? 'opacity-60 border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30'
                                : isEnabled
                                  ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm'
                                  : 'bg-slate-100/60 dark:bg-slate-950/40 border-slate-200/60 dark:border-slate-800/50 opacity-60'
                            }`}
                          >
                            {/* Section Summary Header Row */}
                            <div className="p-4 flex items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-950/20">
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                  title="Drag to reorder section"
                                >
                                  <GripVertical className="w-4 h-4" />
                                </span>
                                {/* Up / Down Controls */}
                                <div className="flex flex-col gap-0.5">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => handleMoveSection(idx, 'up')}
                                    className="p-1 rounded text-slate-400 hover:text-indigo-600 disabled:opacity-20 hover:bg-slate-100 dark:hover:bg-slate-800"
                                    title="Move Up"
                                  >
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === activePage.sections.length - 1}
                                    onClick={() => handleMoveSection(idx, 'down')}
                                    className="p-1 rounded text-slate-400 hover:text-indigo-600 disabled:opacity-20 hover:bg-slate-100 dark:hover:bg-slate-800"
                                    title="Move Down"
                                  >
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <span className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-xs font-bold flex items-center justify-center">
                                  {idx + 1}
                                </span>

                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-amber-400">
                                      {rawType.replace(/[-_]/g, ' ')}
                                    </span>
                                    {rawType !== 'hero' && (
                                      <span
                                        className={`inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider ${
                                          data.bgColor
                                            ? 'bg-emerald-100/80 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300'
                                            : (idx + 1) % 2 === 0
                                              ? 'bg-amber-100/80 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300'
                                              : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                        }`}
                                        title={
                                          data.bgColor
                                            ? 'Individual Section Background Color (Priority 1)'
                                            : 'Automatic alternating background based on section position (Priority 2)'
                                        }
                                      >
                                        <span
                                          className="w-2 h-2 rounded-full border border-black/15"
                                          style={{
                                            backgroundColor:
                                              data.bgColor ||
                                              ((idx + 1) % 2 === 0
                                                ? activePage.evenBgColor || '#f7f6f2'
                                                : activePage.oddBgColor || '#ffffff'),
                                          }}
                                        />
                                        {data.bgColor
                                          ? 'Custom Bg'
                                          : (idx + 1) % 2 === 0
                                            ? 'Even Bg'
                                            : 'Odd Bg'}
                                      </span>
                                    )}
                                    {dirtyState.dirtySectionIds.has(String(section.id || section._id || '')) && (
                                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 font-bold uppercase tracking-wider border border-amber-300/60 dark:border-amber-700/60">
                                        Modified
                                      </span>
                                    )}
                                    {!isEnabled && (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-800 text-slate-500 font-medium">
                                        Hidden from Frontend
                                      </span>
                                    )}
                                  </div>
                                  <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate mt-0.5">
                                    {resolvedSectionTitle}
                                  </h4>
                                </div>
                              </div>

                              {/* Action controls */}
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleSectionEnabled(idx)}
                                  className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                                  title={isEnabled ? 'Disable section' : 'Enable section'}
                                >
                                  {isEnabled ? <Eye className="w-4 h-4 text-emerald-600" /> : <EyeOff className="w-4 h-4 text-amber-500" />}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => toggleSectionExpand(idx)}
                                  className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-amber-400 text-xs font-semibold hover:bg-indigo-100"
                                >
                                  {isExpanded ? 'Collapse' : 'Edit Section'}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleRemoveSection(idx)}
                                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                                  title="Delete Section"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Expandable Section Editor Fields */}
                            {isExpanded && (
                              <div className="p-5 border-t border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900 space-y-4">
                                {/* Section Label */}
                                <div>
                                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                    Internal Section Label
                                  </label>
                                  <input
                                    type="text"
                                    value={section.label || ''}
                                    onChange={(e) => {
                                      const updated = { ...activePage };
                                      updated.sections[idx].label = e.target.value;
                                      mutateActivePage(updated);
                                    }}
                                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                    placeholder="e.g. Hero Section (Typewriter & Parallax)"
                                  />
                                </div>

                                {/* Section Background Color */}
                                <div>
                                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                                    Section Background Color
                                  </label>
                                  <div className="flex items-center gap-3">
                                    <input
                                      type="color"
                                      value={data.bgColor || '#ffffff'}
                                      onChange={(e) => handleSectionFieldChange(idx, 'bgColor', e.target.value)}
                                      className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer p-0.5 bg-white dark:bg-slate-950"
                                    />
                                    <input
                                      type="text"
                                      value={data.bgColor || ''}
                                      onChange={(e) => handleSectionFieldChange(idx, 'bgColor', e.target.value)}
                                      className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500 font-mono"
                                      placeholder="#ffffff or rgb(255,255,255)"
                                    />
                                    {data.bgColor && (
                                      <button
                                        type="button"
                                        onClick={() => handleSectionFieldChange(idx, 'bgColor', '')}
                                        className="text-[10px] px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-semibold"
                                      >
                                        Clear
                                      </button>
                                    )}
                                  </div>
                                  {data.bgColor && (
                                    <div className="mt-2 h-8 rounded-lg border border-slate-200 dark:border-slate-700" style={{ backgroundColor: data.bgColor }} />
                                  )}
                                </div>

                                {/* Main Heading & Subheading */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                      Main Heading
                                    </label>
                                    <input
                                      type="text"
                                      value={data.heading || data.title || ''}
                                      onChange={(e) => handleSectionFieldChange(idx, 'heading', e.target.value)}
                                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500 font-semibold"
                                      placeholder="Main section heading"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                      Subheading / Eyebrow Badge
                                    </label>
                                    <input
                                      type="text"
                                      value={data.subheading || data.eyebrow || data.tagline || ''}
                                      onChange={(e) => handleSectionFieldChange(idx, 'subheading', e.target.value)}
                                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                      placeholder="Eyebrow or subtitle"
                                    />
                                  </div>
                                </div>

                                {/* Description / Copy */}
                                {showDescriptionField && (
                                  <div>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                      Description Copy / Paragraph
                                    </label>
                                    <textarea
                                      rows={3}
                                      value={data.description ?? data.content ?? data.subtitle ?? DEFAULT_HOME_SECTION_COPY[section.id]?.description ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        const nextSections = [...(activePage.sections || [])];
                                        const target = { ...(nextSections[idx] || {}) };
                                        const nextData = { ...(target.data || target.section_data || {}), description: val };
                                        if (nextData.content !== undefined) nextData.content = val;
                                        if (nextData.subtitle !== undefined) nextData.subtitle = val;
                                        target.data = nextData;
                                        target.section_data = nextData;
                                        nextSections[idx] = target;
                                        mutateActivePage({ ...activePage, sections: nextSections });
                                      }}
                                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500 resize-y leading-relaxed"
                                      placeholder="Section descriptive body copy..."
                                    />
                                  </div>
                                )}

                                {/* Primary Image with Media Library & Image History */}
                                {showImageField && (
                                  <div>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                      Primary Image Asset / Background Photography
                                    </label>
                                    <div className="flex gap-2 items-center flex-wrap sm:flex-nowrap">
                                      <input
                                        type="text"
                                        value={currentImg}
                                        onChange={(e) => handleSectionFieldChange(idx, imgField, e.target.value)}
                                        className="flex-1 min-w-[200px] text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono outline-none focus:border-indigo-500"
                                        placeholder="/city-office-skyline.jpg or https://..."
                                      />
                                      <button
                                        type="button"
                                        onClick={() => openMediaPickerFor(idx, imgField)}
                                        className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs shrink-0"
                                      >
                                        <ImageIcon className="w-3.5 h-3.5" />
                                        <span>Media Library</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => openImageHistoryFor(section, imgField, currentImg)}
                                        className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 shrink-0"
                                        title="View previously used images for this section and restore"
                                      >
                                        <History className="w-3.5 h-3.5 text-indigo-500" />
                                        <span>Image History</span>
                                      </button>
                                    </div>
                                    {currentImg && (
                                      <div className="mt-2 w-28 h-16 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100">
                                        <img
                                          src={resolveImageUrl(currentImg)}
                                          alt="Section preview"
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Secondary Image (if present or supported) */}
                                {data.secondaryImageUrl !== undefined && (
                                  <div>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                      Secondary Image Asset
                                    </label>
                                    <div className="flex gap-2 items-center flex-wrap sm:flex-nowrap">
                                      <input
                                        type="text"
                                        value={data.secondaryImageUrl || ''}
                                        onChange={(e) => handleSectionFieldChange(idx, 'secondaryImageUrl', e.target.value)}
                                        className="flex-1 min-w-[200px] text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono outline-none focus:border-indigo-500"
                                        placeholder="/blue-glass-tower-angle.jpg"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => openMediaPickerFor(idx, 'secondaryImageUrl')}
                                        className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs shrink-0"
                                      >
                                        <ImageIcon className="w-3.5 h-3.5" />
                                        <span>Media Library</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => openImageHistoryFor(section, 'secondaryImageUrl', data.secondaryImageUrl)}
                                        className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 shrink-0"
                                      >
                                        <History className="w-3.5 h-3.5 text-indigo-500" />
                                        <span>Image History</span>
                                      </button>
                                    </div>
                                    {data.secondaryImageUrl && (
                                      <div className="mt-2 w-28 h-16 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100">
                                        <img
                                          src={resolveImageUrl(data.secondaryImageUrl)}
                                          alt="Secondary preview"
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Contact Form Channels & Office Details */}
                                {(section.type === 'contact_form' ||
                                  section.section_type === 'contact_form' ||
                                  section.id === 'sec_cnt_form' ||
                                  (activePage?.slug === 'contact' && idx === 1)) && (
                                  <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                      Contact Channels, Offices &amp; Checklist
                                    </h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                      <div>
                                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                          Direct Email
                                        </label>
                                        <input
                                          type="email"
                                          value={data.email ?? 'contact@bothrabuildtech.com'}
                                          onChange={(e) => handleSectionFieldChange(idx, 'email', e.target.value)}
                                          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                          Phone Number
                                        </label>
                                        <input
                                          type="text"
                                          value={data.phone ?? '+91 141 237 8900'}
                                          onChange={(e) => handleSectionFieldChange(idx, 'phone', e.target.value)}
                                          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                          WhatsApp Number
                                        </label>
                                        <input
                                          type="text"
                                          value={data.whatsapp ?? '+91 141 237 8900'}
                                          onChange={(e) => handleSectionFieldChange(idx, 'whatsapp', e.target.value)}
                                          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                        />
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                      <div className="space-y-2">
                                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                          Office 1 Title &amp; Address
                                        </label>
                                        <input
                                          type="text"
                                          value={data.office1Title ?? 'Jaipur (HQ)'}
                                          onChange={(e) => handleSectionFieldChange(idx, 'office1Title', e.target.value)}
                                          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                        />
                                        <textarea
                                          rows={3}
                                          value={data.office1Address ?? 'Bothra Tower, M.I. Road,\n4th Floor, C-Scheme,\nJaipur, Rajasthan 302001'}
                                          onChange={(e) => handleSectionFieldChange(idx, 'office1Address', e.target.value)}
                                          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                          Office 2 Title &amp; Address
                                        </label>
                                        <input
                                          type="text"
                                          value={data.office2Title ?? 'Corporate Office'}
                                          onChange={(e) => handleSectionFieldChange(idx, 'office2Title', e.target.value)}
                                          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                        />
                                        <textarea
                                          rows={3}
                                          value={data.office2Address ?? 'Bothra House, Civil Lines,\nNear High Court Circle,\nJodhpur, Rajasthan 342001'}
                                          onChange={(e) => handleSectionFieldChange(idx, 'office2Address', e.target.value)}
                                          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                        />
                                      </div>
                                    </div>

                                    <div>
                                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                        Checklist Heading
                                      </label>
                                      <input
                                        type="text"
                                        value={data.benefitsHeading ?? 'Working with us, you can'}
                                        onChange={(e) => handleSectionFieldChange(idx, 'benefitsHeading', e.target.value)}
                                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                      />
                                    </div>

                                    <div>
                                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                        Checklist Items (one per line)
                                      </label>
                                      <textarea
                                        rows={4}
                                        value={
                                          data.benefitsText ??
                                          'Improve structural longevity and architectural distinction\nSustainable engineering with certified environmental standards\nAccelerate project milestone delivery with complete transparency\nComprehensive asset governance and long-term facility support'
                                        }
                                        onChange={(e) => handleSectionFieldChange(idx, 'benefitsText', e.target.value)}
                                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                      />
                                    </div>
                                  </div>
                                )}

                                {/* Achievements: Skill Bars & Metric Counters */}
                                {(section.id === 'sec_fnd_metrics' || rawType === 'statistics') && (() => {
                                  const defaultSkills = [
                                    { label: 'Architectural Planning', percentage: 85 },
                                    { label: 'Structural Engineering', percentage: 90 },
                                    { label: 'Sustainable Development', percentage: 77 },
                                  ];
                                  const defaultMetrics = [
                                    { value: '20+', label: 'Years of Legacy' },
                                    { value: '1,000+', label: 'Developments Delivered' },
                                    { value: '300+', label: 'Trusted Clients' },
                                    { value: '64', label: 'Industry Honors' },
                                  ];
                                  const skillsList = Array.isArray(data.skills) && data.skills.length > 0 ? data.skills : defaultSkills;
                                  const metricsList = Array.isArray(data.metrics) && data.metrics.length > 0 ? data.metrics : defaultMetrics;
                                  return (
                                    <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                                      <div>
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
                                          Skill Bars
                                        </h4>
                                        <div className="space-y-2">
                                          {skillsList.map((sk, sIdx) => (
                                            <div key={sIdx} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                              <input
                                                type="text"
                                                value={sk.label || ''}
                                                onChange={(e) => {
                                                  const next = skillsList.map((item, i) => i === sIdx ? { ...item, label: e.target.value } : item);
                                                  handleSectionFieldChange(idx, 'skills', next);
                                                }}
                                                placeholder="Skill label"
                                                className="sm:col-span-2 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                                              />
                                              <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                value={sk.percentage ?? 80}
                                                onChange={(e) => {
                                                  const next = skillsList.map((item, i) => i === sIdx ? { ...item, percentage: Number(e.target.value) } : item);
                                                  handleSectionFieldChange(idx, 'skills', next);
                                                }}
                                                placeholder="%"
                                                className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                                              />
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                      <div>
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
                                          Achievement Counters
                                        </h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                          {metricsList.map((m, mIdx) => (
                                            <div key={mIdx} className="flex gap-2">
                                              <input
                                                type="text"
                                                value={m.value || ''}
                                                onChange={(e) => {
                                                  const next = metricsList.map((item, i) => i === mIdx ? { ...item, value: e.target.value } : item);
                                                  handleSectionFieldChange(idx, 'metrics', next);
                                                }}
                                                placeholder="e.g. 20+"
                                                className="w-24 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                                              />
                                              <input
                                                type="text"
                                                value={m.label || ''}
                                                onChange={(e) => {
                                                  const next = metricsList.map((item, i) => i === mIdx ? { ...item, label: e.target.value } : item);
                                                  handleSectionFieldChange(idx, 'metrics', next);
                                                }}
                                                placeholder="Label"
                                                className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                                              />
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })()}


                                {/* Timeline / Process Steps (Plan, Build, Deliver) */}
                                {(rawType === 'timeline' ||
                                  section.id === 'sec_process' ||
                                  section.id === 'sec_home_process') && (() => {
                                  const defaultSteps = [
                                    { number: '01', title: 'Plan', description: 'Start with place, people and purpose.' },
                                    { number: '02', title: 'Build', description: 'Bring the vision into physical form.' },
                                    { number: '03', title: 'Deliver', description: 'Create a lasting sense of place.' },
                                  ];
                                  const stepsList = Array.isArray(data.steps) && data.steps.length > 0 ? data.steps : defaultSteps;
                                  return (
                                    <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                                      <div className="flex items-center justify-between">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                          Process Steps (Plan, Build, Deliver)
                                        </h4>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleSectionFieldChange(idx, 'steps', [
                                              ...stepsList,
                                              { number: String(stepsList.length + 1).padStart(2, '0'), title: '', description: '' },
                                            ])
                                          }
                                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-[11px] font-semibold"
                                        >
                                          <Plus className="w-3 h-3" />
                                          <span>Add Step</span>
                                        </button>
                                      </div>

                                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                        {stepsList.map((step, sIdx) => (
                                          <div key={sIdx} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/30 space-y-2">
                                            <div className="flex items-center justify-between gap-2">
                                              <input
                                                type="text"
                                                value={step.number || ''}
                                                onChange={(e) => {
                                                  const next = stepsList.map((s, i) => (i === sIdx ? { ...s, number: e.target.value } : s));
                                                  handleSectionFieldChange(idx, 'steps', next);
                                                }}
                                                className="w-14 text-xs font-mono font-bold px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                                placeholder="01"
                                              />
                                              {stepsList.length > 1 && (
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    const next = stepsList.filter((_, i) => i !== sIdx);
                                                    handleSectionFieldChange(idx, 'steps', next);
                                                  }}
                                                  className="p-1 text-slate-400 hover:text-rose-600"
                                                  title="Remove step"
                                                >
                                                  <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                              )}
                                            </div>
                                            <input
                                              type="text"
                                              value={step.title || ''}
                                              onChange={(e) => {
                                                const next = stepsList.map((s, i) => (i === sIdx ? { ...s, title: e.target.value } : s));
                                                handleSectionFieldChange(idx, 'steps', next);
                                              }}
                                              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                              placeholder="Step title (e.g. Plan)"
                                            />
                                            <textarea
                                              rows={2}
                                              value={step.description || step.copy || ''}
                                              onChange={(e) => {
                                                const next = stepsList.map((s, i) =>
                                                  i === sIdx ? { ...s, description: e.target.value, copy: e.target.value } : s
                                                );
                                                handleSectionFieldChange(idx, 'steps', next);
                                              }}
                                              className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white resize-none"
                                              placeholder="Step description..."
                                            />
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })()}

                                {/* Our Family Legacy Timeline Editor (Text-Only Alternating Spine) */}
                                {(rawType === 'family_legacy' || section.id === 'sec_about_legacy') && (() => {
                                  const defaultLegacyEntries = [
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
                                  ];
                                  const entries = Array.isArray(data.entries) && data.entries.length > 0
                                    ? data.entries
                                    : defaultLegacyEntries;

                                  const updateEntries = (nextEntries) => {
                                    handleSectionFieldChange(idx, 'entries', nextEntries);
                                  };

                                  const moveEntry = (fromIdx, toIdx) => {
                                    if (toIdx < 0 || toIdx >= entries.length || fromIdx === toIdx) return;
                                    const next = [...entries];
                                    const [moved] = next.splice(fromIdx, 1);
                                    next.splice(toIdx, 0, moved);
                                    updateEntries(next);
                                  };

                                  return (
                                    <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                          <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-amber-400">
                                            Our Family Legacy Timeline (Text-Only)
                                          </h4>
                                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                            Drag &amp; drop cards or use Move Up / Move Down to reorder. Entries alternate Right / Left along the center spine on the live website.
                                          </p>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateEntries([
                                              ...entries,
                                              {
                                                id: `leg_${Date.now()}`,
                                                period: '',
                                                subtitle: '',
                                                title: '',
                                                description: '',
                                              },
                                            ])
                                          }
                                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs"
                                        >
                                          <Plus className="w-3.5 h-3.5" />
                                          <span>Add Timeline Entry</span>
                                        </button>
                                      </div>

                                      {/* Visual Alternating Center-Spine Timeline */}
                                      <div className="relative py-4">
                                        <div
                                          className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-px bg-slate-200 dark:bg-slate-700"
                                          aria-hidden="true"
                                        />
                                        <div className="space-y-5">
                                          {entries.map((entry, eIdx) => {
                                            const isRight = eIdx % 2 === 0;
                                            const isDragging = draggedLegacyIdx === eIdx;
                                            return (
                                              <div
                                                key={entry.id || eIdx}
                                                draggable
                                                onDragStart={() => setDraggedLegacyIdx(eIdx)}
                                                onDragOver={(e) => e.preventDefault()}
                                                onDrop={() => {
                                                  if (draggedLegacyIdx !== null && draggedLegacyIdx !== eIdx) {
                                                    moveEntry(draggedLegacyIdx, eIdx);
                                                  }
                                                  setDraggedLegacyIdx(null);
                                                }}
                                                onDragEnd={() => setDraggedLegacyIdx(null)}
                                                className={`relative flex ${isRight ? 'md:justify-end' : 'md:justify-start'}`}
                                              >
                                                {/* Center Spine Dot */}
                                                <span
                                                  className="hidden md:block absolute top-5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-indigo-600 dark:bg-amber-400 ring-4 ring-white dark:ring-slate-900 z-10"
                                                  aria-hidden="true"
                                                />
                                                <div
                                                  className={`w-full md:w-[calc(50%-24px)] p-3.5 rounded-xl border transition-all ${
                                                    isDragging
                                                      ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30 opacity-70'
                                                      : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-600'
                                                  } space-y-2.5`}
                                                >
                                                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/70 dark:border-slate-800">
                                                    <div className="flex items-center gap-2">
                                                      <span
                                                        className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                                        title="Drag to reorder"
                                                      >
                                                        <GripVertical className="w-4 h-4" />
                                                      </span>
                                                      <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                                                        #{eIdx + 1}
                                                      </span>
                                                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                                        {isRight ? 'Right Side' : 'Left Side'}
                                                      </span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                      <button
                                                        type="button"
                                                        disabled={eIdx === 0}
                                                        onClick={() => moveEntry(eIdx, eIdx - 1)}
                                                        className="p-1 rounded text-slate-500 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-30"
                                                        title="Move Up"
                                                      >
                                                        <ChevronUp className="w-3.5 h-3.5" />
                                                      </button>
                                                      <button
                                                        type="button"
                                                        disabled={eIdx === entries.length - 1}
                                                        onClick={() => moveEntry(eIdx, eIdx + 1)}
                                                        className="p-1 rounded text-slate-500 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-30"
                                                        title="Move Down"
                                                      >
                                                        <ChevronDown className="w-3.5 h-3.5" />
                                                      </button>
                                                      <button
                                                        type="button"
                                                        onClick={() => {
                                                          const next = entries.filter((_, i) => i !== eIdx);
                                                          updateEntries(next);
                                                        }}
                                                        className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-white dark:hover:bg-slate-800"
                                                        title="Delete entry"
                                                      >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                      </button>
                                                    </div>
                                                  </div>

                                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                    <div>
                                                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                                                        Year / Period
                                                      </label>
                                                      <input
                                                        type="text"
                                                        value={entry.period || ''}
                                                        onChange={(e) => {
                                                          const next = entries.map((item, i) =>
                                                            i === eIdx ? { ...item, period: e.target.value } : item
                                                          );
                                                          updateEntries(next);
                                                        }}
                                                        className="w-full text-xs font-mono px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                                        placeholder="e.g. 1985–1995"
                                                      />
                                                    </div>
                                                    <div>
                                                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                                                        Subtitle (Eyebrow)
                                                      </label>
                                                      <input
                                                        type="text"
                                                        value={entry.subtitle || ''}
                                                        onChange={(e) => {
                                                          const next = entries.map((item, i) =>
                                                            i === eIdx ? { ...item, subtitle: e.target.value } : item
                                                          );
                                                          updateEntries(next);
                                                        }}
                                                        className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                                        placeholder="e.g. Founding Roots"
                                                      />
                                                    </div>
                                                  </div>

                                                  <div>
                                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                                                      Title
                                                    </label>
                                                    <input
                                                      type="text"
                                                      value={entry.title || ''}
                                                      onChange={(e) => {
                                                        const next = entries.map((item, i) =>
                                                          i === eIdx ? { ...item, title: e.target.value } : item
                                                        );
                                                        updateEntries(next);
                                                      }}
                                                      className="w-full text-xs font-semibold px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                                      placeholder="e.g. THE FOUNDATION"
                                                    />
                                                  </div>

                                                  <div>
                                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                                                      Description (Text-Only)
                                                    </label>
                                                    <textarea
                                                      rows={3}
                                                      value={entry.description || ''}
                                                      onChange={(e) => {
                                                        const next = entries.map((item, i) =>
                                                          i === eIdx ? { ...item, description: e.target.value } : item
                                                        );
                                                        updateEntries(next);
                                                      }}
                                                      className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white resize-y outline-none focus:border-indigo-500"
                                                      placeholder="Write milestone details..."
                                                    />
                                                  </div>
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })()}

                                {/* FAQ Accordion Items Editor (for FAQ sections) */}
                                {rawType === 'faq' && (() => {
                                  const defaultFaqSeed = [
                                    {
                                      question: 'Where can I find current project details?',
                                      answer: 'Project names, locations and development status will be published here once verified.',
                                    },
                                    {
                                      question: 'How can I contact Bothra Buildtech?',
                                      answer: 'You can reach our team through the Contact page or via email at supportbothrabuildtech@gmail.com.',
                                    },
                                    {
                                      question: 'Are the listed businesses part of the group?',
                                      answer: 'Yes, Bothra International, Bothra Tea Company, and Bodhi International School are part of the broader Bothra Group ecosystem.',
                                    },
                                  ];
                                  const faqItems = Array.isArray(data.items) && data.items.length > 0
                                    ? data.items
                                    : (Array.isArray(data.faqs) && data.faqs.length > 0 ? data.faqs : defaultFaqSeed);

                                  return (
                                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 space-y-2.5">
                                      <div className="flex items-center justify-between">
                                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                          FAQ Accordion Items ({faqItems.length})
                                        </label>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const next = [...faqItems, { question: '', answer: '' }];
                                            handleSectionFieldChange(idx, 'items', next);
                                          }}
                                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold border border-indigo-200/70 dark:border-indigo-800/50 hover:bg-indigo-100"
                                        >
                                          <Plus className="w-3 h-3" />
                                          <span>Add Question</span>
                                        </button>
                                      </div>
                                      <div className="space-y-2">
                                        {faqItems.map((item, fIdx) => (
                                          <div
                                            key={fIdx}
                                            className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-2"
                                          >
                                            <div className="flex items-center gap-2">
                                              <input
                                                type="text"
                                                value={item.question || ''}
                                                onChange={(e) => {
                                                  const next = faqItems.map((q, i) =>
                                                    i === fIdx ? { ...q, question: e.target.value } : q
                                                  );
                                                  handleSectionFieldChange(idx, 'items', next);
                                                }}
                                                placeholder="Question..."
                                                className="flex-1 text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
                                              />
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  const next = faqItems.filter((_, i) => i !== fIdx);
                                                  handleSectionFieldChange(idx, 'items', next);
                                                }}
                                                className="p-1.5 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                                title="Remove question"
                                              >
                                                <Trash2 className="w-3.5 h-3.5" />
                                              </button>
                                            </div>
                                            <textarea
                                              rows={2}
                                              value={item.answer || ''}
                                              onChange={(e) => {
                                                const next = faqItems.map((q, i) =>
                                                  i === fIdx ? { ...q, answer: e.target.value } : q
                                                );
                                                handleSectionFieldChange(idx, 'items', next);
                                              }}
                                              placeholder="Answer..."
                                              className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white resize-y"
                                            />
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })()}


                                {/* Section Action Buttons */}
                                {showButtonFields && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                                    <div>
                                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                        Primary Button Text
                                      </label>
                                      <input
                                        type="text"
                                        value={data.buttonLabel ?? data.primaryBtnLabel ?? DEFAULT_HOME_SECTION_COPY[section.id]?.buttonLabel ?? ''}
                                        onChange={(e) => {
                                          handleSectionFieldChange(idx, 'buttonLabel', e.target.value);
                                          handleSectionFieldChange(idx, 'primaryBtnLabel', e.target.value);
                                        }}
                                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                        placeholder="e.g. Explore projects"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                        Destination URL
                                      </label>
                                      <input
                                        type="text"
                                        value={data.buttonUrl ?? data.primaryBtnUrl ?? DEFAULT_HOME_SECTION_COPY[section.id]?.buttonUrl ?? ''}
                                        onChange={(e) => {
                                          handleSectionFieldChange(idx, 'buttonUrl', e.target.value);
                                          handleSectionFieldChange(idx, 'primaryBtnUrl', e.target.value);
                                        }}
                                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500 font-mono"
                                        placeholder="/projects or https://..."
                                      />
                                    </div>
                                  </div>
                                )}

                                {/* Secondary Button (For Hero & CTA sections) */}
                                {(rawType === 'hero' || rawType === 'cta' || data.secondaryBtnLabel !== undefined) && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                        Secondary Button Text
                                      </label>
                                      <input
                                        type="text"
                                        value={data.secondaryBtnLabel || ''}
                                        onChange={(e) => handleSectionFieldChange(idx, 'secondaryBtnLabel', e.target.value)}
                                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                        placeholder="e.g. Discover our story"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                        Secondary Destination URL
                                      </label>
                                      <input
                                        type="text"
                                        value={data.secondaryBtnUrl || ''}
                                        onChange={(e) => handleSectionFieldChange(idx, 'secondaryBtnUrl', e.target.value)}
                                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500 font-mono"
                                        placeholder="/about-us"
                                      />
                                    </div>
                                  </div>
                                )}

                                {/* Featured Projects Visible Statuses Filter */}
                                {(rawType === 'featured_projects' || section.id === 'sec_home_projects' || section.id === 'sec_featured') && (() => {
                                  const defaultStatuses = ['Completed', 'Ongoing', 'Upcoming'];
                                  const currentStatuses = Array.isArray(data.visibleStatuses)
                                    ? data.visibleStatuses
                                    : defaultStatuses;
                                  const allStatusOptions = Array.from(
                                    new Set([...defaultStatuses, ...currentStatuses])
                                  );
                                  const toggleStatus = (statusLabel) => {
                                    const exists = currentStatuses.some(
                                      (s) => String(s).toLowerCase() === statusLabel.toLowerCase()
                                    );
                                    const next = exists
                                      ? currentStatuses.filter(
                                          (s) => String(s).toLowerCase() !== statusLabel.toLowerCase()
                                        )
                                      : [...currentStatuses, statusLabel];
                                    handleSectionFieldChange(idx, 'visibleStatuses', next);
                                  };
                                  return (
                                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5">
                                      <div className="flex items-center justify-between gap-2">
                                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                          Visible Project Statuses (1 Card Per Status)
                                        </label>
                                        <button
                                          type="button"
                                          onClick={() => handleSectionFieldChange(idx, 'visibleStatuses', defaultStatuses)}
                                          className="text-[11px] font-semibold text-indigo-600 dark:text-amber-400 hover:underline"
                                        >
                                          Select All
                                        </button>
                                      </div>
                                      <div className="flex flex-wrap gap-2">
                                        {allStatusOptions.map((statusLabel) => {
                                          const active = currentStatuses.some(
                                            (s) => String(s).toLowerCase() === statusLabel.toLowerCase()
                                          );
                                          return (
                                            <button
                                              key={statusLabel}
                                              type="button"
                                              onClick={() => toggleStatus(statusLabel)}
                                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                                active
                                                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                                  : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                                              }`}
                                            >
                                              <span
                                                className={`w-2 h-2 rounded-full ${
                                                  active ? 'bg-white' : 'bg-slate-300 dark:bg-slate-600'
                                                }`}
                                              />
                                              <span>{statusLabel}</span>
                                            </button>
                                          );
                                        })}
                                      </div>
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        {currentStatuses.length > 0
                                          ? `Showing 1 project card each for: ${currentStatuses.join(', ')}.`
                                          : 'No statuses selected — no project cards will appear in this section.'}
                                      </p>
                                      {currentStatuses.length > 0 && (() => {
                                        const projectItems = allAssets.filter(
                                          (item) => item.type === 'project' && item.isActive !== false
                                        );
                                        const selectedByStatus = data.selectedProjectsByStatus || {};
                                        return (
                                          <div className="pt-2 grid grid-cols-1 md:grid-cols-3 gap-3">
                                            {currentStatuses.map((statusLabel) => {
                                              const statusKey = String(statusLabel).toLowerCase().trim();
                                              const matchingProjects = projectItems.filter(
                                                (p) => String(p.status || 'ongoing').toLowerCase().trim() === statusKey
                                              );
                                              const currentVal = selectedByStatus[statusKey] || '';
                                              return (
                                                <div key={`pick_${statusKey}`}>
                                                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                                    {statusLabel} Project
                                                  </label>
                                                  <select
                                                    value={currentVal}
                                                    onChange={(e) =>
                                                      handleSectionFieldChange(idx, 'selectedProjectsByStatus', {
                                                        ...selectedByStatus,
                                                        [statusKey]: e.target.value,
                                                      })
                                                    }
                                                    className="w-full text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                                                  >
                                                    <option value="">Auto (Featured / Latest)</option>
                                                    {matchingProjects.map((proj) => {
                                                      const projVal = proj.id || proj._id || proj.slug;
                                                      return (
                                                        <option key={projVal} value={projVal}>
                                                          {proj.title || proj.name}
                                                          {proj.location ? ` — ${proj.location}` : ''}
                                                        </option>
                                                      );
                                                    })}
                                                  </select>
                                                </div>
                                              );
                                            })}
                                          </div>
                                        );
                                      })()}
                                    </div>
                                  );
                                })()}

                                {/* Logo Showcase & Partner Logos Customizer */}
                                {(rawType === 'logo_showcase' || rawType === 'logos' || Array.isArray(data.logos)) && (
                                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <Sparkles className="w-4 h-4 text-indigo-600 dark:text-amber-400" />
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                                          Partner & Accreditation Logos
                                        </h4>
                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200/50 dark:border-indigo-800/50">
                                          {Array.isArray(data.logos) ? data.logos.length : 0} logos
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-2">
                                        <select
                                          value={data.layoutStyle || 'marquee'}
                                          onChange={(e) => handleSectionFieldChange(idx, 'layoutStyle', e.target.value)}
                                          className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-semibold outline-none focus:border-indigo-500"
                                        >
                                          <option value="marquee">Continuous Marquee</option>
                                          <option value="grid">Responsive Grid</option>
                                        </select>

                                        <button
                                          type="button"
                                          onClick={() => handleAddLogoItem(idx)}
                                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition-all"
                                        >
                                          <Plus className="w-3.5 h-3.5" />
                                          <span>Add Logo</span>
                                        </button>
                                      </div>
                                    </div>

                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                                      Display client, partner, or accreditation logos on your website in an animated continuous ticker or responsive grid. Click on any thumbnail to select from Media Library.
                                    </p>

                                    {/* Logos List */}
                                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                                      {Array.isArray(data.logos) && data.logos.length > 0 ? (
                                        data.logos.map((logoItem, lIdx, arr) => (
                                          <div
                                            key={logoItem.id || lIdx}
                                            className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                                          >
                                            <div className="flex items-center gap-2">
                                              <div className="flex flex-col gap-0.5">
                                                <button
                                                  type="button"
                                                  disabled={lIdx === 0}
                                                  onClick={() => handleMoveLogoItem(idx, lIdx, 'up')}
                                                  className="p-0.5 text-slate-400 hover:text-indigo-600 disabled:opacity-20"
                                                  title="Move Up"
                                                >
                                                  <ChevronUp className="w-3 h-3" />
                                                </button>
                                                <button
                                                  type="button"
                                                  disabled={lIdx === arr.length - 1}
                                                  onClick={() => handleMoveLogoItem(idx, lIdx, 'down')}
                                                  className="p-0.5 text-slate-400 hover:text-indigo-600 disabled:opacity-20"
                                                  title="Move Down"
                                                >
                                                  <ChevronDown className="w-3 h-3" />
                                                </button>
                                              </div>

                                              {/* Logo Image Preview & Media Picker */}
                                              <div className="relative group w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden shrink-0">
                                                <img
                                                  src={resolveImageUrl(logoItem.imageUrl || '/favicon.svg')}
                                                  alt={logoItem.name}
                                                  className="w-7 h-7 object-contain"
                                                  onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = '/favicon.svg';
                                                  }}
                                                />
                                                <button
                                                  type="button"
                                                  onClick={() => openMediaPickerFor(idx, `logo_item_image_${lIdx}`)}
                                                  className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity"
                                                  title="Change Logo Image via Media Library"
                                                >
                                                  <ImageIcon className="w-3.5 h-3.5" />
                                                </button>
                                              </div>
                                            </div>

                                            {/* Inputs for Name, Subtitle, and Link */}
                                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                                              <input
                                                type="text"
                                                value={logoItem.name || ''}
                                                onChange={(e) => handleUpdateLogoItem(idx, lIdx, 'name', e.target.value)}
                                                placeholder="Partner / Guild Name"
                                                className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold outline-none focus:border-indigo-500"
                                              />
                                              <input
                                                type="text"
                                                value={logoItem.subtitle || ''}
                                                onChange={(e) => handleUpdateLogoItem(idx, lIdx, 'subtitle', e.target.value)}
                                                placeholder="Accreditation / Certification"
                                                className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 outline-none focus:border-indigo-500"
                                              />
                                            </div>

                                            {/* Delete Logo Button */}
                                            <button
                                              type="button"
                                              onClick={() => handleRemoveLogoItem(idx, lIdx)}
                                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors shrink-0"
                                              title="Remove Logo"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        ))
                                      ) : (
                                        <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center">
                                          <p className="text-xs text-slate-500">No logos added to this section yet.</p>
                                          <button
                                            type="button"
                                            onClick={() => handleAddLogoItem(idx)}
                                            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                                          >
                                            <Plus className="w-3 h-3" />
                                            <span>Add First Logo</span>
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="py-12 text-center text-xs text-slate-400">
                        No sections yet. Click "Add Section" above to insert content.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 2: Page SEO Settings */}
              {activeTab === 'seo' && (
                <div className="p-6 space-y-5">
                  <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200/50 dark:border-indigo-800/50">
                    <h3 className="text-xs font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider">
                      Page-Specific Search Engine Optimization
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      Values configured here govern the document title, meta tags, and Open Graph previews for "{activePage.title}".
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                      Meta Title
                    </label>
                    <input
                      type="text"
                      value={activePage.seo?.title || activePage.seo_title || ''}
                      onChange={(e) => {
                        mutateActivePage({
                          ...activePage,
                          seo: { ...(activePage.seo || {}), title: e.target.value },
                          seo_title: e.target.value,
                        });
                      }}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                      placeholder="e.g. Bothra Buildtech | Building spaces. Shaping tomorrow."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                      Meta Description
                    </label>
                    <textarea
                      rows={3}
                      value={activePage.seo?.description || activePage.seo_description || ''}
                      onChange={(e) => {
                        mutateActivePage({
                          ...activePage,
                          seo: { ...(activePage.seo || {}), description: e.target.value },
                          seo_description: e.target.value,
                        });
                      }}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500 resize-none leading-relaxed"
                      placeholder="150-160 character description for Google search snippets."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                        Canonical URL
                      </label>
                      <input
                        type="text"
                        value={activePage.seo?.canonicalUrl || activePage.canonical_url || ''}
                        onChange={(e) => {
                          mutateActivePage({
                            ...activePage,
                            seo: { ...(activePage.seo || {}), canonicalUrl: e.target.value },
                            canonical_url: e.target.value,
                          });
                        }}
                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                        placeholder="https://bothrabuildtech-mxx9-ten.vercel.app/..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                        Open Graph Image (Social Share)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={activePage.seo?.ogImage || activePage.og_image || ''}
                          onChange={(e) => {
                            mutateActivePage({
                              ...activePage,
                              seo: { ...(activePage.seo || {}), ogImage: e.target.value },
                              og_image: e.target.value,
                            });
                          }}
                          className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-slate-900 dark:text-white outline-none"
                          placeholder="/city-office-skyline.jpg"
                        />
                        <button
                          type="button"
                          onClick={() => openMediaPickerFor(null, 'og_image')}
                          className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                        >
                          Select
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Indexing Toggle */}
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <input
                      type="checkbox"
                      id="indexableToggle"
                      checked={activePage.is_indexable !== false}
                      onChange={(e) => {
                        mutateActivePage({ ...activePage, is_indexable: e.target.checked });
                      }}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <label htmlFor="indexableToggle" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Allow search engines to index this page (robots: index, follow)
                    </label>
                  </div>
                </div>
              )}

              {/* Tab 3: Images & Media */}
              {activeTab === 'media' && (
                <div className="p-6 space-y-5">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Page Images &amp; Media</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Manage all images used across {activePage.title}. Upload, replace, select from library, or remove.
                    </p>
                  </div>
                  <div className="space-y-4">
                    {(activePage.sections || []).map((section, idx) => {
                      const data = section.data || section.section_data || {};
                      const secId = section.id || '';
                      const secType = String(section.type || section.section_type || '').toLowerCase();
                      const defaultImgMap = {
                        sec_home_hero: '/city-office-skyline.jpg',
                        sec_hero: '/city-office-skyline.jpg',
                        sec_home_intro: '/architecture-curved-white-facade.jpg',
                        sec_intro: '/architecture-curved-white-facade.jpg',
                        sec_home_group: '/architecture-geometric-facade.jpg',
                        sec_group: '/architecture-geometric-facade.jpg',
                      };
                      const imgField = data.backgroundImage !== undefined ? 'backgroundImage' : 'imageUrl';
                      const explicitImg =
                        data.backgroundImage !== undefined
                          ? data.backgroundImage
                          : data.imageUrl !== undefined
                            ? data.imageUrl
                            : data.image;
                      const currentImg = explicitImg !== undefined ? explicitImg : (defaultImgMap[secId] || '');
                      const hasSecondaryImg =
                        data.secondaryImageUrl !== undefined ||
                        secId === 'sec_home_intro' ||
                        secId === 'sec_intro';
                      const secondaryImg =
                        data.secondaryImageUrl !== undefined
                          ? data.secondaryImageUrl
                          : (secId === 'sec_home_intro' || secId === 'sec_intro' ? '/blue-glass-tower-angle.jpg' : '');
                      const supportsImage =
                        Boolean(currentImg) ||
                        hasSecondaryImg ||
                        ['hero', 'hero-banner', 'split-content', 'about', 'group', 'image-gallery', 'gallery'].includes(secType) ||
                        Boolean(defaultImgMap[secId]);

                      if (!supportsImage) return null;

                      return (
                        <div key={section.id || idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                          <ImageFieldControl
                            label={data.heading || data.title || section.label || `Section ${idx + 1} Image`}
                            value={currentImg}
                            onChange={(url) => {
                              const nextSections = [...(activePage.sections || [])];
                              const target = { ...(nextSections[idx] || {}) };
                              const nextData = { ...(target.data || target.section_data || {}), [imgField]: url };
                              if (!url) {
                                if (nextData.backgroundImage !== undefined) nextData.backgroundImage = '';
                                if (nextData.imageUrl !== undefined) nextData.imageUrl = '';
                                if (nextData.image !== undefined) nextData.image = '';
                              }
                              target.data = nextData;
                              target.section_data = nextData;
                              nextSections[idx] = target;
                              mutateActivePage({ ...activePage, sections: nextSections });
                            }}
                          />
                          {hasSecondaryImg && (
                            <ImageFieldControl
                              label={`${data.heading || data.title || section.label || `Section ${idx + 1}`} — Secondary Image`}
                              value={secondaryImg}
                              onChange={(url) => handleSectionFieldChange(idx, 'secondaryImageUrl', url)}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 5: Page Settings */}
              {activeTab === 'settings' && (
                <div className="p-6 space-y-5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Page Settings</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Page Title</label>
                      <input
                        type="text"
                        value={activePage.title || ''}
                        onChange={(e) => mutateActivePage({ ...activePage, title: e.target.value })}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Public URL Path</label>
                      <input
                        type="text"
                        readOnly
                        value={activePage.path || `/${activePage.slug}`}
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      disabled={undoStack.length === 0}
                      onClick={handleUndo}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold disabled:opacity-40"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>Undo</span>
                    </button>
                    <button
                      type="button"
                      disabled={redoStack.length === 0}
                      onClick={handleRedo}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold disabled:opacity-40"
                    >
                      <Redo2 className="w-3.5 h-3.5" />
                      <span>Redo</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDiscardChanges}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-semibold"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Discard Unsaved Edits</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Tab 6: Version History & Rollback */}
              {activeTab === 'history' && (
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">Page Version History</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Restore any previously saved draft or published snapshot.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsHistoryDrawerOpen(true)}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Open Detailed Drawer
                    </button>
                  </div>
                  {versionsLoading ? (
                    <p className="text-xs text-slate-400 py-6 text-center">Loading snapshots...</p>
                  ) : versions.length === 0 ? (
                    <p className="text-xs text-slate-500 py-8 text-center">No version snapshots yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                      {versions.map((ver) => (
                        <div key={ver.id || ver._id} className="p-3.5 flex items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[11px] font-bold">v{ver.versionNumber || 1}</span>
                              <span className="text-xs font-semibold text-slate-800 dark:text-white">{ver.summary || 'Revision'}</span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {ver.createdAt ? new Date(ver.createdAt).toLocaleString() : 'Recent'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => promptRestoreVersion(ver)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restore</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              </div>

              {/* Right: Live Preview Panel */}
              <div className={`xl:col-span-4 space-y-4 ${showMobilePreview ? 'block' : 'hidden xl:block'}`}>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm sticky top-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-blue-600" />
                      <span>Live Preview</span>
                    </span>
                    <a
                      href={getPageLiveUrl(activePage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-blue-600"
                      title="Open live website"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {(() => {
                    const heroSec = (activePage.sections || [])[0] || {};
                    const hd = heroSec.data || heroSec.section_data || {};
                    const heroImg = hd.backgroundImage || hd.imageUrl || hd.image || '/city-office-skyline.jpg';
                    return (
                      <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-[4/3] flex items-end">
                        <img
                          src={resolveImageUrl(heroImg)}
                          alt="Live preview"
                          className="absolute inset-0 w-full h-full object-cover opacity-75"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = resolveImageUrl('/city-office-skyline.jpg');
                          }}
                        />
                        <div className="relative z-10 p-4 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent w-full text-white">
                          <h4 className="text-sm font-bold leading-snug">{hd.heading || hd.title || activePage.title}</h4>
                          {(hd.subheading || hd.eyebrow) && (
                            <p className="text-[11px] text-slate-200 mt-1 line-clamp-2">{hd.subheading || hd.eyebrow}</p>
                          )}
                          {(hd.buttonLabel || hd.primaryBtnLabel) && (
                            <span className="inline-block mt-2.5 px-3 py-1 rounded-md bg-amber-400 text-slate-950 text-[10px] font-bold">
                              {hd.buttonLabel || hd.primaryBtnLabel} →
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 text-[11px] text-slate-600 dark:text-slate-300">
                    Changes will be visible on your live website after publishing.
                  </div>
                </div>
              </div>
            </div>
            </div>
          ) : loading ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-sm">
              Loading page editor...
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-sm">
              Select a page from the sidebar to begin editing its sections.
            </div>
          )}
      </div>

      {/* Image History Modal */}
      <ImageHistoryModal
        isOpen={isImageHistoryOpen}
        onClose={() => setIsImageHistoryOpen(false)}
        section={imageHistoryConfig.section}
        field={imageHistoryConfig.field}
        currentValue={imageHistoryConfig.currentValue}
        versions={versions}
        onSelectHistoricalImage={handleRestoreHistoricalImage}
      />

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={mediaPickerConfig.isOpen}
        onClose={() => setMediaPickerConfig({ isOpen: false, targetField: null, sectionIdx: null })}
        onSelect={(url) => {
          handleMediaSelected(url);
        }}
        currentUrl=""
      />

      {/* Section Selector Modal */}
      <SectionSelectorModal
        isOpen={showSectionSelector}
        onClose={() => setShowSectionSelector(false)}
        onSelectSection={handleInsertSection}
      />

      {/* Central Asset Selector Modal */}
      <AssetSelectorModal
        isOpen={assetSelectorConfig.isOpen}
        onClose={() => setAssetSelectorConfig((prev) => ({ ...prev, isOpen: false }))}
        sectionTitle={assetSelectorConfig.sectionTitle}
        assetType={assetSelectorConfig.assetType}
        assignedAssetIds={assetSelectorConfig.assignedIds}
        onSave={handleSaveSectionAssets}
      />
    </div>
  );
}
