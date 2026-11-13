import React, { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { contentService } from '../../services/contentService';

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [notes, setNotes] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    loadInquiries();
  }, [statusFilter]);

  const loadInquiries = async () => {
    setLoading(true);
    const params = statusFilter ? { status: statusFilter } : {};
    const res = await contentService.getInquiries(params);
    setLoading(false);
    if (res.success && res.data) setInquiries(res.data);
  };

  const openDetails = (inq) => {
    setSelectedInquiry(inq);
    setNotes(inq.internal_notes || '');
  };

  const handleUpdateStatus = async (status) => {
    if (!selectedInquiry) return;
    await contentService.updateInquiry(selectedInquiry.id, { status, internal_notes: notes });
    setSelectedInquiry(null);
    loadInquiries();
  };

  const handleSaveNotes = async () => {
    if (!selectedInquiry) return;
    setSavingNote(true);
    await contentService.updateInquiry(selectedInquiry.id, { internal_notes: notes });
    setSavingNote(false);
    loadInquiries();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this contact inquiry record?')) {
      await contentService.deleteInquiry(id);
      loadInquiries();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Contact Inquiries
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review customer leads, site inspection requests, and corporate proposals.
          </p>
        </div>

        {/* Status filters */}
        <div className="flex items-center gap-2">
          {['', 'new', 'in_progress', 'resolved'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                statusFilter === st ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {st || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Inquiries Table */}
      <div className="admin-card overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider font-bold">
            <tr>
              <th className="py-3.5 px-6">Sender Details</th>
              <th className="py-3.5 px-4">Subject</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Received</th>
              <th className="py-3.5 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr><td colSpan="5" className="py-12 text-center text-slate-400">Loading inquiries...</td></tr>
            ) : inquiries.length === 0 ? (
              <tr><td colSpan="5" className="py-12 text-center text-slate-400">No contact inquiries found.</td></tr>
            ) : (
              inquiries.map((inq) => (
                <tr key={inq.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-4 px-6">
                    <span className="font-bold text-sm text-slate-900 dark:text-white block">{inq.name}</span>
                    <span className="text-[11px] text-slate-500 block">{inq.email}</span>
                    {inq.phone && <span className="text-[11px] text-slate-400 block">{inq.phone}</span>}
                  </td>
                  <td className="py-4 px-4">
                    <span className="font-medium text-slate-800 dark:text-slate-200 block">{inq.subject || 'Website Inquiry'}</span>
                    <span className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{inq.message}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`admin-badge ${
                      inq.status === 'new' ? 'badge-draft text-amber-700 bg-amber-50' :
                      inq.status === 'resolved' ? 'badge-published' : 'badge-archived'
                    }`}>
                      {inq.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-slate-400 text-[11px]">
                    {new Date(inq.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openDetails(inq)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-amber-400 font-semibold text-xs hover:bg-indigo-600 hover:text-white transition-all"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(inq.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Inquiry Detail Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-2xl max-h-[85vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Inquiry from {selectedInquiry.name}</h3>
                <span className="text-xs text-slate-400">Received {new Date(selectedInquiry.created_at).toLocaleString()}</span>
              </div>
              <button type="button" onClick={() => setSelectedInquiry(null)} className="text-slate-400">✕</button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs">
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[10px] block">Email</span>
                  <a href={`mailto:${selectedInquiry.email}`} className="text-indigo-600 dark:text-amber-400 font-semibold">{selectedInquiry.email}</a>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[10px] block">Phone</span>
                  <span className="text-slate-800 dark:text-slate-200 font-mono">{selectedInquiry.phone || 'Not provided'}</span>
                </div>
              </div>

              <div>
                <span className="text-xs font-bold uppercase text-slate-500 block mb-2">Message Body</span>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {selectedInquiry.message}
                </div>
              </div>

              {/* Internal Notes restricted to Admin */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold uppercase text-slate-500">Internal Administrator Notes (Restricted)</span>
                  <button type="button" onClick={handleSaveNotes} disabled={savingNote} className="text-xs font-semibold text-indigo-600 hover:underline">
                    {savingNote ? 'Saving...' : 'Save Notes'}
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="admin-input resize-none"
                  placeholder="Record follow-up calls, staff assignments, or client conversation notes here..."
                />
              </div>

              {/* Status progression actions */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500">Update Progression Status:</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleUpdateStatus('in_progress')} className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-semibold">
                    In Progress
                  </button>
                  <button type="button" onClick={() => handleUpdateStatus('resolved')} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
                    Mark Resolved
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
