import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Mail,
  Phone,
  MessageSquare,
  Building2,
  Calendar,
  Clock,
  Search,
  Download,
  Plus,
  Trash2,
  ExternalLink,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronRight,
  Filter,
  FileText,
  Sparkles,
  Send,
  Eye,
  Tag,
  MapPin,
  DollarSign,
  UserCheck,
} from 'lucide-react';
import inquiriesService from '../../services/inquiriesService';

const STATUS_CONFIG = {
  new: {
    label: 'New Inquiry',
    color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800/60',
    dot: 'bg-blue-500 animate-pulse',
  },
  in_discussion: {
    label: 'In Discussion',
    color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
  contacted: {
    label: 'Contacted',
    color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-800/60',
    dot: 'bg-purple-500',
  },
  converted: {
    label: 'Converted / Client',
    color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  archived: {
    label: 'Archived',
    color: 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
    dot: 'bg-slate-400',
  },
};

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');

  // Modals & detail view
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [notification, setNotification] = useState(null);

  // New lead form state
  const [newLeadForm, setNewLeadForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    project: 'Commercial & Industrial',
    budget: '',
    location: '',
    subject: '',
    message: '',
    status: 'new',
    source: 'Manual / Office Entry',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await inquiriesService.getInquiries();
      if (res && res.success) {
        setInquiries(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load inquiries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Listen for live inquiry submissions from website in real time (same tab)
    const handleUpdate = (e) => {
      if (e.detail?.key === 'inquiries') {
        loadData();
      }
    };
    window.addEventListener('bothra_cms_update', handleUpdate);

    // Listen for cross-tab inquiries submissions (e.g., visitor on public website tab)
    const handleStorage = (e) => {
      if (e.key === 'bothra_admin_inquiries') {
        loadData();
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('bothra_cms_update', handleUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const showToast = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // Status Counts
  const counts = useMemo(() => {
    return {
      all: inquiries.length,
      new: inquiries.filter((i) => i.status === 'new').length,
      in_discussion: inquiries.filter((i) => i.status === 'in_discussion').length,
      contacted: inquiries.filter((i) => i.status === 'contacted').length,
      converted: inquiries.filter((i) => i.status === 'converted').length,
      archived: inquiries.filter((i) => i.status === 'archived').length,
    };
  }, [inquiries]);

  // Unique project types for filtering
  const projectTypes = useMemo(() => {
    const set = new Set();
    inquiries.forEach((i) => {
      if (i.project) set.add(i.project);
    });
    return Array.from(set);
  }, [inquiries]);

  // Filtered List
  const filteredInquiries = useMemo(() => {
    return inquiries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (projectFilter !== 'all' && item.project !== projectFilter) return false;
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const match =
          (item.name || '').toLowerCase().includes(q) ||
          (item.company || '').toLowerCase().includes(q) ||
          (item.email || '').toLowerCase().includes(q) ||
          (item.phone || '').toLowerCase().includes(q) ||
          (item.subject || '').toLowerCase().includes(q) ||
          (item.message || '').toLowerCase().includes(q) ||
          (item.location || '').toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [inquiries, statusFilter, projectFilter, searchTerm]);

  // Change Status Handler
  const handleStatusChange = async (id, newStatus) => {
    const res = await inquiriesService.updateInquiryStatus(id, newStatus);
    if (res.success) {
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
      );
      if (selectedInquiry && selectedInquiry.id === id) {
        setSelectedInquiry((prev) => ({ ...prev, status: newStatus }));
      }
      showToast(`Inquiry status updated to "${STATUS_CONFIG[newStatus]?.label || newStatus}"`);
    }
  };

  // Delete Handler
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this client inquiry?')) {
      const res = await inquiriesService.deleteInquiry(id);
      if (res.success) {
        setInquiries((prev) => prev.filter((i) => i.id !== id));
        if (selectedInquiry && selectedInquiry.id === id) {
          setSelectedInquiry(null);
        }
        showToast('Inquiry record deleted successfully');
      }
    }
  };

  // Add Note Handler
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNoteText.trim() || !selectedInquiry) return;
    const res = await inquiriesService.addNote(selectedInquiry.id, newNoteText.trim());
    if (res.success) {
      setSelectedInquiry(res.data);
      setInquiries((prev) =>
        prev.map((item) => (item.id === selectedInquiry.id ? res.data : item))
      );
      setNewNoteText('');
      showToast('Internal note appended to inquiry history');
    }
  };

  // Create Manual Lead Handler
  const handleCreateLead = async (e) => {
    e.preventDefault();
    if (!newLeadForm.name || !newLeadForm.phone) {
      alert('Please provide at least a Client Name and Phone Number.');
      return;
    }
    const res = await inquiriesService.createInquiry(newLeadForm);
    if (res.success) {
      setInquiries((prev) => [res.data, ...prev]);
      setShowAddModal(false);
      setNewLeadForm({
        name: '',
        company: '',
        email: '',
        phone: '',
        project: 'Commercial & Industrial',
        budget: '',
        location: '',
        subject: '',
        message: '',
        status: 'new',
        source: 'Manual / Office Entry',
      });
      showToast('New client inquiry registered successfully!');
    }
  };

  // Smart clean and formatting for WhatsApp link
  const getWhatsAppUrl = (phone, name) => {
    if (!phone) return '#';
    let digits = String(phone).replace(/[^0-9]/g, '');
    if (!digits) return '#';

    // If it's a 10-digit Indian mobile number (starts with 6, 7, 8, or 9), prefix with India country code 91
    if (digits.length === 10 && /^[6-9]/.test(digits)) {
      digits = '91' + digits;
    } else if (digits.length === 11 && digits.startsWith('0')) {
      // e.g. 09829012345 -> 919829012345
      digits = '91' + digits.slice(1);
    }

    const text = encodeURIComponent(`Hello ${name || 'Client'}, regarding your Bothra Buildtech inquiry.`);
    return `https://wa.me/${digits}?text=${text}`;
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-2xl border border-indigo-500/40 text-xs font-semibold animate-slide-up">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white relative overflow-hidden shadow-xl border border-indigo-800/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Users className="w-3.5 h-3.5 text-amber-400" />
              <span>Direct Client Reach Out Desk</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Client Inquiries & Leads
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Everyone who wants to reach out to Bothra Buildtech — review project inquiries, client contact details, requirements, and follow up directly via Call, Email, or WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {inquiries.length > 0 && (
              <button
                type="button"
                onClick={async () => {
                  if (window.confirm('Are you sure you want to clear all inquiries from the desk? This action cannot be undone.')) {
                    await inquiriesService.clearAllInquiries();
                    setInquiries([]);
                    setSelectedInquiry(null);
                    showToast('All inquiries have been cleared.');
                  }
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-semibold text-xs border border-rose-500/30 transition-all shadow-sm"
                title="Clear all recorded inquiries"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                <span>Clear All</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => inquiriesService.exportToCsv(filteredInquiries)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all shadow-sm"
              title="Download inquiries as CSV spreadsheet"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all transform hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4" />
              <span>Record New Inquiry</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Pipeline Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="admin-card p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="font-semibold">Total Submissions</span>
            <span className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <MessageSquare className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {counts.all}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Direct inquiries on file</div>
        </div>

        <div className="admin-card p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="font-semibold">New / Unread</span>
            <span className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <AlertCircle className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">
            {counts.new}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Pending first team response</div>
        </div>

        <div className="admin-card p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="font-semibold">In Discussion</span>
            <span className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400">
            {counts.in_discussion}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Active client negotiations</div>
        </div>

        <div className="admin-card p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="font-semibold">Converted / Clients</span>
            <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {counts.converted}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Successful deal executions</div>
        </div>
      </div>

      {/* Main Container: Search, Tabs & Inquiries List */}
      <div className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        {/* Controls Bar: Search & Status Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          {/* Search Box */}
          <div className="relative w-full lg:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by client name, email, phone, company, message..."
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {[
              { key: 'all', label: 'All Inquiries', count: counts.all },
              { key: 'new', label: 'New', count: counts.new },
              { key: 'in_discussion', label: 'In Discussion', count: counts.in_discussion },
              { key: 'contacted', label: 'Contacted', count: counts.contacted },
              { key: 'converted', label: 'Converted', count: counts.converted },
              { key: 'archived', label: 'Archived', count: counts.archived },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  statusFilter === tab.key
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    statusFilter === tab.key
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Project category filter chip row */}
        {projectTypes.length > 0 && (
          <div className="flex items-center gap-2 py-3 border-b border-slate-100 dark:border-slate-800/60 overflow-x-auto text-xs">
            <span className="text-slate-400 font-semibold flex items-center gap-1 text-[11px] uppercase tracking-wider">
              <Filter className="w-3 h-3" />
              Filter by Scope:
            </span>
            <button
              type="button"
              onClick={() => setProjectFilter('all')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                projectFilter === 'all'
                  ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All Project Types
            </button>
            {projectTypes.map((pt) => (
              <button
                key={pt}
                type="button"
                onClick={() => setProjectFilter(pt)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  projectFilter === pt
                    ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {pt}
              </button>
            ))}
          </div>
        )}

        {/* Inquiries List */}
        {filteredInquiries.length === 0 ? (
          <div className="py-16 text-center text-slate-400 space-y-3">
            <Users className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700" />
            <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">
              No inquiries found
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchTerm || statusFilter !== 'all' || projectFilter !== 'all'
                ? 'Try adjusting your search criteria or filter tags.'
                : 'No inquiries have been received yet. Submissions from the website contact form will appear here automatically.'}
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredInquiries.map((inquiry) => {
              const statusCfg = STATUS_CONFIG[inquiry.status] || STATUS_CONFIG.new;
              return (
                <div
                  key={inquiry.id}
                  className="py-5 px-3 -mx-3 rounded-xl hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  {/* Left: Client Monogram, Name & Details */}
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-800 text-white font-bold text-base flex items-center justify-center shrink-0 shadow-sm">
                      {inquiry.name ? inquiry.name.charAt(0).toUpperCase() : 'C'}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {inquiry.name}
                        </h3>
                        {inquiry.company && (
                          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                            • {inquiry.company}
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusCfg.color}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                          {statusCfg.label}
                        </span>
                      </div>

                      {/* Subject & Message Preview */}
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1 line-clamp-1">
                        {inquiry.subject || 'Consultation Request'}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                        {inquiry.message}
                      </p>

                      {/* Client Contact Info Pills */}
                      <div className="flex flex-wrap items-center gap-3 mt-3 text-xs">
                        {inquiry.phone && (
                          <span
                            className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 font-mono text-[11px]"
                            title="Contact phone / WhatsApp"
                          >
                            <span className="text-slate-400 font-sans font-normal">Ph:</span>
                            <span>{inquiry.phone}</span>
                          </span>
                        )}

                        {inquiry.phone && (
                          <a
                            href={getWhatsAppUrl(inquiry.phone, inquiry.name)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
                            title="Message on WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                        )}

                        {inquiry.email && (
                          <a
                            href={`mailto:${inquiry.email}?subject=Re: Bothra Buildtech Inquiry`}
                            className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-indigo-600 font-medium"
                            title="Send email reply"
                          >
                            <Mail className="w-3.5 h-3.5 text-indigo-500" />
                            <span>{inquiry.email}</span>
                          </a>
                        )}

                        {inquiry.location && (
                          <span className="inline-flex items-center gap-1 text-slate-400 text-[11px]">
                            <MapPin className="w-3 h-3" />
                            <span>{inquiry.location}</span>
                          </span>
                        )}

                        {inquiry.budget && (
                          <span className="inline-flex items-center gap-1 text-slate-500 text-[11px] font-mono">
                            <DollarSign className="w-3 h-3 text-amber-500" />
                            <span>Budget: {inquiry.budget}</span>
                          </span>
                        )}

                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(inquiry.createdAt).toLocaleString()}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions & Status Picker */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-end lg:self-center">
                    {/* Status Dropdown */}
                    <select
                      value={inquiry.status || 'new'}
                      onChange={(e) => handleStatusChange(inquiry.id, e.target.value)}
                      className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="new">New</option>
                      <option value="in_discussion">In Discussion</option>
                      <option value="contacted">Contacted</option>
                      <option value="converted">Converted</option>
                      <option value="archived">Archived</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setSelectedInquiry(inquiry)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-xs font-bold transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Full Details</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(inquiry.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                      title="Delete inquiry record"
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

      {/* ========================================================================= */}
      {/* MODAL 1: FULL INQUIRY DETAILS & INTERNAL TEAM NOTES DRAWER */}
      {/* ========================================================================= */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl overflow-hidden my-auto">
            {/* Modal Header */}
            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div className="min-w-0 pr-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-600 dark:text-amber-400 font-bold block">
                  Client Reach Out Dossier
                </span>
                <div className="flex items-center gap-2 mt-0.5 min-w-0">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">
                    {selectedInquiry.name}
                  </h2>
                  {selectedInquiry.company && (
                    <span className="text-xs text-slate-500 font-medium truncate max-w-[180px]">
                      • {selectedInquiry.company}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                title="Close dossier"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Compact Body */}
            <div className="px-4 py-3 overflow-y-auto space-y-2.5 flex-1 min-h-0 text-xs">
              {/* Direct Quick Contact Toolbar: WhatsApp & Email (Compact single-line) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedInquiry.phone ? (
                  <a
                    href={getWhatsAppUrl(selectedInquiry.phone, selectedInquiry.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center justify-between gap-2 transition-colors text-xs shadow-xs"
                    title={`Open WhatsApp chat with ${selectedInquiry.phone}`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <MessageCircle className="w-3.5 h-3.5 shrink-0 text-white" />
                      <span className="truncate">WhatsApp: <strong className="font-mono">{selectedInquiry.phone}</strong></span>
                    </span>
                    <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
                  </a>
                ) : (
                  <div className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/60 text-slate-400 text-xs flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 shrink-0 opacity-40" />
                    <span>No WhatsApp / Phone</span>
                  </div>
                )}

                {selectedInquiry.email ? (
                  <a
                    href={`mailto:${selectedInquiry.email}?subject=Re: ${encodeURIComponent(selectedInquiry.subject || 'Bothra Buildtech Consultation')}`}
                    className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/60 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 font-semibold flex items-center justify-between gap-2 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors text-xs"
                    title={`Email ${selectedInquiry.email}`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <Mail className="w-3.5 h-3.5 shrink-0 text-indigo-500 dark:text-indigo-400" />
                      <span className="truncate">Email: {selectedInquiry.email}</span>
                    </span>
                    <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
                  </a>
                ) : (
                  <div className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/60 text-slate-400 text-xs flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 shrink-0 opacity-40" />
                    <span>No Email Address</span>
                  </div>
                )}
              </div>

              {/* Inquiry Metadata Strip */}
              <div className="grid grid-cols-4 gap-2 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950/40 border border-slate-200/60 dark:border-slate-800 text-[11px]">
                <div>
                  <span className="text-[9px] text-slate-400 font-bold uppercase block">Scope</span>
                  <span className="font-semibold text-slate-900 dark:text-white mt-0.5 truncate block">
                    {selectedInquiry.project || 'General'}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-bold uppercase block">Budget</span>
                  <span className="font-semibold text-amber-600 dark:text-amber-400 mt-0.5 truncate block">
                    {selectedInquiry.budget || 'Undisclosed'}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-bold uppercase block">Source</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 mt-0.5 truncate block">
                    {selectedInquiry.source || 'Website'}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-bold uppercase block">Date</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 mt-0.5 truncate block">
                    {new Date(selectedInquiry.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Client Message Description */}
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-0.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                  {selectedInquiry.subject || 'Client Inquiry Message'}
                </span>
                <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed max-h-16 overflow-y-auto whitespace-pre-wrap">
                  {selectedInquiry.message || 'No description provided.'}
                </p>
              </div>

              {/* Internal Notes Section */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                    Internal Follow-Up Notes ({selectedInquiry.notes?.length || 0})
                  </span>
                  <span className="text-[9px] text-slate-400">Admin eyes only</span>
                </div>

                {/* Add Note Input Form */}
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Add follow-up notes (e.g. Sent brochure, quote agreed)..."
                    className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shrink-0"
                  >
                    Add Note
                  </button>
                </form>

                {/* Notes History */}
                {selectedInquiry.notes?.length > 0 && (
                  <div className="space-y-1 max-h-16 overflow-y-auto">
                    {selectedInquiry.notes.map((note) => (
                      <div
                        key={note.id}
                        className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/80 text-[11px] flex items-center justify-between gap-2"
                      >
                        <p className="text-slate-700 dark:text-slate-300 truncate">
                          <strong className="text-indigo-600 dark:text-amber-400 mr-1.5">{note.author || 'Staff'}:</strong>
                          {note.text}
                        </p>
                        <span className="text-[9px] text-slate-400 shrink-0">
                          {new Date(note.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/40 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Pipeline Stage:</span>
                <select
                  value={selectedInquiry.status || 'new'}
                  onChange={(e) => handleStatusChange(selectedInquiry.id, e.target.value)}
                  className="text-xs font-bold px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                >
                  <option value="new">New</option>
                  <option value="in_discussion">In Discussion</option>
                  <option value="contacted">Contacted</option>
                  <option value="converted">Converted / Closed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: RECORD NEW MANUAL / WALK-IN LEAD MODAL */}
      {/* ========================================================================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] my-auto">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Record New Client Inquiry / Walk-in
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Log phone calls, office meetings, or direct WhatsApp leads manually.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="p-4 sm:p-5 overflow-y-auto space-y-3.5 flex-1 min-h-0 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Client Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.name}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                    placeholder="e.g. Rajesh Bothra"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Company / Organization
                  </label>
                  <input
                    type="text"
                    value={newLeadForm.company}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, company: e.target.value })}
                    placeholder="e.g. Apex Logistics"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.phone}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                    placeholder="+91 98290 12345"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={newLeadForm.email}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                    placeholder="client@example.com"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Project Interest / Scope
                  </label>
                  <select
                    value={newLeadForm.project}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, project: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-900 dark:text-white"
                  >
                    <option value="Commercial & Industrial">Commercial & Industrial</option>
                    <option value="Residential & Hospitality">Residential & Hospitality</option>
                    <option value="Commercial Complex">Commercial Complex</option>
                    <option value="Joint Venture / Investment">Joint Venture / Investment</option>
                    <option value="Institutional Infrastructure">Institutional Infrastructure</option>
                    <option value="General Consultation">General Consultation</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Estimated Budget
                  </label>
                  <input
                    type="text"
                    value={newLeadForm.budget}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, budget: e.target.value })}
                    placeholder="e.g. ₹10 - 15 Crores"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Inquiry Subject
                </label>
                <input
                  type="text"
                  value={newLeadForm.subject}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, subject: e.target.value })}
                  placeholder="e.g. Warehousing Facility Construction Consultation"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Client Requirement Details
                </label>
                <textarea
                  rows={3}
                  value={newLeadForm.message}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, message: e.target.value })}
                  placeholder="Describe scope, land parcel, timeline, or consultation notes..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-md shadow-indigo-600/30"
                >
                  Save Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
