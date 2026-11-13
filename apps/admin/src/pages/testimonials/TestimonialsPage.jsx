import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Star } from 'lucide-react';
import { contentService } from '../../services/contentService';

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ author_name: '', role: '', content: '', rating: 5, project_tag: '', display_order: 1 });

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    const res = await contentService.getTestimonials();
    setLoading(false);
    if (res.success) setTestimonials(res.data || []);
  };

  const handleOpen = (item = null) => {
    setEditing(item);
    setForm(item ? { ...item } : { author_name: '', role: '', content: '', rating: 5, project_tag: '', display_order: testimonials.length + 1 });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await contentService.saveTestimonial(form, editing?.id);
    setShowModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this testimonial?')) {
      await contentService.deleteTestimonial(id);
      load();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Client Testimonials</h1>
          <p className="text-xs text-slate-500 mt-1">Buyer reviews, resident feedback, and partner testimonials.</p>
        </div>
        <button type="button" onClick={() => handleOpen()} className="admin-btn admin-btn-primary text-xs">
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading testimonials...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map(t => (
            <div key={t.id} className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <div className="flex gap-1 text-amber-500 mb-3">
                  {[...Array(t.rating || 5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />)}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 italic leading-relaxed">"{t.content}"</p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <span className="font-bold text-xs text-slate-900 dark:text-white block">{t.author_name}</span>
                  <span className="text-[10px] text-slate-400 block">{t.role}</span>
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => handleOpen(t)} className="p-1.5 rounded text-slate-500 hover:text-indigo-600"><Edit2 className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleDelete(t.id)} className="p-1.5 rounded text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6">
            <h3 className="text-lg font-bold mb-4">{editing ? 'Edit Testimonial' : 'Add Testimonial'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Author Name *</label>
                <input type="text" required value={form.author_name} onChange={e => setForm({...form, author_name: e.target.value})} className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Role / Designation</label>
                <input type="text" value={form.role} onChange={e => setForm({...form, role: e.target.value})} className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Project Associated</label>
                <input type="text" value={form.project_tag} onChange={e => setForm({...form, project_tag: e.target.value})} className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Review Quote *</label>
                <textarea rows={4} required value={form.content} onChange={e => setForm({...form, content: e.target.value})} className="admin-input" />
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-xs font-semibold text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-bold text-xs">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
