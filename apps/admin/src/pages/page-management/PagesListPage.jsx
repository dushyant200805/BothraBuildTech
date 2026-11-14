import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Eye,
  Edit2,
  Copy,
  Trash2,
  Archive,
  Globe,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import pagesService from '../../services/pagesService';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import PreviewModal from '../../components/ui/PreviewModal';
import authService from '../../services/authService';

export default function PagesListPage() {
  const navigate = useNavigate();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });

  // Modal states
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    isDanger: true,
    warningDetails: null,
    onConfirm: null,
  });

  const [previewState, setPreviewState] = useState({
    isOpen: false,
    url: '',
    title: '',
  });

  useEffect(() => {
    loadPages();
  }, [statusFilter, pagination.current_page]);

  const loadPages = async () => {
    setLoading(true);
    const params = {
      page: pagination.current_page,
      per_page: 15,
    };
    if (statusFilter) params.status = statusFilter;
    if (search) params.search = search;

    const res = await pagesService.getPages(params);
    setLoading(false);

    if (res.success) {
      setPages(res.data || []);
      if (res.pagination) {
        setPagination({
          current_page: res.pagination.current_page,
          last_page: res.pagination.last_page,
          total: res.pagination.total,
        });
      }
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPagination(p => ({ ...p, current_page: 1 }));
    loadPages();
  };

  const handlePublish = async (page) => {
    const res = await pagesService.publishPage(page.id);
    if (res.success) loadPages();
  };

  const handleUnpublish = async (page) => {
    const res = await pagesService.unpublishPage(page.id);
    if (res.success) loadPages();
  };

  const handleArchive = async (page) => {
    const res = await pagesService.archivePage(page.id);
    if (res.success) loadPages();
  };

  const handleDuplicate = async (page) => {
    const res = await pagesService.duplicatePage(page.id);
    if (res.success && res.data) {
      navigate(`/pages/${res.data.id}/edit`);
    }
  };

  const handlePreview = async (page) => {
    if (page.status === 'published') {
      setPreviewState({
        isOpen: true,
        url: page.full_path,
        title: page.title,
      });
    } else {
      const res = await pagesService.createPreview(page.id);
      if (res.success && res.preview_url) {
        setPreviewState({
          isOpen: true,
          url: res.preview_url,
          title: `[Draft] ${page.title}`,
        });
      }
    }
  };

  const handleDeletePrompt = async (page) => {
    // Check dependencies first
    const detailRes = await pagesService.getPage(page.id);
    const deps = detailRes.dependencies || { navigation_references: 0, child_pages: 0 };

    let warningText = null;
    if (deps.navigation_references > 0 || deps.child_pages > 0) {
      warningText = (
        <div>
          <strong>Warning: Dependencies detected:</strong>
          <ul className="list-disc pl-4 mt-1 space-y-0.5">
            {deps.navigation_references > 0 && <li>Linked by {deps.navigation_references} navigation menu item(s).</li>}
            {deps.child_pages > 0 && <li>Has {deps.child_pages} child sub-page(s).</li>}
          </ul>
        </div>
      );
    }

    setConfirmModal({
      isOpen: true,
      title: `Delete Page "${page.title}"`,
      message: 'Are you sure you want to delete this page? Soft-deleted pages can be restored by super-administrators.',
      confirmLabel: deps.navigation_references > 0 ? 'Force Delete' : 'Delete Page',
      isDanger: true,
      warningDetails: warningText,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        const res = await pagesService.deletePage(page.id, deps.navigation_references > 0);
        if (res.success) loadPages();
        else alert(res.message);
      },
    });
  };

  const canCreate = authService.hasPermission('pages.create');
  const canPublish = authService.hasPermission('pages.publish');
  const canDelete = authService.hasPermission('pages.delete');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            CMS Page Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Create, reorder, preview, and publish website content pages dynamically.
          </p>
        </div>

        {canCreate && (
          <Link
            to="/pages/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all transform hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Page</span>
          </Link>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="admin-card p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <button
            type="button"
            onClick={() => setStatusFilter('')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              statusFilter === ''
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            All Pages
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('published')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              statusFilter === 'published'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            Published
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('draft')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              statusFilter === 'draft'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            Drafts
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('archived')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              statusFilter === 'archived'
                ? 'bg-slate-700 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            Archived
          </button>
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search pages by title or slug..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
          />
        </form>
      </div>

      {/* Pages Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="py-3.5 px-6">Page Title & Path</th>
                <th className="py-3.5 px-4">Template</th>
                <th className="py-3.5 px-4">Sections</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Navigation</th>
                <th className="py-3.5 px-4">Last Updated</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <span>Loading pages database...</span>
                  </td>
                </tr>
              ) : pages.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    No CMS pages found matching the specified filters.
                  </td>
                </tr>
              ) : (
                pages.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    {/* Title & Slug */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/pages/${p.id}/edit`}
                          className="font-bold text-sm text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-amber-400 transition-colors"
                        >
                          {p.title}
                        </Link>
                        {p.is_system && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                            System
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {p.full_path}
                      </div>
                    </td>

                    {/* Template */}
                    <td className="py-4 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      {p.template_key}
                    </td>

                    {/* Sections count */}
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                        <Layers className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{p.sections_count ?? p.sections?.length ?? 0}</span>
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 px-4">
                      <span className={`admin-badge ${
                        p.status === 'published' ? 'badge-published' :
                        p.status === 'draft' ? 'badge-draft' : 'badge-archived'
                      }`}>
                        {p.status}
                      </span>
                    </td>

                    {/* Navigation */}
                    <td className="py-4 px-4">
                      {p.show_in_navigation ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Visible</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Hidden</span>
                      )}
                    </td>

                    {/* Last Updated */}
                    <td className="py-4 px-4 text-slate-500 dark:text-slate-400 text-[11px]">
                      <div>{new Date(p.updated_at).toLocaleDateString()}</div>
                      <div className="text-[10px] text-slate-400">{p.updater?.name || 'Administrator'}</div>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {/* Edit Settings */}
                        <Link
                          to={`/pages/${p.id}/edit`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Edit Page Settings"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>

                        {/* Direct Page Builder Sections */}
                        <Link
                          to={`/pages/${p.id}/edit?tab=builder`}
                          className="p-1.5 rounded-lg text-indigo-600 dark:text-amber-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors"
                          title="Edit & Reorder Sections"
                        >
                          <Layers className="w-4 h-4" />
                        </Link>

                        {/* Preview */}
                        <button
                          type="button"
                          onClick={() => handlePreview(p)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Preview Page"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Duplicate */}
                        {canCreate && (
                          <button
                            type="button"
                            onClick={() => handleDuplicate(p)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Duplicate Page"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        )}

                        {/* Publish / Unpublish Toggle */}
                        {canPublish && (
                          p.status === 'published' ? (
                            <button
                              type="button"
                              onClick={() => handleUnpublish(p)}
                              className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                              title="Unpublish (Hide from visitors)"
                            >
                              <Archive className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handlePublish(p)}
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                              title="Publish Live"
                            >
                              <Globe className="w-4 h-4" />
                            </button>
                          )
                        )}

                        {canPublish && p.status !== 'archived' && (
                          <button
                            type="button"
                            onClick={() => handleArchive(p)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Archive Page"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                        )}

                        {/* Delete */}
                        {canDelete && !p.is_system && (
                          <button
                            type="button"
                            onClick={() => handleDeletePrompt(p)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            title="Delete Page"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.last_page > 1 && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing Page {pagination.current_page} of {pagination.last_page} ({pagination.total} total pages)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={pagination.current_page <= 1}
                onClick={() => setPagination(p => ({ ...p, current_page: p.current_page - 1 }))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.current_page >= pagination.last_page}
                onClick={() => setPagination(p => ({ ...p, current_page: p.current_page + 1 }))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.confirmLabel}
        isDanger={confirmModal.isDanger}
        warningDetails={confirmModal.warningDetails}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />

      {/* Responsive Preview Modal */}
      <PreviewModal
        isOpen={previewState.isOpen}
        onClose={() => setPreviewState(prev => ({ ...prev, isOpen: false }))}
        previewUrl={previewState.url}
        title={previewState.title}
      />
    </div>
  );
}
