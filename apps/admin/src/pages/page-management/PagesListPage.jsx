import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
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
} from 'lucide-react';
import pagesService from '../../services/pagesService';
import { contentService, projectsService } from '../../services/contentService';
import { SEED_PAGES, SEED_FALLBACK } from '../../services/fallbackData';
import MediaPickerModal from '../../components/ui/MediaPickerModal';
import SectionSelectorModal from '../../components/cms/SectionSelectorModal';
import { getPublicWebsiteUrl, resolveImageUrl } from '../../utils/url';

export default function PagesListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedParam = searchParams.get('selected');

  const [pages, setPages] = useState([]);
  const [selectedPageId, setSelectedPageId] = useState(selectedParam || 'pg_home');
  const [activeTab, setActiveTab] = useState('sections'); // 'sections', 'reusable', 'seo'
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  // Expanded section indices for accordion view
  const [expandedSections, setExpandedSections] = useState({ 0: true });

  // Modals
  const [mediaPickerConfig, setMediaPickerConfig] = useState({ isOpen: false, targetField: null, sectionIdx: null });
  const [showSectionSelector, setShowSectionSelector] = useState(false);

  // Reusable items states
  const [projectsList, setProjectsList] = useState([]);
  const [testimonialsList, setTestimonialsList] = useState([]);
  const [faqsList, setFaqsList] = useState([]);
  const [foundersList, setFoundersList] = useState([]);
  const [businessesList, setBusinessesList] = useState([]);

  // Active page draft state
  const [activePage, setActivePage] = useState(null);

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (selectedParam && selectedParam !== selectedPageId) {
      setSelectedPageId(selectedParam);
    }
  }, [selectedParam]);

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

      const loadedPages = (pagesRes.success && pagesRes.data && pagesRes.data.length > 0)
        ? pagesRes.data
        : SEED_PAGES;

      setPages(loadedPages);

      // Select requested or first page
      const initialId = selectedParam || selectedPageId || (loadedPages[0] && loadedPages[0].id) || 'pg_home';
      const found = loadedPages.find((p) => p.id === initialId || p.slug === initialId) || loadedPages[0];
      setSelectedPageId(found?.id || 'pg_home');
      setActivePage(JSON.parse(JSON.stringify(found || SEED_PAGES[0])));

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
    } finally {
      setLoading(false);
    }
  };

  const selectPage = (page) => {
    setSelectedPageId(page.id);
    setActivePage(JSON.parse(JSON.stringify(page)));
    setSearchParams({ selected: page.id });
    setExpandedSections({ 0: true });
  };

  // Section Management Handlers
  const toggleSectionExpand = (index) => {
    setExpandedSections((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const handleSectionFieldChange = (index, field, value) => {
    if (!activePage) return;
    const updated = { ...activePage };
    const sec = updated.sections[index];
    if (!sec) return;

    if (!sec.section_data) sec.section_data = {};
    sec.section_data[field] = value;
    setActivePage(updated);
  };

  const handleToggleSectionEnabled = (index) => {
    if (!activePage) return;
    const updated = { ...activePage };
    const sec = updated.sections[index];
    if (sec) {
      sec.is_enabled = sec.is_enabled === false ? true : false;
      setActivePage(updated);
    }
  };

  const handleMoveSection = (index, direction) => {
    if (!activePage) return;
    const sections = [...activePage.sections];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const temp = sections[index];
    sections[index] = sections[targetIndex];
    sections[targetIndex] = temp;

    // reindex display_order
    sections.forEach((s, idx) => {
      s.display_order = idx + 1;
    });

    setActivePage({ ...activePage, sections });
    setExpandedSections({ [targetIndex]: true });
  };

  const handleRemoveSection = (index) => {
    if (!activePage) return;
    if (window.confirm('Are you sure you want to remove this section?')) {
      const sections = activePage.sections.filter((_, idx) => idx !== index);
      sections.forEach((s, idx) => {
        s.display_order = idx + 1;
      });
      setActivePage({ ...activePage, sections });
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

    const sections = [...(activePage.sections || []), newSection];
    setActivePage({ ...activePage, sections });
    setExpandedSections({ [sections.length - 1]: true });
    setStatusMessage({ type: 'success', text: `Added "${def.label}" section.` });
    setTimeout(() => setStatusMessage(null), 3000);
  };

  // Media Selection Handler
  const openMediaPickerFor = (sectionIdx, targetField) => {
    setMediaPickerConfig({
      isOpen: true,
      sectionIdx,
      targetField,
    });
  };

  const handleMediaSelected = (url) => {
    if (mediaPickerConfig.targetField === 'og_image') {
      setActivePage((prev) => ({
        ...prev,
        seo: { ...(prev.seo || {}), ogImage: url },
      }));
    } else if (mediaPickerConfig.sectionIdx !== null && mediaPickerConfig.targetField) {
      handleSectionFieldChange(mediaPickerConfig.sectionIdx, mediaPickerConfig.targetField, url);
    }
    setMediaPickerConfig({ isOpen: false, targetField: null, sectionIdx: null });
  };

  // Save / Publish / Discard Handlers
  const handleSavePage = async (statusToSet = null) => {
    if (!activePage) return;
    setSaving(true);

    const payload = {
      ...activePage,
      status: statusToSet || activePage.status || 'published',
      updatedAt: new Date().toISOString(),
    };

    const res = await pagesService.updatePage(activePage.id, payload);
    setSaving(false);

    if (res.success || res.data) {
      // update local pages list
      const updatedPages = pages.map((p) => (p.id === activePage.id ? payload : p));
      setPages(updatedPages);
      setActivePage(payload);

      try {
        localStorage.setItem('bothra_admin_pages', JSON.stringify(updatedPages));
        window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key: 'pages', items: updatedPages } }));
      } catch {}

      setStatusMessage({
        type: 'success',
        text: statusToSet === 'published' ? 'Page published live to public website!' : 'Draft changes saved successfully.',
      });
      setTimeout(() => setStatusMessage(null), 3500);
    } else {
      alert(res.message || 'Error saving page changes');
    }
  };

  const handleDiscardChanges = () => {
    if (window.confirm('Discard all unsaved edits and reset to saved page state?')) {
      const original = pages.find((p) => p.id === selectedPageId) || SEED_PAGES.find((p) => p.id === selectedPageId);
      if (original) {
        setActivePage(JSON.parse(JSON.stringify(original)));
        setStatusMessage({ type: 'info', text: 'Changes discarded.' });
        setTimeout(() => setStatusMessage(null), 2500);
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
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden flex flex-col">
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
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[750px] overflow-y-auto">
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
        <div className="lg:col-span-8 space-y-6">
          {activePage ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              {/* Selected Page Header */}
              <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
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
                    Last updated: {new Date(activePage.updatedAt || Date.now()).toLocaleTimeString()} • Manage sections, headings, images, and links.
                  </p>
                </div>

                {/* Top Action Buttons */}
                <div className="flex items-center gap-2 flex-wrap">
                  <a
                    href={getPageLiveUrl(activePage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-semibold transition-all"
                  >
                    <span>View Live</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={handleDiscardChanges}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold"
                    title="Reset to saved state"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Discard</span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSavePage('draft')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 text-xs font-semibold disabled:opacity-50"
                  >
                    <span>Save Draft</span>
                  </button>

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
                                      setActivePage(updated);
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

                                {/* Image with Media Library Picker */}
                                <div>
                                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                    Image Asset / Background Photography
                                  </label>
                                  <div className="flex gap-2 items-center">
                                    <input
                                      type="text"
                                      value={data.backgroundImage || data.imageUrl || data.image || ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        handleSectionFieldChange(idx, data.backgroundImage !== undefined ? 'backgroundImage' : 'imageUrl', val);
                                      }}
                                      className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono outline-none focus:border-indigo-500"
                                      placeholder="/city-office-skyline.jpg or https://..."
                                    />
                                    <button
                                      type="button"
                                      onClick={() => openMediaPickerFor(idx, data.backgroundImage !== undefined ? 'backgroundImage' : 'imageUrl')}
                                      className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                                    >
                                      <ImageIcon className="w-3.5 h-3.5" />
                                      <span>Select from Media Library</span>
                                    </button>
                                  </div>
                                  {(data.backgroundImage || data.imageUrl || data.image) && (
                                    <div className="mt-2 w-28 h-16 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100">
                                      <img
                                        src={resolveImageUrl(data.backgroundImage || data.imageUrl || data.image)}
                                        alt="Section preview"
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                  )}
                                </div>

                                {/* Section Action Buttons */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                                  <div>
                                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                                      Primary Button Text
                                    </label>
                                    <input
                                      type="text"
                                      value={data.buttonLabel || data.primaryBtnLabel || ''}
                                      onChange={(e) => handleSectionFieldChange(idx, 'buttonLabel', e.target.value)}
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
                                      onChange={(e) => handleSectionFieldChange(idx, 'buttonUrl', e.target.value)}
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
                        setActivePage({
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
                        setActivePage({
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
                          setActivePage({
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
                            setActivePage({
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
                        setActivePage({ ...activePage, is_indexable: e.target.checked });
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
