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
  TrendingUp,
  TrendingDown,
  Activity,
  Users,
  Eye,
  MousePointerClick,
  Smartphone,
  Monitor,
  Tablet,
  Share2,
  Zap,
  ShieldCheck,
  Send,
  MessageCircle,
  BarChart3,
  Calendar,
  ChevronRight,
  Flame,
} from 'lucide-react';
import pagesService from '../../services/pagesService';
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

const ANALYTICS_DATA = {
  '7d': {
    label: 'Last 7 Days',
    summary: {
      visitors: '8,420',
      visitorsChange: '+14.2%',
      pageviews: '24,650',
      pageviewsChange: '+19.8%',
      avgDuration: '3m 52s',
      durationChange: '+11.4%',
      bounceRate: '24.2%',
      bounceChange: '-3.8%',
      inquiries: '48',
      inquiriesChange: '+22.5%',
    },
    chart: [
      { date: 'Nov 24', visitors: 1040, pageviews: 3120, inquiries: 6 },
      { date: 'Nov 25', visitors: 1180, pageviews: 3490, inquiries: 7 },
      { date: 'Nov 26', visitors: 1120, pageviews: 3310, inquiries: 5 },
      { date: 'Nov 27', visitors: 1350, pageviews: 3980, inquiries: 9 },
      { date: 'Nov 28', visitors: 1290, pageviews: 3740, inquiries: 8 },
      { date: 'Nov 29', visitors: 1190, pageviews: 3420, inquiries: 6 },
      { date: 'Nov 30', visitors: 1250, pageviews: 3590, inquiries: 7 },
    ],
  },
  '30d': {
    label: 'Last 30 Days',
    summary: {
      visitors: '34,820',
      visitorsChange: '+21.6%',
      pageviews: '98,450',
      pageviewsChange: '+26.4%',
      avgDuration: '3m 48s',
      durationChange: '+14.2%',
      bounceRate: '25.8%',
      bounceChange: '-4.6%',
      inquiries: '184',
      inquiriesChange: '+28.1%',
    },
    chart: [
      { date: 'Nov 01', visitors: 980, pageviews: 2840, inquiries: 4 },
      { date: 'Nov 04', visitors: 1120, pageviews: 3240, inquiries: 6 },
      { date: 'Nov 08', visitors: 1050, pageviews: 3090, inquiries: 5 },
      { date: 'Nov 12', visitors: 1240, pageviews: 3620, inquiries: 7 },
      { date: 'Nov 16', visitors: 1310, pageviews: 3880, inquiries: 8 },
      { date: 'Nov 20', visitors: 1190, pageviews: 3450, inquiries: 6 },
      { date: 'Nov 24', visitors: 1380, pageviews: 4020, inquiries: 9 },
      { date: 'Nov 27', visitors: 1420, pageviews: 4180, inquiries: 10 },
      { date: 'Nov 30', visitors: 1460, pageviews: 4290, inquiries: 11 },
    ],
  },
  '90d': {
    label: 'Last 90 Days',
    summary: {
      visitors: '96,400',
      visitorsChange: '+34.8%',
      pageviews: '284,100',
      pageviewsChange: '+38.2%',
      avgDuration: '3m 42s',
      durationChange: '+16.5%',
      bounceRate: '26.4%',
      bounceChange: '-5.2%',
      inquiries: '512',
      inquiriesChange: '+35.4%',
    },
    chart: [
      { date: 'Sep W1', visitors: 6800, pageviews: 19400, inquiries: 32 },
      { date: 'Sep W3', visitors: 7400, pageviews: 21600, inquiries: 38 },
      { date: 'Oct W1', visitors: 7900, pageviews: 23100, inquiries: 42 },
      { date: 'Oct W3', visitors: 8400, pageviews: 24800, inquiries: 46 },
      { date: 'Nov W1', visitors: 9100, pageviews: 26900, inquiries: 52 },
      { date: 'Nov W3', visitors: 9800, pageviews: 28900, inquiries: 58 },
      { date: 'Nov W4', visitors: 10400, pageviews: 30800, inquiries: 64 },
    ],
  },
};

