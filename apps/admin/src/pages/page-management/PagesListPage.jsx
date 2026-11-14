import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, useParams, useNavigate, useLocation } from 'react-router-dom';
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
} from 'lucide-react';
import pagesService from '../../services/pagesService';
import { contentService, projectsService } from '../../services/contentService';
import { SEED_PAGES, SEED_FALLBACK } from '../../services/fallbackData';
import MediaPickerModal from '../../components/ui/MediaPickerModal';
import SectionSelectorModal from '../../components/cms/SectionSelectorModal';
import VersionHistoryDrawer from '../../components/history/VersionHistoryDrawer';
import VersionComparisonModal from '../../components/history/VersionComparisonModal';
import RestoreConfirmModal from '../../components/history/RestoreConfirmModal';
import ImageHistoryModal from '../../components/history/ImageHistoryModal';
import { getPublicWebsiteUrl, resolveImageUrl } from '../../utils/url';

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

export default function PagesListPage() {
  const { pageSlug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedParam = searchParams.get('selected');

  const [pages, setPages] = useState([]);
  const [selectedPageId, setSelectedPageId] = useState('pg_home');
  const [activeTab, setActiveTab] = useState('sections'); // 'sections', 'reusable', 'seo'
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  // Expanded section indices for accordion view
  const [expandedSections, setExpandedSections] = useState({ 0: true });

  // Reusable items states
  const [projectsList, setProjectsList] = useState([]);
  const [testimonialsList, setTestimonialsList] = useState([]);
  const [faqsList, setFaqsList] = useState([]);
  const [foundersList, setFoundersList] = useState([]);
  const [businessesList, setBusinessesList] = useState([]);

  // Active page draft state & baseline for diffs
  const [activePage, setActivePage] = useState(null);
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState(null);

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
    if (matched && matched.id !== selectedPageId) {
      setSelectedPageId(matched.id);
      const deepClone = JSON.parse(JSON.stringify(matched));
      setActivePage(deepClone);
      setLastSavedSnapshot(JSON.parse(JSON.stringify(matched)));
      setUndoStack([]);
      setRedoStack([]);
      setExpandedSections({ 0: true });
      loadVersions(matched.id);
    }
  }, [currentRouteSlug, pages]);

  const findMatchingPage = (slugOrId, list) => {
    if (!slugOrId || !list || list.length === 0) return list[0];
    const s = slugOrId.toLowerCase().replace(/^\//, '');
    return (
      list.find(
        (p) =>
          p.id?.toLowerCase() === s ||
          p.slug?.toLowerCase() === s ||
          p.path?.toLowerCase().replace(/^\//, '') === s ||
          (s === 'home' && (p.slug === 'home' || p.path === '/' || p.id === 'pg_home')) ||
          (s === 'insights' && (p.slug === 'blogs' || p.id === 'pg_blogs')) ||
          (s === 'our-story' && (p.slug === 'about-us' || p.id === 'pg_about')) ||
          (s === 'founders' && (p.slug === 'founders' || p.id === 'pg_founders')) ||
          (s === 'funders' && (p.slug === 'founders' || p.id === 'pg_founders'))
      ) || list[0]
    );
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [pagesRes, prjRes, testRes, faqRes, fndRes, bizRes] = await Promise.all([
        pagesService.getPages({ per_page: 50 }),
        projectsService.getProjects({}),
        contentService.getTestimonials(),
        contentService.getFaqs(),
        contentService.getFounders(),
        contentService.getBusinesses(),
      ]);

      const loadedPages =
        pagesRes.success && pagesRes.data && pagesRes.data.length > 0 ? pagesRes.data : SEED_PAGES;

      setPages(loadedPages);

      const matched = findMatchingPage(currentRouteSlug, loadedPages);
      setSelectedPageId(matched?.id || 'pg_home');
      const clone = JSON.parse(JSON.stringify(matched || SEED_PAGES[0]));
      setActivePage(clone);
      setLastSavedSnapshot(JSON.parse(JSON.stringify(clone)));
      setUndoStack([]);
      setRedoStack([]);

      // Load versions for initial page
      loadVersions(matched?.id || 'pg_home');

      // Reusable datasets
      setProjectsList(prjRes.data || SEED_FALLBACK.projects);
      setTestimonialsList(testRes.data || SEED_FALLBACK.testimonials);
      setFaqsList(faqRes.data || SEED_FALLBACK.faqs);
      setFoundersList(fndRes.data || SEED_FALLBACK.founders);
      setBusinessesList(bizRes.data || SEED_FALLBACK.businesses);
    } catch (err) {
      console.error('Failed to load CMS data:', err);
      setPages(SEED_PAGES);
      setActivePage(JSON.parse(JSON.stringify(SEED_PAGES[0])));
      setLastSavedSnapshot(JSON.parse(JSON.stringify(SEED_PAGES[0])));
      loadVersions('pg_home');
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
    const clone = JSON.parse(JSON.stringify(page));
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

  const handleMoveSection = (index, direction) => {
    if (!activePage) return;
    mutateActivePage((prev) => {
      const sections = [...prev.sections];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= sections.length) return prev;

      const temp = sections[index];
      sections[index] = sections[targetIndex];
      sections[targetIndex] = temp;

      sections.forEach((s, idx) => {
        s.display_order = idx + 1;
      });

      return { ...prev, sections };
    });
    setExpandedSections({ [direction === 'up' ? index - 1 : index + 1]: true });
  };

  const handleRemoveSection = (index) => {
    if (!activePage) return;
    const secName = activePage.sections[index]?.label || 'this section';
    if (window.confirm(`Are you sure you want to remove ${secName}? (You can undo with Ctrl+Z)`)) {
      mutateActivePage((prev) => {
        const sections = prev.sections.filter((_, idx) => idx !== index);
        sections.forEach((s, idx) => {
          s.display_order = idx + 1;
        });
        return { ...prev, sections };
      });
      setStatusMessage({ type: 'info', text: `Removed section. Press Ctrl+Z to undo.` });
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  const handleInsertSection = (def) => {
    if (!activePage) return;
    const newSection = {
      id: `sec_${def.type}_${Date.now()}`,
      section_type: def.type,
      label: def.label,
      is_enabled: true,
      display_order: (activePage.sections?.length || 0) + 1,
      section_data: {
        heading: def.label,
        subheading: 'New section subtitle',
        description: 'Section descriptive text...',
        buttonLabel: 'Learn more',
        buttonUrl: '#',
      },
    };

    mutateActivePage((prev) => {
      const sections = [...(prev.sections || []), newSection];
      return { ...prev, sections };
    });
    setExpandedSections({ [(activePage.sections?.length || 0)]: true });
    setStatusMessage({ type: 'success', text: `Added "${def.label}" section.` });
    setTimeout(() => setStatusMessage(null), 3000);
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
    } else if (mediaPickerConfig.sectionIdx !== null && mediaPickerConfig.targetField) {
      handleSectionFieldChange(mediaPickerConfig.sectionIdx, mediaPickerConfig.targetField, url);
    }
    setMediaPickerConfig({ isOpen: false, targetField: null, sectionIdx: null });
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

  // Save / Publish with Version Snapshot Generation
  const handleSavePage = async (statusToSet = null) => {
    if (!activePage) return;
    setSaving(true);

    const targetStatus = statusToSet || activePage.status || 'published';
    const payload = {
      ...activePage,
      status: targetStatus,
      updatedAt: new Date().toISOString(),
    };

    // Calculate diff between lastSavedSnapshot and new payload
    const { summary, changes } = computePageDiff(lastSavedSnapshot || activePage, payload);

    try {
      // 1. Update the live page in database / storage
      const res = await pagesService.updatePage(activePage.id, payload);

      if (res.success || res.data) {
        // 2. Automatically record recoverable version snapshot
        await pagesService.createVersion(activePage.id, {
          snapshot: payload,
          status: targetStatus,
          summary: summary || `${targetStatus === 'published' ? 'Published' : 'Saved'} content revision`,
          changes: changes || [],
          author: { name: 'Dushyant Bothra', email: 'admin@bothrabuildtech.com' },
        });

        // 3. Update local pages list & dispatch live event for frontend
        const updatedPages = pages.map((p) => (p.id === activePage.id ? payload : p));
        setPages(updatedPages);
        setActivePage(payload);
        setLastSavedSnapshot(JSON.parse(JSON.stringify(payload)));
        setUndoStack([]);
        setRedoStack([]);

        try {
          localStorage.setItem('bothra_admin_pages', JSON.stringify(updatedPages));
          window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key: 'pages', items: updatedPages } }));
        } catch {}

        // Reload version history list
        await loadVersions(activePage.id);

        setStatusMessage({
          type: 'success',
          text: targetStatus === 'published' ? 'Page published live to public website!' : 'Draft version saved successfully.',
        });
        setTimeout(() => setStatusMessage(null), 3500);
      } else {
        alert(res.message || 'Error saving page changes');
      }
    } catch (err) {
      console.error('Error in save/publish flow:', err);
      alert('Failed to save page changes.');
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
        status: activePage.status || 'draft',
        summary: `Pre-restore safety backup (prior to Version ${version.versionNumber})`,
        changes: [{ field: 'Safety Backup', changeType: 'modified', details: `Automatic backup before restoring Version ${version.versionNumber}` }],
        author: { name: 'Dushyant Bothra', email: 'admin@bothrabuildtech.com' },
      });

      // 2. Perform restore
      const res = await pagesService.restoreVersion(activePage.id, version.id || version._id);

      const restoredSnapshot = res.data?.snapshot || version.snapshot || version;
      if (restoredSnapshot) {
        const payload = {
          ...restoredSnapshot,
          id: activePage.id,
          slug: activePage.slug,
          updatedAt: new Date().toISOString(),
        };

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
          status: activePage.status || 'draft',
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

  // Reusable Items Update Handlers
  const handleUpdateProject = (index, field, value) => {
    const list = [...projectsList];
    list[index][field] = value;
    setProjectsList(list);
    try {
      localStorage.setItem('bothra_admin_projects', JSON.stringify(list));
      window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key: 'projects', items: list } }));
    } catch {}
  };

  const handleUpdateFaq = (index, field, value) => {
    const list = [...faqsList];
    list[index][field] = value;
    setFaqsList(list);
    try {
      localStorage.setItem('bothra_admin_faqs', JSON.stringify(list));
      window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key: 'faqs', items: list } }));
    } catch {}
  };

  const handleUpdateTestimonial = (index, field, value) => {
    const list = [...testimonialsList];
    list[index][field] = value;
    setTestimonialsList(list);
    try {
      localStorage.setItem('bothra_admin_testimonials', JSON.stringify(list));
      window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key: 'testimonials', items: list } }));
    } catch {}
  };

  const filteredPages = pages.filter((p) => {
    const q = searchQuery.toLowerCase();
    return !q || p.title.toLowerCase().includes(q) || (p.path && p.path.toLowerCase().includes(q));
  });

  const getPageLiveUrl = (page) => {
    const base = getPublicWebsiteUrl();
    const cleanPath = (page?.path || `/${page?.slug || ''}`).replace(/^\//, '');
    return cleanPath ? `${base}/${cleanPath}` : base;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast Notification */}
      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between border border-emerald-200 dark:border-emerald-800/60 shadow-sm animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{statusMessage.text}</span>
          </div>
          <button type="button" onClick={() => setStatusMessage(null)} className="text-emerald-600 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Split Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================= */}
        {/* LEFT COLUMN: All 9 Website Pages Discoverable List */}
        {/* ========================================================= */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          {/* List Header */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Website Pages</h2>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300">
                {filteredPages.length} Pages
              </span>
            </div>

            {/* Search Box */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Filter pages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Pages Scroll List */}
          <div className="divide-y divide-slate-100 dark:border-slate-800/80 max-h-[750px] overflow-y-auto">
            {filteredPages.map((page) => {
              const isSelected = activePage && activePage.id === page.id;
              const sectionsCount = page.sections ? page.sections.length : 0;
              const isPub = page.status === 'published';

              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => selectPage(page)}
                  className={`w-full text-left p-3.5 transition-all flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-l-4 border-indigo-600'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {page.title}
                      </span>
                      {isPub ? (
                        <span className="w-2 h-2 rounded-full bg-emerald-500" title="Published" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-amber-500" title="Draft" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 truncate">
                        {page.path || `/${page.slug}`}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {sectionsCount} {sectionsCount === 1 ? 'section' : 'sections'}
                      </span>
                    </div>
                  </div>

                  <ArrowRight
                    className={`w-3.5 h-3.5 flex-shrink-0 transition-transform ${
                      isSelected
                        ? 'text-indigo-600 dark:text-amber-400 translate-x-0.5'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: Active Page Structured Section & Content Editor */}
        {/* ========================================================= */}
        <div className="lg:col-span-9 space-y-6">
          {activePage ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              {/* Selected Page Header with Toolbar */}
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {activePage.title}
                    </h2>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/50">
                      {activePage.path || `/${activePage.slug}`}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        activePage.status === 'published'
                          ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {activePage.status || 'published'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Last updated: {new Date(activePage.updatedAt || Date.now()).toLocaleTimeString()} • {versions.length} version snapshot(s) preserved.
                  </p>
                </div>

                {/* Actions Toolbar */}
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Undo / Redo */}
                  <div className="flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 shadow-2xs">
                    <button
                      type="button"
                      disabled={undoStack.length === 0}
                      onClick={handleUndo}
                      className="px-2.5 py-1.5 rounded text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1"
                      title="Undo change (Ctrl+Z)"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Undo</span>
                    </button>
                    <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                    <button
                      type="button"
                      disabled={redoStack.length === 0}
                      onClick={handleRedo}
                      className="px-2.5 py-1.5 rounded text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1"
                      title="Redo change (Ctrl+Y)"
                    >
                      <Redo2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Redo</span>
                    </button>
                  </div>

                  {/* Version History Button */}
                  <button
                    type="button"
                    onClick={() => setIsHistoryDrawerOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-xs font-bold border border-indigo-200/70 dark:border-indigo-800/80 transition-colors shadow-2xs"
                  >
                    <History className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>Version History</span>
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-200/70 dark:bg-indigo-800 text-indigo-800 dark:text-indigo-200">
                      {versions.length}
                    </span>
                  </button>

                  {/* Preview / View Live */}
                  <a
                    href={getPageLiveUrl(activePage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition-all"
                  >
                    <span>Preview</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {/* Discard */}
                  <button
                    type="button"
                    onClick={handleDiscardChanges}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold"
                    title="Reset to saved state"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>

                  {/* Save Draft */}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSavePage('draft')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-semibold disabled:opacity-50"
                  >
                    <span>Save Draft</span>
                  </button>

                  {/* Publish Changes */}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSavePage('published')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 disabled:opacity-50 transition-all"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? 'Publishing...' : 'Publish Changes'}</span>
                  </button>
                </div>
              </div>

              {/* Navigation Tabs for Selected Page */}
              <div className="px-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-6 text-xs font-semibold bg-white dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setActiveTab('sections')}
                  className={`py-3.5 border-b-2 transition-all flex items-center gap-2 ${
                    activeTab === 'sections'
                      ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>Page Sections ({activePage.sections ? activePage.sections.length : 0})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('reusable')}
                  className={`py-3.5 border-b-2 transition-all flex items-center gap-2 ${
                    activeTab === 'reusable'
                      ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Reusable Content (Cards, FAQs, Projects)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('seo')}
                  className={`py-3.5 border-b-2 transition-all flex items-center gap-2 ${
                    activeTab === 'seo'
                      ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  <span>Page SEO & Metadata</span>
                </button>
              </div>

              {/* Tab 1: Section-Level Content Management */}
              {activeTab === 'sections' && (
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-slate-500">
                      Manage each section's copy, images, buttons, visibility, and display order.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowSectionSelector(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white text-xs font-semibold transition-all border border-indigo-200/50 dark:border-indigo-800/50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Section</span>
                    </button>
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

                        return (
                          <div
                            key={section.id || idx}
                            className={`rounded-xl border transition-all overflow-hidden ${
                              isEnabled
                                ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm'
                                : 'bg-slate-100/60 dark:bg-slate-950/40 border-slate-200/60 dark:border-slate-800/50 opacity-60'
                            }`}
                          >
                            {/* Section Summary Header Row */}
                            <div className="p-4 flex items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-950/20">
                              <div className="flex items-center gap-3 min-w-0">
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
                                    {!isEnabled && (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-800 text-slate-500 font-medium">
                                        Hidden from Frontend
                                      </span>
                                    )}
                                  </div>
                                  <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate mt-0.5">
                                    {data.heading || data.title || section.label || 'Untitled Section'}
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
                                <div>
                                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                    Description Copy / Paragraph
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={data.description || data.content || ''}
                                    onChange={(e) => handleSectionFieldChange(idx, 'description', e.target.value)}
                                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500 resize-none leading-relaxed"
                                    placeholder="Section descriptive body copy..."
                                  />
                                </div>

                                {/* Primary Image with Media Library & Image History */}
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

                                {/* Section Action Buttons */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                                  <div>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                      Primary Button Text
                                    </label>
                                    <input
                                      type="text"
                                      value={data.buttonLabel || data.primaryBtnLabel || ''}
                                      onChange={(e) => handleSectionFieldChange(idx, data.primaryBtnLabel !== undefined ? 'primaryBtnLabel' : 'buttonLabel', e.target.value)}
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
                                      value={data.buttonUrl || data.primaryBtnUrl || ''}
                                      onChange={(e) => handleSectionFieldChange(idx, data.primaryBtnUrl !== undefined ? 'primaryBtnUrl' : 'buttonUrl', e.target.value)}
                                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500 font-mono"
                                      placeholder="/projects or https://..."
                                    />
                                  </div>
                                </div>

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

              {/* Tab 2: Reusable Content Components */}
              {activeTab === 'reusable' && (
                <div className="p-6 space-y-6">
                  {/* Contextual Projects Editor */}
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-slate-50/50 dark:bg-slate-950/30">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-indigo-600" />
                          <span>Project Cards ({projectsList.length})</span>
                        </h3>
                        <p className="text-xs text-slate-500">
                          Edit projects displayed in the Selected Work grid and Projects directory.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {projectsList.map((prj, pIdx) => (
                        <div
                          key={prj.id || pIdx}
                          className="p-3.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                              <label className="text-[10px] font-bold uppercase text-slate-500">Project Name</label>
                              <input
                                type="text"
                                value={prj.name || ''}
                                onChange={(e) => handleUpdateProject(pIdx, 'name', e.target.value)}
                                className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold uppercase text-slate-500">Category & Location</label>
                              <input
                                type="text"
                                value={`${prj.category || 'Commercial'}, ${prj.location || 'Jaipur'}`}
                                onChange={(e) => {
                                  const parts = e.target.value.split(',');
                                  handleUpdateProject(pIdx, 'category', parts[0]?.trim());
                                  if (parts[1]) handleUpdateProject(pIdx, 'location', parts[1]?.trim());
                                }}
                                className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold uppercase text-slate-500">Status</label>
                              <select
                                value={prj.status || 'Ongoing'}
                                onChange={(e) => handleUpdateProject(pIdx, 'status', e.target.value)}
                                className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                              >
                                <option value="Completed">Completed</option>
                                <option value="Ongoing">Ongoing</option>
                                <option value="Upcoming">Upcoming</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="text-[10px] font-bold uppercase text-slate-500">Tagline / Summary</label>
                            <input
                              type="text"
                              value={prj.tagline || ''}
                              onChange={(e) => handleUpdateProject(pIdx, 'tagline', e.target.value)}
                              className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                            />
                          </div>

                          <div className="flex items-center gap-3">
                            <input
                              type="text"
                              value={prj.image || ''}
                              onChange={(e) => handleUpdateProject(pIdx, 'image', e.target.value)}
                              className="flex-1 text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                              placeholder="Image URL"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setMediaPickerConfig({
                                  isOpen: true,
                                  targetField: 'prj_img',
                                  sectionIdx: pIdx,
                                });
                              }}
                              className="px-3 py-1.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-amber-400 text-xs font-semibold"
                            >
                              Browse Media
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Contextual FAQs Editor */}
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-slate-50/50 dark:bg-slate-950/30">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                      <HelpCircle className="w-4 h-4 text-indigo-600" />
                      <span>FAQ Accordion Items ({faqsList.length})</span>
                    </h3>
                    <div className="space-y-3">
                      {faqsList.map((faq, fIdx) => (
                        <div
                          key={faq.id || fIdx}
                          className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2"
                        >
                          <input
                            type="text"
                            value={faq.question || ''}
                            onChange={(e) => handleUpdateFaq(fIdx, 'question', e.target.value)}
                            className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 font-semibold"
                            placeholder="Question"
                          />
                          <textarea
                            rows={2}
                            value={faq.answer || ''}
                            onChange={(e) => handleUpdateFaq(fIdx, 'answer', e.target.value)}
                            className="w-full text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 resize-none"
                            placeholder="Answer"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Contextual Testimonials Editor */}
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-slate-50/50 dark:bg-slate-950/30">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                      <MessageSquareQuote className="w-4 h-4 text-indigo-600" />
                      <span>Testimonial Marquee Cards ({testimonialsList.length})</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {testimonialsList.map((t, tIdx) => (
                        <div
                          key={t.id || tIdx}
                          className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2"
                        >
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={t.client_name || t.name || ''}
                              onChange={(e) => handleUpdateTestimonial(tIdx, 'client_name', e.target.value)}
                              className="flex-1 text-xs px-2 py-1 rounded border font-semibold"
                              placeholder="Client Name"
                            />
                            <input
                              type="text"
                              value={t.client_designation || t.role || ''}
                              onChange={(e) => handleUpdateTestimonial(tIdx, 'client_designation', e.target.value)}
                              className="flex-1 text-xs px-2 py-1 rounded border text-slate-500"
                              placeholder="Designation"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={t.content || t.review || ''}
                            onChange={(e) => handleUpdateTestimonial(tIdx, 'content', e.target.value)}
                            className="w-full text-xs px-2 py-1 rounded border resize-none text-slate-600"
                            placeholder="Testimonial text"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Page SEO Settings */}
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
                      className="w-4 h-4 text-indigo-600 rounded"
                    />
                    <label htmlFor="indexableToggle" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Allow search engines to index this page (robots: index, follow)
                    </label>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-sm">
              Select a page on the left to begin editing its sections.
            </div>
          )}
        </div>
      </div>

      {/* Version History Drawer */}
      <VersionHistoryDrawer
        isOpen={isHistoryDrawerOpen}
        onClose={() => setIsHistoryDrawerOpen(false)}
        page={activePage}
        versions={versions}
        loading={versionsLoading}
        onCompare={openCompareModal}
        onRestoreVersion={promptRestoreVersion}
        onRestoreSection={handleRestoreSection}
      />

      {/* Version Comparison Modal (Before & After Visual Diff) */}
      <VersionComparisonModal
        isOpen={isComparisonModalOpen}
        onClose={() => setIsComparisonModalOpen(false)}
        historicalVersion={selectedComparisonVersion}
        currentSnapshot={activePage}
        onRestoreVersion={(v) => {
          setIsComparisonModalOpen(false);
          promptRestoreVersion(v);
        }}
      />

      {/* Restore Confirmation Modal */}
      <RestoreConfirmModal
        isOpen={isRestoreConfirmOpen}
        onClose={() => setIsRestoreConfirmOpen(false)}
        version={selectedVersionForRestore}
        onConfirm={handleConfirmRestore}
      />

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
          if (mediaPickerConfig.targetField === 'prj_img') {
            handleUpdateProject(mediaPickerConfig.sectionIdx, 'image', url);
            setMediaPickerConfig({ isOpen: false, targetField: null, sectionIdx: null });
          } else {
            handleMediaSelected(url);
          }
        }}
        currentUrl=""
      />

      {/* Section Selector Modal */}
      <SectionSelectorModal
        isOpen={showSectionSelector}
        onClose={() => setShowSectionSelector(false)}
        onSelectSection={handleInsertSection}
      />
    </div>
  );
}
