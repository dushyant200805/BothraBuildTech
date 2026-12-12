import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import {
  Boxes,
  Search,
  Plus,
  Trash2,
  Edit3,
  History,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  Building2,
  MessageSquareQuote,
  HelpCircle,
  Sparkles,
  Users,
  Briefcase,
  Layers,
  Star,
  Eye,
  EyeOff,
  Filter,
  Check,
  X,
  FileCheck,
  Split,
  Clock,
  ShieldAlert,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import assetsService from '../../services/assetsService';
import MediaPickerModal from '../../components/ui/MediaPickerModal';
import { resolveImageUrl } from '../../utils/url';

const CATEGORIES = [
  { id: 'all', label: 'All Assets', icon: Boxes },
  { id: 'slider', label: 'Sliders', icon: SlidersHorizontal },
  { id: 'project', label: 'Projects', icon: Building2 },
  { id: 'testimonial', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'faq', label: 'FAQs', icon: HelpCircle },
  { id: 'service', label: 'Services', icon: Sparkles },
  { id: 'founder', label: 'Founders', icon: Users },
  { id: 'business', label: 'Group Ventures', icon: Briefcase },
  { id: 'footer', label: 'Footer', icon: Layers },
];

const DEFAULT_FOOTER_CONFIG = {
  description: 'Bothra Buildtech delivers infrastructure, residential, and commercial developments built for lasting quality.',
  email: 'supportbothrabuildtech@gmail.com',
  phone: '1234567890',
  wordmark: 'BOTHRA',
  copyright: 'Bothra Group. All rights reserved.',
  logoSize: 48,
  navigationLinks: [
    { label: 'About Us', to: '/about-us' },
    { label: 'Founders', to: '/founders' },
    { label: 'Projects', to: '/projects' },
    { label: 'Our Infrastructure', to: '/our-infrastructure' },
    { label: 'Contact', to: '/contact' },
  ],
  ventureLinks: [
    { label: 'Bothra Buildtech', to: '/projects' },
    { label: 'Bothra International', to: '/businesses' },
    { label: 'Bothra Tea Co.', to: '/businesses' },
    { label: 'Bodhi School', to: '/businesses' },
  ],
  companyLinks: [
    { label: 'Home', to: '/' },
    { label: 'Privacy Policy', to: '/privacy-policy' },
    { label: 'Terms of Use', to: '/terms-of-use' },
  ],
};

const WEBSITE_PAGES = [
  { id: 'Home', label: 'Home Page' },
  { id: 'About Us', label: 'About Us' },
  { id: 'Founders', label: 'Founders & Leadership' },
  { id: 'Projects', label: 'Projects' },
  { id: 'Insights', label: 'Insights & Blogs' },
  { id: 'Other Businesses', label: 'Other Businesses' },
  { id: 'Contact Us', label: 'Contact Us' },
  { id: 'Footer', label: 'Footer' },
];

export default function AssetsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawCategory = searchParams.get('category');
  const initialCategory = (!rawCategory || rawCategory === 'stat') ? 'all' : rawCategory;

  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'inactive'

  const categoriesContainerRef = React.useRef(null);

  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState(null);
  const [footerConfig, setFooterConfig] = useState(() => {
    try {
      const stored = localStorage.getItem('bothra_footer_config');
      if (stored) return { ...DEFAULT_FOOTER_CONFIG, ...JSON.parse(stored) };
    } catch {}
    return DEFAULT_FOOTER_CONFIG;
  });

  const handleSaveFooter = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem('bothra_footer_config', JSON.stringify(footerConfig));
      window.dispatchEvent(new CustomEvent('bothra_footer_update', { detail: footerConfig }));
      window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { type: 'footer', data: footerConfig } }));
      setStatusMessage({ type: 'success', text: 'Footer settings saved and published.' });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch {
      setStatusMessage({ type: 'error', text: 'Failed to save footer settings.' });
    }
  };

  // Edit / Create Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  // Version History Modal State
  const [isVersionDrawerOpen, setIsVersionDrawerOpen] = useState(false);
  const [selectedAssetForHistory, setSelectedAssetForHistory] = useState(null);
  const [assetVersions, setAssetVersions] = useState([]);
  const [versionsLoading, setVersionsLoading] = useState(false);

  // Media Picker State for Assets
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [mediaPickerTarget, setMediaPickerTarget] = useState('image');

  useEffect(() => {
    // If URL has deprecated stat category, clean it up
    if (searchParams.get('category') === 'stat') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    setLoading(true);
    try {
      const res = await assetsService.getAssets();
      const rawList = res.success && Array.isArray(res.data) ? res.data : [];
      const cleanList = rawList.filter((a) => a.type !== 'stat');
      setAssets(cleanList);
    } catch (err) {
      console.error('Failed to load assets:', err);
      setAssets([]);
    } finally {
      setLoading(false);
    }
  };

  const handleScrollCategories = (direction) => {
    if (categoriesContainerRef.current) {
      const distance = 240;
      categoriesContainerRef.current.scrollBy({
        left: direction === 'left' ? -distance : distance,
        behavior: 'smooth',
      });
    }
  };

  const handleCategoryChange = (catId) => {
    setActiveCategory(catId);
    if (catId === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', catId);
    }
    setSearchParams(searchParams);
  };

  // Filtered Assets List
  const filteredAssets = useMemo(() => {
    return assets.filter((item) => {
      if (item.type === 'stat') return false;
      if (activeCategory !== 'all' && item.type !== activeCategory) return false;
      if (statusFilter === 'active' && item.isActive === false) return false;
      if (statusFilter === 'inactive' && item.isActive !== false) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = (item.title || '').toLowerCase().includes(q);
        const matchDesc = (item.description || '').toLowerCase().includes(q);
        const matchCat = (item.category || '').toLowerCase().includes(q);
        const matchAuthor = (item.data?.author || '').toLowerCase().includes(q);
        const matchQuestion = (item.data?.question || '').toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchCat && !matchAuthor && !matchQuestion) return false;
      }

      return true;
    });
  }, [assets, activeCategory, statusFilter, searchQuery]);

  // Statistics
  const stats = useMemo(() => {
    const visible = assets.filter((a) => a.type !== 'stat');
    const total = visible.length;
    const active = visible.filter((a) => a.isActive !== false).length;
    const inactive = total - active;
    const totalReferences = visible.reduce((sum, a) => sum + (a.assignedPages?.length || 0), 0);
    return { total, active, inactive, totalReferences };
  }, [assets]);

  // Toggle Active/Inactive
  const handleToggleActive = async (asset) => {
    const nextActive = asset.isActive === false ? true : false;
    const updated = {
      ...asset,
      isActive: nextActive,
      summary: `Toggled status to ${nextActive ? 'Active' : 'Inactive'}`,
    };

    try {
      await assetsService.updateAsset(asset.id, updated);
      const nextAssets = assets.map((a) => (a.id === asset.id ? updated : a));
      setAssets(nextAssets);
      notifyUpdate('assets', nextAssets);
      setStatusMessage({
        type: 'success',
        text: `"${asset.title}" is now ${nextActive ? 'Active & Live' : 'Inactive & Hidden'}.`,
      });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  // Move Order
  const handleMoveOrder = async (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= filteredAssets.length) return;

    const currentItem = filteredAssets[index];
    const targetItem = filteredAssets[targetIndex];

    const currentOrder = currentItem.order || index;
    const targetOrder = targetItem.order || targetIndex;

    const updatedCurrent = { ...currentItem, order: targetOrder };
    const updatedTarget = { ...targetItem, order: currentOrder };

    const nextAssets = assets.map((a) => {
      if (a.id === currentItem.id) return updatedCurrent;
      if (a.id === targetItem.id) return updatedTarget;
      return a;
    });

    setAssets(nextAssets);
    notifyUpdate('assets', nextAssets);

    await Promise.all([
      assetsService.updateAsset(currentItem.id, updatedCurrent),
      assetsService.updateAsset(targetItem.id, updatedTarget),
    ]);
  };

  // Delete Asset
  const handleDelete = async (asset) => {
    const isUsed = asset.assignedPages && asset.assignedPages.length > 0;
    const warningMsg = isUsed
      ? `Warning: "${asset.title}" is currently assigned to: ${asset.assignedPages.join(', ')}.\n\nDeleting will permanently remove it from all these pages. Are you sure?`
      : `Are you sure you want to permanently delete "${asset.title}"?`;

    if (window.confirm(warningMsg)) {
      try {
        const assetId = asset.id || asset._id;
        const res = await assetsService.deleteAsset(assetId);
        if (res && res.success === false) {
          throw new Error(res.message || 'Failed to delete asset.');
        }
        const nextAssets = assets.filter((a) => (a.id || a._id) !== assetId);
        setAssets(nextAssets);
        notifyUpdate('assets', nextAssets);
        setStatusMessage({
          type: 'info',
          text: `Deleted asset "${asset.title}".`,
        });
        setTimeout(() => setStatusMessage(null), 3000);
      } catch (err) {
        alert(err?.message || 'Failed to delete asset.');
      }
    }
  };

  // Open Edit Modal
  const openEditModal = (asset) => {
    const clone = JSON.parse(JSON.stringify(asset));
    if (!clone.data) clone.data = {};
    if (!clone.assignedPages) clone.assignedPages = [];
    if (!clone.title) clone.title = clone.name || clone.data.author || clone.data.question || '';
    if (!clone.description) clone.description = clone.content || clone.data.answer || clone.data.bio || '';
    if (!clone.image) clone.image = '';
    if (!clone.category) clone.category = 'General';
    setEditingAsset(clone);
    setIsCreating(false);
    setIsEditModalOpen(true);
  };

  // Open Create Modal
  const openCreateModal = () => {
    const defaultType = activeCategory !== 'all' ? activeCategory : 'slider';
    const newAsset = {
      id: `ast_${defaultType}_${Date.now()}`,
      type: defaultType,
      title: '',
      slug: '',
      category: defaultType === 'slider' ? 'Hero Showcase' : 'General',
      description: '',
      image: defaultType === 'slider' ? '/architecture-white-tower.jpg' : '',
      isActive: true,
      order: assets.length + 1,
      assignedPages: ['Home'],
      data: {},
    };

    if (defaultType === 'slider') {
      newAsset.data = { caption: '', buttonLabel: 'Explore Projects', buttonUrl: '/projects' };
    } else if (defaultType === 'testimonial') {
      newAsset.data = { author: '', role: 'Client', company: '', rating: 5, project: '' };
    } else if (defaultType === 'faq') {
      newAsset.data = { question: '', answer: '' };
    } else if (defaultType === 'service') {
      newAsset.data = { icon: 'Building2', url: '/contact', buttonLabel: 'Learn More', buttonLink: '/contact' };
    } else if (defaultType === 'founder') {
      newAsset.data = { role: 'Director', bio: '' };
    }

    setEditingAsset(newAsset);
    setIsCreating(true);
    setIsEditModalOpen(true);
  };

  // Save Modal Asset
  const handleSaveModalAsset = async () => {
    if (!editingAsset.title.trim()) {
      alert('Please provide a title for the asset.');
      return;
    }

    const toSave = { ...editingAsset };
    toSave.data = { ...(toSave.data || {}) };
    if (toSave.type === 'slider') {
      toSave.data.caption = toSave.description;
    } else if (toSave.type === 'testimonial') {
      toSave.data.author = toSave.title;
      toSave.data.content = toSave.description;
    } else if (toSave.type === 'faq') {
      toSave.data.question = toSave.title;
      toSave.data.answer = toSave.description;
    } else if (toSave.type === 'founder') {
      toSave.data.bio = toSave.description;
    }

    try {
      if (isCreating) {
        const res = await assetsService.createAsset(toSave);
        const created = res.data || toSave;
        const nextAssets = [created, ...assets];
        setAssets(nextAssets);
        notifyUpdate('assets', nextAssets);
        setStatusMessage({ type: 'success', text: `Created new asset "${created.title}".` });
      } else {
        const res = await assetsService.updateAsset(toSave.id, toSave);
        if (res && res.success === false) {
          throw new Error(res.message || 'Failed to save asset.');
        }
        const nextAssets = assets.map((a) => (a.id === toSave.id ? toSave : a));
        setAssets(nextAssets);
        notifyUpdate('assets', nextAssets);
        setStatusMessage({ type: 'success', text: `Updated "${toSave.title}" across all pages.` });
      }

      setIsEditModalOpen(false);
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      alert(err?.message || 'Failed to save asset.');
    }
  };

  // Version History Drawer
  const openVersionHistory = async (asset) => {
    setSelectedAssetForHistory(asset);
    setIsVersionDrawerOpen(true);
    setVersionsLoading(true);
    try {
      const res = await assetsService.getAssetVersions(asset.id);
      if (res.success && res.data) {
        setAssetVersions(res.data);
      } else {
        setAssetVersions([]);
      }
    } catch {
      setAssetVersions([]);
    } finally {
      setVersionsLoading(false);
    }
  };

  // Rollback Asset Version
  const handleRestoreAssetVersion = async (version) => {
    if (!selectedAssetForHistory) return;
    if (window.confirm(`Restore "${selectedAssetForHistory.title}" to Version ${version.versionNumber}?`)) {
      try {
        const res = await assetsService.restoreAssetVersion(selectedAssetForHistory.id, version.id || version._id);
        const restored = res.data || version.snapshot;
        const nextAssets = assets.map((a) => (a.id === selectedAssetForHistory.id ? restored : a));
        setAssets(nextAssets);
        notifyUpdate('assets', nextAssets);

        setIsVersionDrawerOpen(false);
        setStatusMessage({
          type: 'success',
          text: `Restored "${selectedAssetForHistory.title}" to Version ${version.versionNumber}!`,
        });
        setTimeout(() => setStatusMessage(null), 3500);
      } catch {
        alert('Failed to restore version.');
      }
    }
  };

  const notifyUpdate = (key, items) => {
    try {
      localStorage.setItem(`bothra_admin_${key}`, JSON.stringify(items));
      window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key, items } }));

      // Also sync category specific localStorage keys for backward compatibility
      const projects = items.filter((a) => a.type === 'project').map((a) => ({
        id: a.id,
        name: a.title,
        slug: a.slug,
        category: a.category,
        description: a.description,
        image: a.image,
        gallery: a.gallery || [],
        published: a.isActive !== false,
        order: a.order,
        ...(a.data || {}),
      }));
      localStorage.setItem('bothra_admin_projects', JSON.stringify(projects));

      const testimonials = items.filter((a) => a.type === 'testimonial').map((a) => ({
        id: a.id,
        author: a.title,
        content: a.description,
        company: a.category,
        approved: a.isActive !== false,
        order: a.order,
        ...(a.data || {}),
      }));
      localStorage.setItem('bothra_admin_testimonials', JSON.stringify(testimonials));

      const faqs = items.filter((a) => a.type === 'faq').map((a) => ({
        id: a.id,
        question: a.title,
        answer: a.description,
        category: a.category,
        order: a.order,
        ...(a.data || {}),
      }));
      localStorage.setItem('bothra_admin_faqs', JSON.stringify(faqs));
    } catch {}
  };

  return (
    <div className="space-y-6">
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

      {/* Page Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Centralized Assets Library
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Manage all reusable projects, testimonials, FAQs, services, and team cards centrally. Updating an asset reflects everywhere it is assigned.
              </p>
            </div>
          </div>
        </div>

        {/* Header Action Button */}
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Reusable Asset</span>
        </button>
      </div>

      {/* 4 Overview Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">Total Assets</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">{stats.total}</span>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">Active & Live</span>
          <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 block">{stats.active}</span>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">Inactive</span>
          <span className="text-2xl font-black text-amber-500 mt-1 block">{stats.inactive}</span>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">Page References</span>
          <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1 block">{stats.totalReferences}</span>
        </div>
      </div>

      {/* Category Navigation Slider */}
      <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 shadow-xs">
        <div className="flex items-center gap-1.5">
          {/* Left Slide Button */}
          <button
            type="button"
            onClick={() => handleScrollCategories('left')}
            className="flex items-center justify-center w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all shrink-0 shadow-2xs hover:scale-105 active:scale-95"
            title="Slide categories left"
            aria-label="Slide categories left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Scrollable Categories List */}
          <div
            ref={categoriesContainerRef}
            className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1 px-1 scroll-smooth flex-1"
          >
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const count =
                cat.id === 'all'
                  ? assets.filter((a) => a.type !== 'stat').length
                  : assets.filter((a) => a.type === cat.id).length;
              const isSelected = activeCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`badge-tab flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'badge-tab-active bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      isSelected
                        ? 'bg-indigo-800 text-indigo-200'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Slide Button */}
          <button
            type="button"
            onClick={() => handleScrollCategories('right')}
            className="flex items-center justify-center w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all shrink-0 shadow-2xs hover:scale-105 active:scale-95"
            title="Slide categories right"
            aria-label="Slide categories right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 w-full md:max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search assets by title, description, category, author..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl self-stretch md:self-auto justify-center">
          {[
            { id: 'all', label: 'All Status' },
            { id: 'active', label: 'Active Only' },
            { id: 'inactive', label: 'Inactive' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                statusFilter === tab.id
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Assets Directory List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {activeCategory === 'footer' ? (
          <form onSubmit={handleSaveFooter} className="p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Footer Section Editor</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Edit the website footer description, giant wordmark, copyright, and navigation links.
                </p>
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition"
              >
                Save Footer
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Giant Wordmark</label>
                <input
                  type="text"
                  value={footerConfig.wordmark}
                  onChange={(e) => setFooterConfig({ ...footerConfig, wordmark: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Copyright Text</label>
                <input
                  type="text"
                  value={footerConfig.copyright}
                  onChange={(e) => setFooterConfig({ ...footerConfig, copyright: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Footer Logo Size</label>
                  <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">{footerConfig.logoSize || 48}px</span>
                </div>
                <input
                  type="range"
                  min={24}
                  max={120}
                  step={2}
                  value={footerConfig.logoSize || 48}
                  onChange={(e) => setFooterConfig({ ...footerConfig, logoSize: Number(e.target.value) })}
                  className="w-full accent-indigo-600 cursor-pointer mt-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Company Short Description</label>
              <textarea
                rows={2}
                value={footerConfig.description}
                onChange={(e) => setFooterConfig({ ...footerConfig, description: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Contact Email</label>
                <input
                  type="email"
                  value={footerConfig.email || ''}
                  onChange={(e) => setFooterConfig({ ...footerConfig, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Contact Number</label>
                <input
                  type="text"
                  value={footerConfig.phone || ''}
                  onChange={(e) => setFooterConfig({ ...footerConfig, phone: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { key: 'navigationLinks', title: 'Navigation Links' },
                { key: 'ventureLinks', title: 'Ventures Links' },
                { key: 'companyLinks', title: 'Bothra Links' },
              ].map(({ key, title }) => (
                <div key={key} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">{title}</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setFooterConfig({
                          ...footerConfig,
                          [key]: [...footerConfig[key], { label: 'New Link', to: '/' }],
                        })
                      }
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      + Add
                    </button>
                  </div>
                  <div className="space-y-2">
                    {footerConfig[key].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={item.label}
                          placeholder="Label"
                          onChange={(e) => {
                            const next = [...footerConfig[key]];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setFooterConfig({ ...footerConfig, [key]: next });
                          }}
                          className="w-1/2 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        />
                        <input
                          type="text"
                          value={item.to}
                          placeholder="/path"
                          onChange={(e) => {
                            const next = [...footerConfig[key]];
                            next[idx] = { ...next[idx], to: e.target.value };
                            setFooterConfig({ ...footerConfig, [key]: next });
                          }}
                          className="w-1/2 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = footerConfig[key].filter((_, i) => i !== idx);
                            setFooterConfig({ ...footerConfig, [key]: next });
                          }}
                          className="text-rose-500 hover:text-rose-700 text-xs px-1"
                          title="Remove link"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </form>
        ) : loading ? (
          <div className="py-20 text-center text-slate-400 text-xs">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            Loading assets repository...
          </div>
        ) : filteredAssets.length === 0 ? (
          <div className="py-20 text-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl m-6 p-8">
            <Boxes className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No assets found</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              No reusable items match the selected category or filters. Click &ldquo;Add New Reusable Asset&rdquo; above to create one.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredAssets.map((asset, index) => {
              const isLive = asset.isActive !== false;
              const pagesUsing = asset.assignedPages || [];

              return (
                <div
                  key={asset.id}
                  className={`p-4 sm:p-5 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                    isLive ? 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40' : 'bg-slate-50/40 dark:bg-slate-950/40 opacity-75'
                  }`}
                >
                  {/* Left Column: Asset Info & Preview */}
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    {/* Order Controls */}
                    <div className="flex flex-col gap-0.5 pt-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveOrder(index, 'up')}
                        className="p-1 rounded text-slate-400 hover:text-indigo-600 disabled:opacity-20 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Move Up"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === filteredAssets.length - 1}
                        onClick={() => handleMoveOrder(index, 'down')}
                        className="p-1 rounded text-slate-400 hover:text-indigo-600 disabled:opacity-20 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Move Down"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Image Thumbnail */}
                    {asset.image && (
                      <div className="w-16 h-14 rounded-xl overflow-hidden bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700 shadow-2xs">
                        <img
                          src={resolveImageUrl(asset.image)}
                          alt={asset.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {/* Asset Details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/50">
                          {asset.type}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {asset.title}
                        </h3>
                        <span className="text-[11px] text-slate-500 font-medium">
                          • {asset.category}
                        </span>
                        {!isLive && (
                          <span className="text-[9px] px-2 py-0.2 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 font-bold">
                            Inactive / Hidden
                          </span>
                        )}
                      </div>

                      {/* Snippet / Description */}
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 max-w-2xl leading-relaxed">
                        {asset.description || (asset.data?.content || asset.data?.answer || '')}
                      </p>

                      {/* Where Used Page Badges */}
                      <div className="flex items-center gap-2 mt-2 flex-wrap text-[11px]">
                        <span className="text-slate-400 font-semibold flex items-center gap-1">
                          <Layers className="w-3 h-3 text-slate-400" />
                          Displayed on:
                        </span>
                        {pagesUsing.length > 0 ? (
                          pagesUsing.map((pg) => (
                            <span
                              key={pg}
                              className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-[10px]"
                            >
                              {pg}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 italic text-[10px]">Unassigned (Stored in Library)</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Actions Toolbar */}
                  <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                    {/* Active/Inactive Toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggleActive(asset)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                        isLive
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800/60'
                          : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 hover:bg-amber-100 border border-amber-200 dark:border-amber-800/60'
                      }`}
                      title={isLive ? 'Click to deactivate and hide from frontend' : 'Click to activate and show on frontend'}
                    >
                      {isLive ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5 text-amber-600" />}
                      <span>{isLive ? 'Active' : 'Inactive'}</span>
                    </button>

                    {/* Version History */}
                    <button
                      type="button"
                      onClick={() => openVersionHistory(asset)}
                      className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-slate-200 dark:border-slate-800"
                      title="Asset Version History & Rollback"
                    >
                      <History className="w-3.5 h-3.5" />
                    </button>

                    {/* Edit */}
                    <button
                      type="button"
                      onClick={() => openEditModal(asset)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => handleDelete(asset)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      title="Delete permanently"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* Edit / Create Asset Modal (Portaled & Viewport-Constrained) */}
      {/* ========================================================================= */}
      {isEditModalOpen && editingAsset && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[82vh] overflow-hidden">
            {/* Modal Header */}
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/60 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                  <Boxes className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                    {isCreating ? 'Create Reusable Asset' : `Edit Asset: ${editingAsset.title || 'Untitled'}`}
                  </h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    Edits made here update all pages referencing this asset automatically.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form Body */}
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3">
              {/* Type & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Asset Type
                  </label>
                  <select
                    disabled={!isCreating}
                    value={editingAsset.type}
                    onChange={(e) => setEditingAsset({ ...editingAsset, type: e.target.value })}
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    <option value="slider">Hero Slider / Banner Slide</option>
                    <option value="project">Project Card</option>
                    <option value="testimonial">Testimonial Card</option>
                    <option value="faq">FAQ Question & Answer</option>
                    <option value="founder">Founder & Leadership</option>
                    <option value="business">Group Venture Affiliate</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Category Tag
                  </label>
                  <input
                    type="text"
                    value={editingAsset.category || ''}
                    onChange={(e) => setEditingAsset({ ...editingAsset, category: e.target.value })}
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    placeholder="e.g. Commercial, Residential, Heritage"
                  />
                </div>
              </div>

              {/* Title / Name */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  {editingAsset.type === 'faq' ? 'FAQ Question' : editingAsset.type === 'testimonial' ? 'Client / Author Name' : editingAsset.type === 'slider' ? 'Slide Heading / Title' : 'Asset Title / Primary Name'}
                </label>
                <input
                  type="text"
                  value={editingAsset.title || ''}
                  onChange={(e) => setEditingAsset({ ...editingAsset, title: e.target.value })}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-semibold"
                  placeholder="e.g. Jaipur IT Park or Vikramaditya Rathore"
                />
              </div>

              {/* Type-Specific Helper Fields */}
              {editingAsset.type === 'slider' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">CTA Button Label</label>
                    <input
                      type="text"
                      value={editingAsset.data?.buttonLabel || ''}
                      onChange={(e) =>
                        setEditingAsset({
                          ...editingAsset,
                          data: { ...(editingAsset.data || {}), buttonLabel: e.target.value },
                        })
                      }
                      className="w-full text-xs px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      placeholder="e.g. Explore Projects"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">CTA Destination URL</label>
                    <input
                      type="text"
                      value={editingAsset.data?.buttonUrl || ''}
                      onChange={(e) =>
                        setEditingAsset({
                          ...editingAsset,
                          data: { ...(editingAsset.data || {}), buttonUrl: e.target.value },
                        })
                      }
                      className="w-full text-xs px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      placeholder="e.g. /projects or https://..."
                    />
                  </div>
                </div>
              )}

              {editingAsset.type === 'testimonial' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Role / Designation</label>
                    <input
                      type="text"
                      value={editingAsset.data?.role || ''}
                      onChange={(e) => setEditingAsset({ ...editingAsset, data: { ...(editingAsset.data || {}), role: e.target.value } })}
                      className="w-full text-xs px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      placeholder="e.g. Managing Director"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Company Name</label>
                    <input
                      type="text"
                      value={editingAsset.data?.company || ''}
                      onChange={(e) => setEditingAsset({ ...editingAsset, data: { ...(editingAsset.data || {}), company: e.target.value } })}
                      className="w-full text-xs px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      placeholder="e.g. Singhania Logistics"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Star Rating</label>
                    <select
                      value={editingAsset.data?.rating || 5}
                      onChange={(e) => setEditingAsset({ ...editingAsset, data: { ...(editingAsset.data || {}), rating: Number(e.target.value) } })}
                      className="w-full text-xs px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      <option value={5}>★★★★★ (5 Stars)</option>
                      <option value={4}>★★★★☆ (4 Stars)</option>
                      <option value={3}>★★★☆☆ (3 Stars)</option>
                    </select>
                  </div>
                </div>
              )}

              {editingAsset.type === 'project' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Location</label>
                    <input
                      type="text"
                      value={editingAsset.data?.location || ''}
                      onChange={(e) => setEditingAsset({ ...editingAsset, data: { ...(editingAsset.data || {}), location: e.target.value } })}
                      className="w-full text-xs px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      placeholder="e.g. Jaipur, Rajasthan"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Year / Timeline</label>
                    <input
                      type="text"
                      value={editingAsset.data?.year || ''}
                      onChange={(e) => setEditingAsset({ ...editingAsset, data: { ...(editingAsset.data || {}), year: e.target.value } })}
                      className="w-full text-xs px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      placeholder="e.g. 2024"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Project Status</label>
                    <select
                      value={editingAsset.data?.status || 'Completed'}
                      onChange={(e) => setEditingAsset({ ...editingAsset, data: { ...(editingAsset.data || {}), status: e.target.value } })}
                      className="w-full text-xs px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      <option value="Completed">Completed</option>
                      <option value="Ongoing">Ongoing</option>
                      <option value="Upcoming">Upcoming</option>
                    </select>
                  </div>
                </div>
              )}

              {editingAsset.type === 'founder' && (
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800">
                  <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Executive Designation / Role</label>
                  <input
                    type="text"
                    value={editingAsset.data?.role || ''}
                    onChange={(e) => setEditingAsset({ ...editingAsset, data: { ...(editingAsset.data || {}), role: e.target.value } })}
                    className="w-full text-xs px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    placeholder="e.g. Founder & Chairman"
                  />
                </div>
              )}

              {editingAsset.type === 'business' && (
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800">
                  <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Venture Website / Link URL</label>
                  <input
                    type="text"
                    value={editingAsset.data?.link || ''}
                    onChange={(e) => setEditingAsset({ ...editingAsset, data: { ...(editingAsset.data || {}), link: e.target.value } })}
                    className="w-full text-xs px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    placeholder="e.g. /other-businesses or https://..."
                  />
                </div>
              )}

              {/* Description / Content Body */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  {editingAsset.type === 'faq' ? 'FAQ Answer' : editingAsset.type === 'testimonial' ? 'Testimonial Quote' : editingAsset.type === 'slider' ? 'Slide Subtitle / Caption' : 'Description / Narrative'}
                </label>
                <textarea
                  rows={2}
                  value={editingAsset.description || ''}
                  onChange={(e) => setEditingAsset({ ...editingAsset, description: e.target.value })}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white resize-none leading-relaxed"
                  placeholder="Descriptive details or client perspective quote..."
                />
              </div>

              {/* Image Asset with Media Library */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Featured Image / Photography Asset
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editingAsset.image || ''}
                    onChange={(e) => setEditingAsset({ ...editingAsset, image: e.target.value })}
                    className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-slate-900 dark:text-white"
                    placeholder="/city-office-skyline.jpg or https://..."
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setMediaPickerTarget('image');
                      setIsMediaPickerOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shrink-0 shadow-xs transition-colors"
                  >
                    Browse Media
                  </button>
                  {editingAsset.image && (
                    <div className="w-12 h-8 rounded-md overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900 shrink-0">
                      <img
                        src={resolveImageUrl(editingAsset.image)}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Assigned Website Pages Multi-Checkbox */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Assign To Website Pages
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {WEBSITE_PAGES.map((page) => {
                    const isChecked = (editingAsset.assignedPages || []).includes(page.id);
                    return (
                      <label
                        key={page.id}
                        className={`flex items-center gap-1.5 p-1.5 rounded-md border text-[11px] cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 text-indigo-700 dark:text-indigo-300 font-bold'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const current = editingAsset.assignedPages || [];
                            const next = e.target.checked
                              ? [...current, page.id]
                              : current.filter((p) => p !== page.id);
                            setEditingAsset({ ...editingAsset, assignedPages: next });
                          }}
                          className="w-3 h-3 text-indigo-600 rounded"
                        />
                        <span className="truncate">{page.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Status Toggle */}
              <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <input
                  type="checkbox"
                  id="assetActiveToggle"
                  checked={editingAsset.isActive !== false}
                  onChange={(e) => setEditingAsset({ ...editingAsset, isActive: e.target.checked })}
                  className="w-3.5 h-3.5 text-indigo-600 rounded"
                />
                <label htmlFor="assetActiveToggle" className="text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                  Active Asset (Visible on assigned frontend sections)
                </label>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveModalAsset}
                className="px-4 py-1.5 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs transition-colors"
              >
                {isCreating ? 'Create Asset' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================================= */}
      {/* Asset Version History Drawer (Portaled & Fixed to Viewport) */}
      {/* ========================================================================= */}
      {isVersionDrawerOpen && selectedAssetForHistory && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[100] overflow-hidden flex justify-end animate-fade-in">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsVersionDrawerOpen(false)}
          />

          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full z-10">
            {/* Drawer Header */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/60 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                    Asset Version History
                  </h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {selectedAssetForHistory.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsVersionDrawerOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Versions List */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {versionsLoading ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  Loading version timeline...
                </div>
              ) : assetVersions.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  No previous versions recorded for this asset yet. Edits made in the CMS generate recoverable snapshots automatically.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {assetVersions.map((v, index) => {
                    const isLatest = index === 0;

                    return (
                      <div
                        key={v.id || v._id}
                        className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs text-slate-900 dark:text-white">
                              Version {v.versionNumber}
                            </span>
                            {isLatest && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
                                Current
                              </span>
                            )}
                          </div>

                          {!isLatest && (
                            <button
                              type="button"
                              onClick={() => handleRestoreAssetVersion(v)}
                              className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1 shadow-xs"
                            >
                              <RotateCcw className="w-2.5 h-2.5" />
                              Restore
                            </button>
                          )}
                        </div>

                        <p className="text-xs text-slate-700 dark:text-slate-300">
                          {v.summary || 'Asset parameter update'}
                        </p>

                        <div className="flex items-center gap-2 text-[9px] text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                          <Clock className="w-2.5 h-2.5" />
                          <span>{new Date(v.createdAt).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>by {v.author || 'Administrator'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between text-xs text-slate-500 shrink-0">
              <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>Zero data loss rollback</span>
              </div>
              <button
                type="button"
                onClick={() => setIsVersionDrawerOpen(false)}
                className="px-3 py-1 font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(url) => {
          if (editingAsset) {
            setEditingAsset({ ...editingAsset, image: url });
          }
          setIsMediaPickerOpen(false);
        }}
        currentUrl={editingAsset?.image || ''}
      />
    </div>
  );
}