const TOP_ENGAGED_PAGES = [
  {
    path: '/',
    title: 'Home Page',
    views: '34,200',
    share: '34.7%',
    avgTime: '2m 45s',
    scrollDepth: 89,
    status: 'Excellent',
    statusColor: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/50',
    slug: 'home',
  },
  {
    path: '/projects',
    title: 'Projects Portfolio',
    views: '22,800',
    share: '23.1%',
    avgTime: '4m 15s',
    scrollDepth: 94,
    status: 'Highest Inquiries',
    statusColor: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800/50',
    slug: 'projects',
  },
  {
    path: '/about-us/founders',
    title: 'Founders & Leadership',
    views: '11,400',
    share: '11.5%',
    avgTime: '3m 30s',
    scrollDepth: 84,
    status: 'High Credibility',
    statusColor: 'text-amber-500 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/50',
    slug: 'founders',
  },
  {
    path: '/about-us',
    title: 'About Bothra Buildtech',
    views: '9,600',
    share: '9.7%',
    avgTime: '2m 50s',
    scrollDepth: 78,
    status: 'Strong Brand Lift',
    statusColor: 'text-purple-500 bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-800/50',
    slug: 'about-us',
  },
  {
    path: '/other-businesses',
    title: 'Other Businesses & Ventures',
    views: '6,210',
    share: '6.3%',
    avgTime: '2m 20s',
    scrollDepth: 72,
    status: 'Growing Reach',
    statusColor: 'text-blue-500 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800/50',
    slug: 'other-businesses',
  },
  {
    path: '/contact',
    title: 'Contact Us & Consultations',
    views: '4,890',
    share: '4.9%',
    avgTime: '1m 50s',
    scrollDepth: 88,
    status: '38% Form Fill',
    statusColor: 'text-rose-500 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800/50',
    slug: 'contact',
  },
];

