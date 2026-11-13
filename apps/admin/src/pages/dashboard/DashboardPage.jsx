import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPublicWebsiteUrl } from '../../utils/url';
import {
  FileText,
  Building2,
  Inbox,
  Image,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import pagesService from '../../services/pagesService';
import { contentService, projectsService, mediaService } from '../../services/contentService';
import authService from '../../services/authService';

export default function DashboardPage() {
  const user = authService.getCurrentUser();
  const [stats, setStats] = useState({
    pagesTotal: 0,
    pagesPublished: 0,
    projectsCount: 0,
    inquiriesCount: 0,
    mediaCount: 0,
  });
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [pagesRes, projectsRes, inquiriesRes, mediaRes, logsRes] = await Promise.all([
          pagesService.getPages({ per_page: 50 }),
          projectsService.getProjects({}),
          contentService.getInquiries({ per_page: 5 }),
          mediaService.getMedia({}),
          contentService.getActivityLogs({ per_page: 8 }),
        ]);

        const pages = pagesRes.data || [];
        setStats({
          pagesTotal: pages.length,
          pagesPublished: pages.filter(p => p.status === 'published').length,
          projectsCount: (projectsRes.data || []).length,
          inquiriesCount: (inquiriesRes.data || []).length,
          mediaCount: (mediaRes.data || []).length,
        });

        if (logsRes.success && logsRes.data) {
          setRecentLogs(logsRes.data);
        }
      } catch (err) {
        console.error('Error loading dashboard:', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white relative overflow-hidden shadow-xl border border-indigo-800/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Enterprise Dashboard
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
              Welcome, {user?.name || 'Administrator'}
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-xl">
              Bothra Buildtech Content Management System is online. Manage pages, projects, navigation, and website content without touching source code.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/pages/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Page</span>
            </Link>
            <a
              href={getPublicWebsiteUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all"
            >
              <span>Visit Public Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      {loading ? (
        <div className="admin-card p-8 text-center text-slate-400">Loading metrics...</div>
      ) : (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="admin-card p-6">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">CMS Pages</span>
            <FileText className="w-5 h-5 text-indigo-600 dark:text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
            {stats.pagesTotal}
          </div>
          <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{stats.pagesPublished} published live</span>
          </div>
        </div>

        <div className="admin-card p-6">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Projects</span>
            <Building2 className="w-5 h-5 text-indigo-600 dark:text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
            {stats.projectsCount}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            <span>Residential & Commercial</span>
          </div>
        </div>

        <div className="admin-card p-6">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Inquiries</span>
            <Inbox className="w-5 h-5 text-indigo-600 dark:text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
            {stats.inquiriesCount}
          </div>
          <div className="mt-2 text-xs text-indigo-600 dark:text-amber-400 font-medium">
            <Link to="/inquiries" className="hover:underline">Review entries &rarr;</Link>
          </div>
        </div>

        <div className="admin-card p-6">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Media Assets</span>
            <Image className="w-5 h-5 text-indigo-600 dark:text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
            {stats.mediaCount}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            <span>High-res photographs</span>
          </div>
        </div>
      </div>
      )}

      {/* Main Grid: Quick Shortcuts & Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Shortcuts */}
        <div className="lg:col-span-1 space-y-6">
          <div className="admin-card p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Quick Management Tasks
            </h3>
            <div className="space-y-3">
              <Link
                to="/pages"
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-slate-200 dark:border-slate-700/60 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-amber-400 flex items-center justify-center font-bold">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-amber-400">
                      Manage Pages
                    </span>
                    <span className="block text-xs text-slate-500">Add, edit, reorder, or publish</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/navigation"
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-slate-200 dark:border-slate-700/60 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-amber-400 flex items-center justify-center font-bold">
                    <Inbox className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-amber-400">
                      Navigation Menus
                    </span>
                    <span className="block text-xs text-slate-500">Edit header and footer menus</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/projects"
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-slate-200 dark:border-slate-700/60 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-amber-400 flex items-center justify-center font-bold">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-amber-400">
                      Projects Portfolio
                    </span>
                    <span className="block text-xs text-slate-500">Add or update real estate projects</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Activity Stream */}
        <div className="lg:col-span-2">
          <div className="admin-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Audit Activity Stream
                </h3>
                <p className="text-xs text-slate-500">Recent administrative operations and status changes</p>
              </div>
              <Link to="/logs" className="text-xs font-semibold text-indigo-600 dark:text-amber-400 hover:underline">
                View All &rarr;
              </Link>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentLogs.length > 0 ? (
                recentLogs.map((log) => (
                  <div key={log.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          log.action === 'created' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                          log.action === 'published' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-amber-300' :
                          log.action === 'deleted' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' :
                          'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                        }`}>
                          {log.action}
                        </span>
                        <span className="text-xs font-semibold text-slate-900 dark:text-white">
                          {log.entity_type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {log.description}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-slate-400">
                  No recent audit logs available.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
