import React, { useEffect, useState } from 'react';
import { MessageSquareQuote, Plus, Trash2, Edit3, Eye, EyeOff, Save, X, CheckCircle2, AlertCircle } from 'lucide-react';
import apiClient from '../../services/apiClient';
import ImageFieldControl from '../../components/ui/ImageFieldControl';
import { resolveImageUrl } from '../../utils/url';

const EMPTY_FORM = {
  id: '',
  clientName: '',
  designation: '',
  quote: '',
  image: '',
  isActive: true,
};

export default function TestimonialsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const loadTestimonials = async () => {
    setLoading(true);
    try {
      let res = await apiClient.get('/admin/testimonials');
      if (!res?.success || !Array.isArray(res.data) || res.data.length === 0) {
        res = await apiClient.get('/public/testimonials');
      }
      const list = res?.success && Array.isArray(res.data) ? res.data : [];
      setItems(
        list.map((r) => ({
          ...r,
          id: r.id || r._id,
          title: r.author || r.name || r.title || '',
          subtitle: r.role || r.designation || r.subtitle || '',
          description: r.content || r.quote || r.description || '',
          image: r.image || r.projectImage || r.avatar || '',
          isActive: r.approved !== false && r.isActive !== false,
        }))
      );
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTestimonials();
  }, []);

  const openNew = () => setEditing({ ...EMPTY_FORM });

  const openEdit = (item) => {
    setEditing({
      id: item.id || item._id,
      clientName: item.title || item.data?.author || '',
      designation: item.data?.role || item.subtitle || item.category || '',
      quote: item.description || item.data?.quote || '',
      image: item.image || item.imageUrl || '',
      isActive: item.isActive !== false,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing.clientName.trim() || !editing.quote.trim()) return;
    setSaving(true);
    try {
      const payload = {
        author: editing.clientName.trim(),
        role: editing.designation.trim(),
        content: editing.quote.trim(),
        company: editing.company || '',
        project: editing.project || '',
        projectImage: editing.image,
        image: editing.image,
        approved: editing.isActive,
        featured: true,
      };

      const res = editing.id
        ? await apiClient.put(`/admin/testimonials/${editing.id}`, payload)
        : await apiClient.post('/admin/testimonials', payload);

      if (res && res.success === false) {
        throw new Error(res.message || 'Failed to save testimonial.');
      }

      setEditing(null);
      showToast('success', editing.id ? 'Testimonial updated.' : 'Testimonial created.');
      await loadTestimonials();
    } catch (err) {
      showToast('error', err?.message || 'Failed to save testimonial.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item) => {
    const id = item.id || item._id;
    const nextActive = item.isActive === false;
    try {
      const res = await apiClient.put(`/admin/testimonials/${id}`, { approved: nextActive });
      if (res && res.success === false) throw new Error(res.message);
      setItems((prev) => prev.map((t) => ((t.id || t._id) === id ? { ...t, isActive: nextActive } : t)));
      showToast('success', `Testimonial ${nextActive ? 'activated' : 'hidden'}.`);
    } catch (err) {
      showToast('error', err?.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete testimonial from "${item.title || 'this client'}"?`)) return;
    const id = item.id || item._id;
    try {
      const res = await apiClient.delete(`/admin/testimonials/${id}`);
      if (res && res.success === false) throw new Error(res.message);
      setItems((prev) => prev.filter((t) => (t.id || t._id) !== id));
      showToast('success', 'Testimonial deleted.');
    } catch (err) {
      showToast('error', err?.message || 'Failed to delete testimonial.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <MessageSquareQuote className="w-6 h-6 text-blue-600" />
            Testimonials
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage client testimonials, designations, profile images, and visibility.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              await loadTestimonials();
              showToast('success', 'Testimonials published live to the website!');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Publish Changes</span>
          </button>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Testimonial</span>
          </button>
        </div>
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
        <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {editing.id ? 'Edit Testimonial' : 'New Testimonial'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="p-1 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Client Name *</label>
              <input
                type="text"
                required
                value={editing.clientName}
                onChange={(e) => setEditing({ ...editing, clientName: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                placeholder="e.g. Rahul Sharma"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Client Designation</label>
              <input
                type="text"
                value={editing.designation}
                onChange={(e) => setEditing({ ...editing, designation: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                placeholder="e.g. Director of Facilities"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Testimonial Content *</label>
            <textarea
              rows={3}
              required
              value={editing.quote}
              onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              placeholder="Write the client testimonial..."
            />
          </div>

          <ImageFieldControl
            label="Profile / Project Image"
            value={editing.image}
            onChange={(url) => setEditing({ ...editing, image: url })}
            category="Commercial"
          />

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
                <span>{saving ? 'Saving...' : 'Save Testimonial'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">Loading testimonials...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No testimonials yet. Click <strong>Add Testimonial</strong> above to create one.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item) => {
              const id = item.id || item._id;
              const active = item.isActive !== false;
              const imgUrl = item.image || item.imageUrl;
              return (
                <div key={id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
                      {imgUrl ? (
                        <img src={resolveImageUrl(imgUrl)} alt={item.title} className="w-full h-full object-cover" />
                      ) : (
                        <MessageSquareQuote className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title || item.data?.author}</h3>
                        {(item.data?.role || item.subtitle) && (
                          <span className="text-xs text-slate-500">• {item.data?.role || item.subtitle}</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                        “{item.description || item.data?.quote}”
                      </p>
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
                      title="Delete testimonial"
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
