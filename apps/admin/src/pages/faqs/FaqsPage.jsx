import React, { useEffect, useState } from 'react';
import { HelpCircle, Plus, Trash2, Edit3, Eye, EyeOff, Save, X, ChevronUp, ChevronDown, CheckCircle2, AlertCircle } from 'lucide-react';
import assetsService from '../../services/assetsService';

const PAGE_OPTIONS = ['Home', 'Projects', 'About Us', 'Contact Us', 'Other Businesses'];

const EMPTY_FORM = {
  id: '',
  question: '',
  answer: '',
  assignedPages: ['Home'],
  isActive: true,
};

export default function FaqsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const loadFaqs = async () => {
    setLoading(true);
    try {
      const res = await assetsService.getAssets({ type: 'faq' });
      const list = res?.success && Array.isArray(res.data)
        ? res.data.filter((a) => a.type === 'faq').sort((a, b) => (a.order || 0) - (b.order || 0))
        : [];
      setItems(list);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  const openNew = () => setEditing({ ...EMPTY_FORM });

  const openEdit = (item) => {
    setEditing({
      id: item.id || item._id,
      question: item.title || item.data?.question || '',
      answer: item.description || item.data?.answer || '',
      assignedPages: Array.isArray(item.assignedPages) && item.assignedPages.length ? item.assignedPages : ['Home'],
      isActive: item.isActive !== false,
    });
  };

  const togglePage = (pageName) => {
    setEditing((prev) => {
      const exists = prev.assignedPages.includes(pageName);
      return {
        ...prev,
        assignedPages: exists ? prev.assignedPages.filter((p) => p !== pageName) : [...prev.assignedPages, pageName],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing.question.trim() || !editing.answer.trim()) return;
    setSaving(true);
    try {
      const payload = {
        type: 'faq',
        title: editing.question.trim(),
        category: 'FAQ',
        description: editing.answer.trim(),
        assignedPages: editing.assignedPages,
        isActive: editing.isActive,
        order: editing.id ? undefined : items.length + 1,
        data: {
          question: editing.question.trim(),
          answer: editing.answer.trim(),
        },
      };

      const res = editing.id
        ? await assetsService.updateAsset(editing.id, payload)
        : await assetsService.createAsset(payload);

      if (res && res.success === false) {
        throw new Error(res.message || 'Failed to save FAQ.');
      }

      setEditing(null);
      showToast('success', editing.id ? 'FAQ updated.' : 'FAQ created.');
      await loadFaqs();
    } catch (err) {
      showToast('error', err?.message || 'Failed to save FAQ.');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    const reindexed = next.map((item, idx) => ({ ...item, order: idx + 1 }));
    setItems(reindexed);
    try {
      await Promise.all([
        assetsService.updateAsset(reindexed[index].id || reindexed[index]._id, { order: reindexed[index].order }),
        assetsService.updateAsset(reindexed[target].id || reindexed[target]._id, { order: reindexed[target].order }),
      ]);
      showToast('success', 'FAQ order updated.');
    } catch {
      showToast('error', 'Failed to persist FAQ order.');
    }
  };

  const handleToggleActive = async (item) => {
    const id = item.id || item._id;
    const nextActive = item.isActive === false;
    try {
      const res = await assetsService.updateAsset(id, { ...item, isActive: nextActive });
      if (res && res.success === false) throw new Error(res.message);
      setItems((prev) => prev.map((f) => ((f.id || f._id) === id ? { ...f, isActive: nextActive } : f)));
      showToast('success', `FAQ ${nextActive ? 'activated' : 'hidden'}.`);
    } catch (err) {
      showToast('error', err?.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete FAQ "${item.title}"?`)) return;
    const id = item.id || item._id;
    try {
      const res = await assetsService.deleteAsset(id);
      if (res && res.success === false) throw new Error(res.message);
      setItems((prev) => prev.filter((f) => (f.id || f._id) !== id));
      showToast('success', 'FAQ deleted.');
    } catch (err) {
      showToast('error', err?.message || 'Failed to delete FAQ.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <HelpCircle className="w-6 h-6 text-blue-600" />
            FAQs
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage frequently asked questions, page assignments, display order, and active status.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add FAQ</span>
        </button>
      </div>

      {toast && (
        <div className={`px-4 py-3 rounded-xl border text-sm font-medium flex items-center gap-2 ${
          toast.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300'
            : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/30 dark:border-rose-800 dark:text-rose-300'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      {editing && (
        <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {editing.id ? 'Edit FAQ' : 'New FAQ'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="p-1 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Question *</label>
            <input
              type="text"
              required
              value={editing.question}
              onChange={(e) => setEditing({ ...editing, question: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              placeholder="e.g. What types of developments does Bothra Buildtech undertake?"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Answer *</label>
            <textarea
              rows={3}
              required
              value={editing.answer}
              onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              placeholder="Write the answer..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Page Assignment</label>
            <div className="flex flex-wrap gap-2">
              {PAGE_OPTIONS.map((page) => {
                const checked = editing.assignedPages.includes(page);
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => togglePage(page)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      checked
                        ? 'bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-950/40 dark:border-blue-700 dark:text-blue-300'
                        : 'bg-white border-slate-200 text-slate-600 dark:bg-slate-950 dark:border-slate-700 dark:text-slate-400'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isActive}
                onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                className="rounded border-slate-300 text-blue-600"
              />
              <span>Active (visible on website)</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save FAQ'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">Loading FAQs...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No FAQs yet. Click <strong>Add FAQ</strong> above to create one.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item, idx) => {
              const id = item.id || item._id;
              const active = item.isActive !== false;
              return (
                <div key={id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex flex-col gap-0.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        className="p-1 rounded text-slate-400 hover:text-blue-600 disabled:opacity-25"
                        title="Move up"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        className="p-1 rounded text-slate-400 hover:text-blue-600 disabled:opacity-25"
                        title="Move down"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title || item.data?.question}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                        {item.description || item.data?.answer}
                      </p>
                      {Array.isArray(item.assignedPages) && item.assignedPages.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {item.assignedPages.map((pg) => (
                            <span key={pg} className="px-2 py-0.5 text-[10px] font-medium rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {pg}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(item)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
                        active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800'
                          : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                      }`}
                    >
                      {active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{active ? 'Active' : 'Hidden'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/30 dark:text-blue-300"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      title="Delete FAQ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
