import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Home,
  Building,
  BookOpen,
  Users,
  Layers,
  Building2,
  Newspaper,
  Briefcase,
  Mail,
  Image,
  Search,
  Boxes,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import authService from '../../services/authService';
import { getPublicWebsiteUrl } from '../../utils/url';

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const currentPath = location.pathname;

  // Expandable sub-menu states
  const [aboutUsExpanded, setAboutUsExpanded] = useState(() => {
    return currentPath.includes('about-us') || currentPath.includes('founders');
  });

  // Desktop sidebar collapsed state
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Check if a path is currently active
  const isPageActive = (path) => {
    if (path === '/dashboard') return currentPath === '/dashboard' || currentPath === '/';
    if (path === '/pages/home') return currentPath === '/pages/home' || currentPath === '/pages';
    if (path === '/pages/about-us') return currentPath === '/pages/about-us' || currentPath.includes('selected=pg_about');
    if (path === '/pages/founders') return currentPath === '/pages/founders' || currentPath.includes('selected=pg_founders');
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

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
        className={`fixed top-0 bottom-0 left-0 z-40 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col transition-all duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-64'} w-64`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-extrabold text-base tracking-wider shadow-md shadow-indigo-600/30 flex-shrink-0">
              B
            </span>
            {!isCollapsed && (
              <div className="truncate">
                <span className="block text-sm font-bold tracking-tight text-white leading-none">
                  BOTHRA
                </span>
                <span className="block text-[10px] font-semibold tracking-widest text-amber-400 uppercase mt-0.5">
                  BUILDTECH CMS
                </span>
              </div>
            )}
          </div>

          {/* Desktop Collapse / Expand Toggle */}
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Scrollable Navigation List */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {/* 1. Dashboard */}
          <NavLink
            to="/dashboard"
            onClick={() => onClose && onClose()}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
            title="Dashboard"
          >
            <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span className="truncate">Dashboard</span>}
          </NavLink>

          {/* Section Divider: Website Pages */}
          {!isCollapsed && (
            <div className="pt-3 pb-1 px-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Website Pages
              </span>
            </div>
          )}

          {/* 2. Home Page */}
          <NavLink
            to="/pages/home"
            onClick={() => onClose && onClose()}
            className={() =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isPageActive('/pages/home')
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
            title="Home Page"
          >
            <Home className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span className="truncate">Home</span>}
          </NavLink>

          {/* 3. About Us (Expandable Nested Navigation) */}
          <div>
            <div
              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isPageActive('/pages/about-us') || isPageActive('/pages/founders')
                  ? 'bg-slate-800/80 text-white font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <NavLink
                to="/pages/about-us"
                onClick={() => {
                  setAboutUsExpanded(true);
                  if (onClose) onClose();
                }}
                className="flex items-center gap-3 min-w-0 flex-1"
                title="About Us"
              >
                <Building className="w-4 h-4 flex-shrink-0 text-slate-400" />
                {!isCollapsed && <span className="truncate">About Us</span>}
              </NavLink>

              {!isCollapsed && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAboutUsExpanded(!aboutUsExpanded);
                  }}
                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700/60"
                  title={aboutUsExpanded ? 'Collapse Subpages' : 'Expand Subpages'}
                >
                  {aboutUsExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            {/* Nested Subpages: Our Story & Founders */}
            {(!isCollapsed && aboutUsExpanded) && (
              <div className="pl-7 pr-1 py-1 space-y-0.5 border-l-2 border-slate-800 ml-5 my-0.5">
                <NavLink
                  to="/pages/about-us"
                  onClick={() => onClose && onClose()}
                  className={() =>
                    `flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                      isPageActive('/pages/about-us')
                        ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`
                  }
                >
                  <BookOpen className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">Our Story</span>
                </NavLink>

                <NavLink
                  to="/pages/founders"
                  onClick={() => onClose && onClose()}
                  className={() =>
                    `flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                      isPageActive('/pages/founders')
                        ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`
                  }
                >
                  <Users className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">Founders</span>
                </NavLink>
              </div>
            )}
          </div>

          {/* 4. Services */}
          <NavLink
            to="/pages/services"
            onClick={() => onClose && onClose()}
            className={() =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isPageActive('/pages/services')
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
            title="Services"
          >
            <Layers className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span className="truncate">Services</span>}
          </NavLink>

          {/* 5. Projects */}
          <NavLink
            to="/pages/projects"
            onClick={() => onClose && onClose()}
            className={() =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isPageActive('/pages/projects')
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
            title="Projects"
          >
            <Building2 className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span className="truncate">Projects</span>}
          </NavLink>

          {/* 6. Insights */}
          <NavLink
            to="/pages/blogs"
            onClick={() => onClose && onClose()}
            className={() =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isPageActive('/pages/blogs')
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
            title="Insights"
          >
            <Newspaper className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span className="truncate">Insights</span>}
          </NavLink>

          {/* 7. Other Businesses */}
          <NavLink
            to="/pages/other-businesses"
            onClick={() => onClose && onClose()}
            className={() =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isPageActive('/pages/other-businesses')
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
            title="Other Businesses"
          >
            <Briefcase className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span className="truncate">Other Businesses</span>}
          </NavLink>

          {/* 8. Contact Us */}
          <NavLink
            to="/pages/contact"
            onClick={() => onClose && onClose()}
            className={() =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isPageActive('/pages/contact')
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
            title="Contact Us"
          >
            <Mail className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span className="truncate">Contact Us</span>}
          </NavLink>

          {/* Section Divider: Centralized Assets & Tools */}
          {!isCollapsed && (
            <div className="pt-3 pb-1 px-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Centralized CMS
              </span>
            </div>
          )}

          {/* 9. Centralized Assets */}
          <NavLink
            to="/assets"
            onClick={() => onClose && onClose()}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
            title="Assets"
          >
            <Boxes className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span className="truncate">Assets</span>}
          </NavLink>

          {/* 10. Media Library */}
          <NavLink
            to="/media"
            onClick={() => onClose && onClose()}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
            title="Media Library"
          >
            <Image className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span className="truncate">Media Library</span>}
          </NavLink>

          {/* 10. SEO Settings */}
          <NavLink
            to="/seo"
            onClick={() => onClose && onClose()}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
            title="SEO Settings"
          >
            <Search className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span className="truncate">SEO Settings</span>}
          </NavLink>
        </nav>

        {/* View Public Website Link Card */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40">
          <a
            href={getPublicWebsiteUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Open Live Website"
          >
            <span className="flex items-center gap-2 truncate">
              <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
              {!isCollapsed && <span>Public Website</span>}
            </span>
            {!isCollapsed && (
              <span className="text-[10px] bg-indigo-950/80 text-indigo-300 border border-indigo-800/60 px-1.5 py-0.5 rounded font-mono">
                Live
              </span>
            )}
          </a>
        </div>
      </aside>
    </>
  );
}