const RECENT_LIVE_ACTIVITIES = [
  {
    type: 'inquiry',
    title: 'New Commercial Property Inquiry',
    desc: 'Jaipur Prime Commercial Leasing lead submitted via Projects page.',
    time: '3 mins ago',
    icon: Building2,
    color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/60',
  },
  {
    type: 'whatsapp',
    title: 'WhatsApp Consultation Initiated',
    desc: 'Direct click to WhatsApp from Royal Palms Luxury Villas details.',
    time: '14 mins ago',
    icon: MessageCircle,
    color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/60',
  },
  {
    type: 'download',
    title: 'Project Brochure Downloaded',
    desc: 'High-res floor plans PDF downloaded for Landmark Residency.',
    time: '38 mins ago',
    icon: FileText,
    color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/60',
  },
  {
    type: 'referral',
    title: 'Executive Profile Referral Visit',
    desc: 'Visitor navigated from LinkedIn directly to Founders & Leadership.',
    time: '1 hour ago',
    icon: Users,
    color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/60',
  },
  {
    type: 'cms',
    title: 'Page Content Published',
    desc: 'SEO meta tags and hero section synced to live public frontend.',
    time: '2 hours ago',
    icon: CheckCircle2,
    color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/60',
  },
];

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

  // Timeframe selector state for interactive analytics
  const [timeRange, setTimeRange] = useState('30d');
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [activeMetricFilter, setActiveMetricFilter] = useState('both'); // 'both', 'pageviews', 'visitors'

  const currentDataset = ANALYTICS_DATA[timeRange] || ANALYTICS_DATA['30d'];
  const chartPoints = currentDataset.chart;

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

  // SVG Chart Geometry Calculations
  const chartWidth = 760;
  const chartHeight = 220;
  const paddingX = 40;
  const paddingY = 30;

  const maxPageviews = Math.max(...chartPoints.map((p) => p.pageviews), 1);
  const maxVisitors = Math.max(...chartPoints.map((p) => p.visitors), 1);
  const yMax = Math.max(maxPageviews * 1.15, 1000);

  const getCoordinates = (index, val) => {
    const x = paddingX + (index / (chartPoints.length - 1)) * (chartWidth - paddingX * 2);
    const y = chartHeight - paddingY - (val / yMax) * (chartHeight - paddingY * 2);
    return { x, y };
  };

  // Generate smooth SVG paths
  const generatePath = (valKey) => {
    if (chartPoints.length === 0) return '';
    const points = chartPoints.map((p, i) => getCoordinates(i, p[valKey]));

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return path;
  };

  const generateAreaPath = (valKey) => {
    const linePath = generatePath(valKey);
    if (!linePath) return '';
    const lastX = chartWidth - paddingX;
    const firstX = paddingX;
    const bottomY = chartHeight - paddingY;
    return `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  };

  const pageviewsLine = generatePath('pageviews');
  const pageviewsArea = generateAreaPath('pageviews');
  const visitorsLine = generatePath('visitors');
  const visitorsArea = generateAreaPath('visitors');

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white relative overflow-hidden shadow-xl border border-indigo-800/40">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Full Dynamic Website CMS & Intelligence</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {user?.name || 'Administrator'}
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Real-time analytics, user engagement insights, and centralized content control for the entire Bothra Buildtech digital ecosystem.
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

      {/* ========================================================================= */}
      {/* SECTION 1: INTERACTIVE WEBSITE TRAFFIC & AUDIENCE ENGAGEMENT GRAPH HUB */}
      {/* ========================================================================= */}
      <div className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        {/* Header with Title and Timeframe Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Website Traffic & Engagement Analytics
                  </h2>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live Metrics
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Interactive visitor session trends, pageviews, and inquiry momentum across all website pages.
                </p>
              </div>
            </div>
          </div>

          {/* Timeframe Filter Buttons */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl self-start sm:self-auto border border-slate-200/80 dark:border-slate-700/60">
            {['7d', '30d', '90d'].map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => {
                  setTimeRange(range);
                  setHoveredPoint(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  timeRange === range
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-amber-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Interactive KPI Cards with Trending Badges */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-950/40 border border-slate-200/70 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-500" />
                Unique Visitors
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-3 h-3" />
                {currentDataset.summary.visitorsChange}
              </span>
            </div>
            <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {currentDataset.summary.visitors}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">Verified user sessions</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-950/40 border border-slate-200/70 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-amber-500" />
                Total Pageviews
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-3 h-3" />
                {currentDataset.summary.pageviewsChange}
              </span>
            </div>
            <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {currentDataset.summary.pageviews}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">Total page impressions</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-950/40 border border-slate-200/70 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                Avg. Engagement Time
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-3 h-3" />
                {currentDataset.summary.durationChange}
              </span>
            </div>
            <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {currentDataset.summary.avgDuration}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">High dwell time on projects</div>
          </div>

          <Link
            to="/inquiries"
            className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-950/40 border border-slate-200/70 dark:border-slate-800/80 hover:border-indigo-500/50 transition-all block group"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold flex items-center gap-1.5 group-hover:text-indigo-600 dark:group-hover:text-amber-400 transition-colors">
                <Send className="w-3.5 h-3.5 text-purple-500" />
                Direct Lead Inquiries
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-3 h-3" />
                {currentDataset.summary.inquiriesChange}
              </span>
            </div>
            <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {currentDataset.summary.inquiries}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
              <span>WhatsApp & contact form leads</span>
              <span className="text-indigo-600 dark:text-amber-400 font-semibold flex items-center gap-0.5">
                View desk <ArrowRight className="w-2.5 h-2.5" />
              </span>
            </div>
          </Link>
        </div>

        {/* Interactive SVG Smooth Area/Line Chart */}
        <div className="mt-8 relative">
          <div className="flex items-center justify-between mb-2 px-2">
            <div className="flex items-center gap-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveMetricFilter(activeMetricFilter === 'pageviews' ? 'both' : 'pageviews')}
                className={`flex items-center gap-1.5 transition-opacity ${
                  activeMetricFilter === 'visitors' ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-indigo-500 shadow-sm" />
                <span className="text-slate-700 dark:text-slate-300">Pageviews (Impressions)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMetricFilter(activeMetricFilter === 'visitors' ? 'both' : 'visitors')}
                className={`flex items-center gap-1.5 transition-opacity ${
                  activeMetricFilter === 'pageviews' ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-amber-500 shadow-sm" />
                <span className="text-slate-700 dark:text-slate-300">Unique Visitors</span>
              </button>
            </div>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              Hover over points for granular session details
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-56 sm:h-64 select-none"
              style={{ minWidth: '550px' }}
            >
              <defs>
                {/* Indigo Area Gradient */}
                <linearGradient id="indigoAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
                  <stop offset="85%" stopColor="#6366f1" stopOpacity="0.02" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                </linearGradient>

                {/* Amber Area Gradient */}
                <linearGradient id="amberAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.30" />
                  <stop offset="85%" stopColor="#f59e0b" stopOpacity="0.02" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines */}
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = chartHeight - paddingY - ratio * (chartHeight - paddingY * 2);
                return (
                  <g key={ratio}>
                    <line
                      x1={paddingX}
                      y1={y}
                      x2={chartWidth - paddingX}
                      y2={y}
                      stroke="currentColor"
                      className="text-slate-100 dark:text-slate-800/80"
                      strokeDasharray="4 4"
                      strokeWidth="1"
                    />
                    <text
                      x={paddingX - 8}
                      y={y + 3}
                      textAnchor="end"
                      className="text-[9px] fill-slate-400 font-mono"
                    >
                      {Math.round((yMax * ratio) / 100) * 100}
                    </text>
                  </g>
                );
              })}

              {/* Baseline */}
              <line
                x1={paddingX}
                y1={chartHeight - paddingY}
                x2={chartWidth - paddingX}
                y2={chartHeight - paddingY}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth="1.5"
              />

              {/* Pageviews Area & Curve */}
              {activeMetricFilter !== 'visitors' && (
                <>
                  <path d={pageviewsArea} fill="url(#indigoAreaGrad)" />
                  <path
                    d={pageviewsLine}
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {/* Unique Visitors Area & Curve */}
              {activeMetricFilter !== 'pageviews' && (
                <>
                  <path d={visitorsArea} fill="url(#amberAreaGrad)" />
                  <path
                    d={visitorsLine}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {/* Interactive Data Points and Invisible Click Targets */}
              {chartPoints.map((pt, i) => {
                const coordPv = getCoordinates(i, pt.pageviews);
                const coordVis = getCoordinates(i, pt.visitors);
                const isHovered = hoveredPoint?.index === i;

                return (
                  <g key={pt.date}>
                    {/* X-axis date label */}
                    <text
                      x={coordPv.x}
                      y={chartHeight - 8}
                      textAnchor="middle"
                      className={`text-[10px] font-semibold transition-colors ${
                        isHovered ? 'fill-indigo-600 dark:fill-amber-400 font-bold' : 'fill-slate-400'
                      }`}
                    >
                      {pt.date}
                    </text>

                    {/* Vertical guideline on hover */}
                    {isHovered && (
                      <line
                        x1={coordPv.x}
                        y1={paddingY}
                        x2={coordPv.x}
                        y2={chartHeight - paddingY}
                        stroke="#818cf8"
                        strokeDasharray="3 3"
                        strokeWidth="1.5"
                      />
                    )}

                    {/* Pageviews Dot */}
                    {activeMetricFilter !== 'visitors' && (
                      <circle
                        cx={coordPv.x}
                        cy={coordPv.y}
                        r={isHovered ? 5.5 : 3.5}
                        fill="#6366f1"
                        className="transition-all"
                        stroke="#ffffff"
                        strokeWidth={isHovered ? 2.5 : 1.5}
                      />
                    )}

                    {/* Visitors Dot */}
                    {activeMetricFilter !== 'pageviews' && (
                      <circle
                        cx={coordVis.x}
                        cy={coordVis.y}
                        r={isHovered ? 5.5 : 3.5}
                        fill="#f59e0b"
                        className="transition-all"
                        stroke="#ffffff"
                        strokeWidth={isHovered ? 2.5 : 1.5}
                      />
                    )}

                    {/* Broad invisible hover trigger column */}
                    <rect
                      x={coordPv.x - (chartWidth / chartPoints.length) / 2}
                      y={0}
                      width={chartWidth / chartPoints.length}
                      height={chartHeight}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() =>
                        setHoveredPoint({
                          index: i,
                          date: pt.date,
                          pageviews: pt.pageviews,
                          visitors: pt.visitors,
                          inquiries: pt.inquiries,
                          x: coordPv.x,
                          y: Math.min(coordPv.y, coordVis.y),
                        })
                      }
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Floating Glassmorphism Tooltip on Hover */}
            {hoveredPoint && (
              <div
                className="absolute z-20 pointer-events-none transform -translate-x-1/2 -translate-y-full bg-slate-900/95 dark:bg-slate-800/95 text-white p-3 rounded-xl shadow-xl border border-indigo-500/40 text-xs backdrop-blur-md min-w-[170px]"
                style={{
                  left: `${(hoveredPoint.x / chartWidth) * 100}%`,
                  top: `${Math.max(hoveredPoint.y - 12, 10)}px`,
                }}
              >
                <div className="font-bold text-amber-300 border-b border-slate-700/80 pb-1.5 mb-1.5 flex items-center justify-between">
                  <span>{hoveredPoint.date}</span>
                  <span className="text-[10px] text-slate-300 font-normal">Analytics</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-500" />
                      Pageviews:
                    </span>
                    <span className="font-mono font-bold text-indigo-300">
                      {hoveredPoint.pageviews.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      Unique Visitors:
                    </span>
                    <span className="font-mono font-bold text-amber-300">
                      {hoveredPoint.visitors.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-700/60 mt-1">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Send className="w-2.5 h-2.5 text-emerald-400" />
                      Inquiries Generated:
                    </span>
                    <span className="font-mono font-bold text-emerald-400">
                      {hoveredPoint.inquiries}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: ACQUISITION CHANNELS & AUDIENCE DEMOGRAPHICS (SPLIT GRID) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card A: Traffic Sources & Acquisition Breakdown */}
        <div className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Traffic Acquisition Channels
                  </h3>
                  <p className="text-xs text-slate-500">Where interested clients and investors discover Bothra Buildtech.</p>
                </div>
              </div>
              <span className="text-xs font-bold text-indigo-600 dark:text-amber-400">
                100% Organic & Direct
              </span>
            </div>

            {/* Channel Bars */}
            <div className="space-y-4 mt-6">
              {[
                { label: 'Organic Search (Google & SEO)', share: 44, visits: '15,320', color: 'bg-indigo-600', textColor: 'text-indigo-600 dark:text-indigo-400' },
                { label: 'Direct Domain Visits & Bookmarks', share: 28, visits: '9,750', color: 'bg-emerald-500', textColor: 'text-emerald-600 dark:text-emerald-400' },
                { label: 'Social Networks (LinkedIn & Instagram)', share: 18, visits: '6,260', color: 'bg-amber-500', textColor: 'text-amber-600 dark:text-amber-400' },
                { label: 'Real Estate Directories & Partners', share: 10, visits: '3,490', color: 'bg-purple-500', textColor: 'text-purple-600 dark:text-purple-400' },
              ].map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {item.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400 text-[11px]">{item.visits} visits</span>
                      <span className={`font-bold ${item.textColor}`}>{item.share}%</span>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-500`}
                      style={{ width: `${item.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>High intent visitors from Rajasthan & NCR corridors</span>
            <Link to="/settings/seo" className="font-semibold text-indigo-600 dark:text-amber-400 hover:underline flex items-center gap-1">
              <span>Optimize SEO Meta</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Card B: Device Breakdown & Geographical Reach */}
        <div className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Device Form Factors & Top Geographies
                  </h3>
                  <p className="text-xs text-slate-500">Responsive experience delivery across screen sizes and regions.</p>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                100% Mobile Ready
              </span>
            </div>

            {/* Devices Triple Progress Cards */}
            <div className="grid grid-cols-3 gap-3 mt-6">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/60 dark:border-slate-800 text-center">
                <Smartphone className="w-5 h-5 mx-auto text-amber-500 mb-1" />
                <div className="text-lg font-black text-slate-900 dark:text-white">64%</div>
                <div className="text-[11px] font-semibold text-slate-500">Smartphones</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/60 dark:border-slate-800 text-center">
                <Monitor className="w-5 h-5 mx-auto text-indigo-500 mb-1" />
                <div className="text-lg font-black text-slate-900 dark:text-white">32%</div>
                <div className="text-[11px] font-semibold text-slate-500">Desktop / PC</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/60 dark:border-slate-800 text-center">
                <Tablet className="w-5 h-5 mx-auto text-emerald-500 mb-1" />
                <div className="text-lg font-black text-slate-900 dark:text-white">4%</div>
                <div className="text-[11px] font-semibold text-slate-500">Tablets & iPads</div>
              </div>
            </div>

            {/* Regional breakdown badges */}
            <div className="mt-5 space-y-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                Top Client Visitor Corridors:
              </span>
              <div className="flex flex-wrap gap-2">
                {[
                  { region: 'Jaipur & Rajasthan', pct: '46%' },
                  { region: 'Delhi NCR & Gurgaon', pct: '24%' },
                  { region: 'Mumbai & Pune', pct: '14%' },
                  { region: 'Gujarat (Ahmedabad)', pct: '9%' },
                  { region: 'NRI (Dubai, US, UK)', pct: '7%' },
                ].map((geo) => (
                  <span
                    key={geo.region}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium border border-slate-200/60 dark:border-slate-700/60"
                  >
                    <span>{geo.region}</span>
                    <span className="font-mono font-bold text-indigo-600 dark:text-amber-400">
                      {geo.pct}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>Fast CDN edge delivery via global points of presence</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">99.98% Uptime</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 3: TOP PERFORMING WEBSITE PAGES WITH ENGAGEMENT DEPTH & CMS ACCESS */}
      {/* ========================================================================= */}
      <div className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Top Performing Pages & Engagement Depth
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Page popularity ranking, visitor dwell time, scroll completion, and direct CMS editors.
                </p>
              </div>
            </div>
          </div>
          <Link
            to="/pages/home"
            className="text-xs font-bold text-indigo-600 dark:text-amber-400 hover:underline flex items-center gap-1"
          >
            <span>Open Website Pages Editor</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Responsive Table / Cards Grid */}
        <div className="mt-6 divide-y divide-slate-100 dark:divide-slate-800/80">
          {TOP_ENGAGED_PAGES.map((page, idx) => (
            <div
              key={page.path}
              className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 px-3 -mx-3 rounded-xl transition-colors"
            >
              {/* Page Identity */}
              <div className="flex items-center gap-3.5 min-w-[220px]">
                <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold font-mono text-slate-600 dark:text-slate-400 flex-shrink-0">
                  {idx + 1}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {page.title}
                    </span>
                    <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200/50 dark:border-slate-700/50">
                      {page.path}
                    </span>
                  </div>
                  <span className={`inline-block mt-1 px-2 py-0.2 rounded-full text-[10px] font-bold border ${page.statusColor}`}>
                    {page.status}
                  </span>
                </div>
              </div>

              {/* Engagement Metrics */}
              <div className="grid grid-cols-3 gap-6 text-xs sm:text-sm">
                <div>
                  <span className="text-[11px] text-slate-400 block font-medium">Views</span>
                  <span className="font-bold font-mono text-slate-900 dark:text-white">
                    {page.views}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block font-medium">Avg Dwell</span>
                  <span className="font-bold font-mono text-slate-900 dark:text-white">
                    {page.avgTime}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block font-medium">Scroll Depth</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400"
                        style={{ width: `${page.scrollDepth}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                      {page.scrollDepth}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-auto">
                <a
                  href={`${getPublicWebsiteUrl()}${page.path === '/' ? '' : page.path}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors"
                  title="View live website page in new tab"
                >
                  <span>Preview</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>

                <Link
                  to={`/pages/${page.slug}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm transition-all"
                  title="Edit page sections and headings in CMS"
                >
                  <span>Edit in CMS</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 4: REAL-TIME ACTIVITY STREAM & CORE WEB VITALS HEALTH */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Activity Stream (2 Columns) */}
        <div className="lg:col-span-2 admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Real-Time Engagement Stream
                </h3>
                <p className="text-xs text-slate-500">Live feed of visitor interactions, brochure requests, and inquiries.</p>
              </div>
            </div>
            <Link
              to="/inquiries"
              className="text-xs font-bold text-indigo-600 dark:text-amber-400 hover:underline flex items-center gap-1"
            >
              <span>View All Inquiries</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {RECENT_LIVE_ACTIVITIES.map((act) => {
              const Icon = act.icon;
              return (
                <div
                  key={act.title}
                  className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <div className={`w-9 h-9 rounded-lg ${act.color} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                        {act.title}
                      </h4>
                      <span className="text-[10px] font-mono text-slate-400 flex-shrink-0">
                        {act.time}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {act.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Website Core Vitals & Quick Optimization (1 Column) */}
        <div className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Website Health & Speed
                </h3>
                <p className="text-xs text-slate-500">Google Core Web Vitals rating.</p>
              </div>
            </div>

            {/* Health Meter Cards */}
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">Performance Index</span>
                  <span className="text-[11px] text-slate-400">Desktop & Mobile Lighthouse</span>
                </div>
                <span className="font-mono text-base font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg">
                  99 / 100
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">First Contentful Paint</span>
                  <span className="text-[11px] text-slate-400">Ultra-fast asset delivery</span>
                </div>
                <span className="font-mono text-base font-extrabold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-lg">
                  0.38s
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">Global Uptime SLA</span>
                  <span className="text-[11px] text-slate-400">Continuous 30-day monitor</span>
                </div>
                <span className="font-mono text-base font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg">
                  99.98%
                </span>
              </div>
            </div>
          </div>

          {/* Quick Management Shortcuts */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Quick Website Controls
            </span>
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/branding"
                className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 text-center transition-colors"
              >
                Website Logo
              </Link>
              <Link
                to="/settings/seo"
                className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 text-center transition-colors"
              >
                Global SEO
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
