import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { contentService } from '../../services/contentService';

export default function FaqsPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ question: '', answer: '', category: 'General', display_order: 1 });

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    const res = await contentService.getFaqs();
    setLoading(false);
    if (res.success) setFaqs(res.data || []);
  };

  const handleOpen = (item = null) => {
    setEditing(item);
    setForm(item ? { ...item } : { question: '', answer: '', category: 'General', display_order: faqs.length + 1 });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await contentService.saveFaq(form, editing?.id);
    setShowModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this FAQ?')) {
      await contentService.deleteFaq(id);
      load();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Frequently Asked Questions</h1>
          <p className="text-xs text-slate-500 mt-1">Manage common buyer inquiries and compliance answers.</p>
        </div>
        <button type="button" onClick={() => handleOpen()} className="admin-btn admin-btn-primary text-xs">
          <Plus className="w-4 h-4" /> Add FAQ
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading FAQs...</div>
      ) : (
        <div className="space-y-3">
          {faqs.map(f => (
            <div key={f.id} className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-amber-400">{f.category}</span>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{f.question}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1">{f.answer}</p>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button type="button" onClick={() => handleOpen(f)} className="p-1.5 rounded text-slate-500 hover:text-indigo-600"><Edit2 className="w-4 h-4" /></button>
                <button type="button" onClick={() => handleDelete(f.id)} className="p-1.5 rounded text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6">
            <h3 className="text-lg font-bold mb-4">{editing ? 'Edit FAQ' : 'Add FAQ'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Question *</label>
                <input type="text" required value={form.question} onChange={e => setForm({...form, question: e.target.value})} className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                <input type="text" value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Answer *</label>
                <textarea rows={4} required value={form.answer} onChange={e => setForm({...form, answer: e.target.value})} className="admin-input" />
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-xs font-semibold text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-bold text-xs">Save FAQ</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
