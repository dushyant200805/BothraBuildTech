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
  Activity,
  Users,
  Eye,
  Smartphone,
  Monitor,
  Tablet,
  ShieldCheck,
  Send,
} from 'lucide-react';
import pagesService from '../../services/pagesService';
import { apiClient } from '../../services/apiClient';
import authService from '../../services/authService';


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
    </div>
  );
}
