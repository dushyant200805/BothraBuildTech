import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  Menu,
  Building2,
  Briefcase,
  Users,
  Layers,
  MessageSquareQuote,
  HelpCircle,
  Inbox,
  Image,
  Sliders,
  Search,
  ShieldCheck,
  History,
  Settings,
  ExternalLink,
} from 'lucide-react';
import authService from '../../services/authService';
import { getPublicWebsiteUrl } from '../../utils/url';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, permission: null },
  { label: 'Pages', path: '/pages', icon: FileText, permission: 'pages.view' },
  { label: 'Navigation Menus', path: '/navigation', icon: Menu, permission: 'navigation.manage' },
  { label: 'Projects', path: '/projects', icon: Building2, permission: 'projects.manage' },
  { label: 'Blogs & Articles', path: '/blogs', icon: BookOpen, permission: null },
  { label: 'Group Companies', path: '/companies', icon: Briefcase, permission: 'companies.manage' },
  { label: 'Founders', path: '/founders', icon: Users, permission: 'founders.manage' },
  { label: 'Other Businesses', path: '/businesses', icon: Layers, permission: 'businesses.manage' },
  { label: 'Testimonials', path: '/testimonials', icon: MessageSquareQuote, permission: 'testimonials.manage' },
  { label: 'FAQs', path: '/faqs', icon: HelpCircle, permission: 'faqs.manage' },
  { label: 'Contact Inquiries', path: '/inquiries', icon: Inbox, permission: 'inquiries.manage' },
  { label: 'Media Library', path: '/media', icon: Image, permission: 'media.manage' },
  { label: 'Website Content', path: '/content', icon: Sliders, permission: 'content.manage' },
  { label: 'SEO Settings', path: '/seo', icon: Search, permission: 'settings.manage' },
  { label: 'Users & Roles', path: '/users', icon: ShieldCheck, permission: 'users.manage' },
  { label: 'Activity Logs', path: '/logs', icon: History, permission: 'logs.view' },
  { label: 'System Settings', path: '/settings', icon: Settings, permission: 'settings.manage' },
];

export default function Sidebar({ isOpen, onClose }) {
  const allowedItems = NAV_ITEMS.filter((item) => {
    if (!item.permission) return true;
    return authService.hasPermission(item.permission);
  });

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-extrabold text-base tracking-wider shadow-md shadow-indigo-600/30">
              B
            </span>
            <div>
              <span className="block text-sm font-bold tracking-tight text-white leading-none">
                BOTHRA
              </span>
              <span className="block text-[10px] font-semibold tracking-widest text-amber-400 uppercase mt-0.5">
                BUILDTECH CMS
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Navigation List */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {allowedItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => onClose && onClose()}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* View Public Website & Role Card */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40">
          <a
            href={getPublicWebsiteUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Website</span>
            </span>
            <span className="text-[10px] bg-indigo-950/80 text-indigo-300 border border-indigo-800/60 px-1.5 py-0.5 rounded font-mono">
              Live
            </span>
          </a>
        </div>
      </aside>
    </>
  );
}
