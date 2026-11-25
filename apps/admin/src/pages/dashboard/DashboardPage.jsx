import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPublicWebsiteUrl } from '../../utils/url';
import {
  FileText,
  Building2,
  Image as ImageIcon,
  MessageSquareQuote,
  HelpCircle,
  Layers,
  ArrowRight,
  Clock,
  ExternalLink,
  CheckCircle2,
  Globe,
  Sparkles,
} from 'lucide-react';
import pagesService from '../../services/pagesService';
import { projectsService, mediaService } from '../../services/contentService';
import { apiClient } from '../../services/apiClient';
import authService from '../../services/authService';

function getPageEditorUrl(p) {
  if (!p) return '/pages/home';
  const id = (p.id || '').toLowerCase();
  const slug = (p.slug || '').toLowerCase();
  const path = (p.path || '').toLowerCase();

  if (id === 'pg_home' || slug === 'home' || path === '/') return '/pages/home';
  if (id === 'pg_founders' || slug === 'founders' || path.includes('founders')) return '/pages/founders';
  if (id === 'pg_about' || slug === 'about-us' || slug === 'about' || path.includes('about')) return '/pages/about-us';
  if (id === 'pg_projects' || slug === 'projects' || path.includes('projects')) return '/pages/projects';
  if (id === 'pg_blogs' || slug === 'blogs' || slug === 'insights' || path.includes('blogs')) return '/pages/blogs';
  if (id === 'pg_businesses' || slug === 'other-businesses' || slug === 'businesses' || path.includes('other-businesses')) return '/pages/other-businesses';
  if (id === 'pg_contact' || slug === 'contact' || path.includes('contact')) return '/pages/contact';
  if (id === 'pg_privacy' || slug === 'privacy-policy' || path.includes('privacy')) return '/pages/privacy-policy';
  if (id === 'pg_terms' || slug === 'terms-of-use' || path.includes('terms')) return '/pages/terms-of-use';

  return `/pages/${slug || id}`;
}

export default function DashboardPage() {
  const user = authService.getCurrentUser();
  const [stats, setStats] = useState({
    totalPages: 9,
    totalSections: 38,
    totalProjects: 3,
    totalTestimonials: 8,
    totalFaqs: 4,
    totalMedia: 23,
  });
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [dashRes, pagesRes] = await Promise.all([
          apiClient.get('/admin/dashboard'),
          pagesService.getPages({ per_page: 50 }),
        ]);

        if (pagesRes.success && pagesRes.data) {
          const loadedPages = pagesRes.data;
          setPages(loadedPages);
          const sectionsCount = loadedPages.reduce((acc, p) => acc + (p.sections ? p.sections.length : 0), 0);

          if (dashRes.success && dashRes.data) {
            setStats({
              totalPages: loadedPages.length || dashRes.data.total_pages || 9,
              totalSections: sectionsCount || dashRes.data.total_sections || 38,
              totalProjects: dashRes.data.total_projects || 3,
              totalTestimonials: dashRes.data.total_testimonials || 8,
              totalFaqs: dashRes.data.total_faqs || 4,
              totalMedia: dashRes.data.total_media || 23,
            });
          }
        }
      } catch (err) {
        console.error('Error loading dashboard:', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const statCards = [
    { label: 'Website Pages', value: stats.totalPages, icon: FileText, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-950/40', link: '/pages/home' },
    { label: 'Page Sections', value: stats.totalSections, icon: Layers, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40', link: '/pages/home' },
    { label: 'Project Cards', value: stats.totalProjects, icon: Building2, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/40', link: '/assets?tab=projects' },
    { label: 'Testimonials', value: stats.totalTestimonials, icon: MessageSquareQuote, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40', link: '/assets?tab=testimonials' },
    { label: 'FAQs Managed', value: stats.totalFaqs, icon: HelpCircle, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-950/40', link: '/assets?tab=faqs' },
    { label: 'Media Assets', value: stats.totalMedia, icon: ImageIcon, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-950/40', link: '/media' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white relative overflow-hidden shadow-xl border border-indigo-800/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Full Dynamic Website CMS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {user?.name || 'Administrator'}
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Complete control over the entire Bothra Buildtech frontend website. Manage pages, sections, headings, copy, image assets, project cards, and SEO without writing code.
            </p>
          </div>
          <div className="flex gap-3 flex-shrink-0">
            <Link
              to="/pages/home"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all transform hover:-translate-y-0.5"
            >
              <FileText className="w-4 h-4" />
              <span>Manage Website Pages</span>
            </Link>
            <a
              href={getPublicWebsiteUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all"
            >
              <span>View Public Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* 6 Key CMS Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.link}
              className="admin-card p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:shadow-md hover:border-indigo-400/50 transition-all group flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${card.color}`} />
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700 group-hover:text-indigo-500 transition-colors" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 dark:text-white block tracking-tight">
                  {card.value}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mt-0.5">
                  {card.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Direct Website Pages CMS Access Grid */}
      <div className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Website Pages & Content Structure</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Click any page below to inspect and edit its live sections, headings, images, and buttons.
            </p>
          </div>
          <Link
            to="/pages/home"
            className="text-xs font-bold text-indigo-600 dark:text-amber-400 hover:underline flex items-center gap-1"
          >
            <span>Open Pages Manager</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pages.map((p) => {
            const sectionsCount = p.sections ? p.sections.length : 0;
            return (
              <Link
                key={p.id}
                to={getPageEditorUrl(p)}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-400/60 bg-slate-50/50 dark:bg-slate-950/40 hover:bg-white dark:hover:bg-slate-900 transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/50">
                      {p.path || `/${p.slug}`}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {p.status || 'published'}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-amber-400 transition-colors">
                    {p.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-1 mt-1">
                    {p.seo?.description || p.seo_description || 'Structured page layout and content sections.'}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {sectionsCount} {sectionsCount === 1 ? 'Section' : 'Sections'}
                  </span>
                  <span className="font-semibold text-indigo-600 dark:text-amber-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    <span>Edit Sections</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
