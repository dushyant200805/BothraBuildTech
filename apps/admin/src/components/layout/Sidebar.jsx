import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Home,
  Building,
  BookOpen,
  Users,
  Building2,
  Newspaper,
  Briefcase,
  Mail,
  Image,
  Search,
  Sparkles,
  Boxes,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
} from 'lucide-react';
import authService from '../../services/authService';
import { getPublicWebsiteUrl } from '../../utils/url';

export default function Sidebar({
  isOpen,
  onClose,
  isCollapsed: propIsCollapsed,
  onToggleCollapse: propOnToggleCollapse,
}) {
  const location = useLocation();

  // Desktop sidebar collapsed state (supports controlled or uncontrolled)
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = propIsCollapsed !== undefined ? propIsCollapsed : internalCollapsed;
  const toggleCollapse = propOnToggleCollapse || (() => setInternalCollapsed(!internalCollapsed));

  // Extract current slug/id from pathname or query param
  const currentSlugOrId = React.useMemo(() => {
    const searchParams = new URLSearchParams(location.search);
    const selected = searchParams.get('selected')?.toLowerCase();
    if (selected) {
      if (selected === 'pg_home') return 'home';
      if (selected === 'pg_about') return 'about-us';
      if (selected === 'pg_founders') return 'founders';
      if (selected === 'pg_projects') return 'projects';
      if (selected === 'pg_blogs') return 'blogs';
      if (selected === 'pg_businesses') return 'other-businesses';
      if (selected === 'pg_contact') return 'contact';
      if (selected === 'pg_privacy') return 'privacy-policy';
      if (selected === 'pg_terms') return 'terms-of-use';
      return selected;
    }
    const path = location.pathname.toLowerCase();
    if (path.startsWith('/pages/')) {
      return path.replace('/pages/', '');
    }
    return '';
  }, [location.pathname, location.search]);

  // Expandable sub-menu states
  const [aboutUsExpanded, setAboutUsExpanded] = useState(() => {
    const curr = location.pathname.toLowerCase();
    const search = location.search.toLowerCase();
    return curr.includes('about') || curr.includes('founders') || search.includes('about') || search.includes('founders');
  });

  // Auto-expand About Us when navigated to About Us or Founders
  React.useEffect(() => {
    const curr = location.pathname.toLowerCase();
    const search = location.search.toLowerCase();
    if (
      curr.includes('about') ||
      curr.includes('founders') ||
      search.includes('about') ||
      search.includes('founders') ||
      currentSlugOrId === 'about-us' ||
      currentSlugOrId === 'founders'
    ) {
      setAboutUsExpanded(true);
    }
  }, [location.pathname, location.search, currentSlugOrId]);

  // Check if a path is currently active
  const isPageActive = (path) => {
    const p = path.toLowerCase();
    const curr = location.pathname.toLowerCase();

    // 1. Dashboard
    if (p === '/dashboard') {
      return curr === '/dashboard' || curr === '/' || curr === '/admin';
    }

    // Inquiries & Leads Desk
    if (p === '/inquiries' || p === '/leads') {
      return curr === '/inquiries' || curr.startsWith('/inquiries/') || curr === '/leads';
    }

    // 2. Centralized Assets
    if (p === '/assets') {
      return curr === '/assets' || curr.startsWith('/assets/');
    }

    // 3. Media Library
    if (p === '/media') {
      return curr === '/media' || curr.startsWith('/media/');
    }

    // 4. Website Brand Logo
    if (p === '/branding' || p === '/logo') {
      return curr === '/branding' || curr === '/logo';
    }

    // 5. SEO Settings
    if (p === '/seo' || p === '/settings/seo') {
      return curr === '/seo' || curr.startsWith('/seo') || curr === '/settings/seo';
    }

    // 5. Individual website pages
    if (p === '/pages/home') {
      return curr === '/pages/home' || (curr === '/pages' && (!currentSlugOrId || currentSlugOrId === 'home' || currentSlugOrId === 'pg_home'));
    }
    if (p === '/pages/about-us') {
      return curr === '/pages/about-us' || (curr === '/pages' && (currentSlugOrId === 'about-us' || currentSlugOrId === 'about' || currentSlugOrId === 'pg_about'));
    }
    if (p === '/pages/founders') {
      return curr === '/pages/founders' || (curr === '/pages' && (currentSlugOrId === 'founders' || currentSlugOrId === 'pg_founders'));
    }
    if (p === '/pages/projects') {
      return curr === '/pages/projects' || (curr === '/pages' && (currentSlugOrId === 'projects' || currentSlugOrId === 'pg_projects'));
    }
    if (p === '/pages/blogs') {
      return curr === '/pages/blogs' || curr === '/pages/insights' || (curr === '/pages' && (currentSlugOrId === 'blogs' || currentSlugOrId === 'insights' || currentSlugOrId === 'pg_blogs'));
    }
    if (p === '/pages/other-businesses') {
      return curr === '/pages/other-businesses' || curr === '/pages/businesses' || (curr === '/pages' && (currentSlugOrId === 'other-businesses' || currentSlugOrId === 'businesses' || currentSlugOrId === 'pg_businesses'));
    }
    if (p === '/pages/contact') {
      return curr === '/pages/contact' || (curr === '/pages' && (currentSlugOrId === 'contact' || currentSlugOrId === 'pg_contact'));
    }
    if (p === '/pages/privacy-policy') {
      return curr === '/pages/privacy-policy' || (curr === '/pages' && (currentSlugOrId === 'privacy-policy' || currentSlugOrId === 'pg_privacy'));
    }
    if (p === '/pages/terms-of-use') {
      return curr === '/pages/terms-of-use' || (curr === '/pages' && (currentSlugOrId === 'terms-of-use' || currentSlugOrId === 'pg_terms'));
    }

    return curr === p || curr.startsWith(`${p}/`);
  };

  const getNavItemClass = (isActive) =>
    `flex items-center rounded-lg text-xs sm:text-sm font-medium transition-all ${
      isCollapsed
        ? 'w-11 h-11 mx-auto justify-center my-0.5'
        : 'gap-3 px-3 py-2'
    } ${
      isActive
        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-semibold'
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
    }`;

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
        <div className={`h-16 flex items-center border-b border-slate-800 transition-all ${isCollapsed ? 'justify-center px-2' : 'justify-between px-4'}`}>
          {!isCollapsed ? (
            <>
              <div className="flex items-center gap-2.5 overflow-hidden">
                <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-extrabold text-base tracking-wider shadow-md shadow-indigo-600/30 shrink-0">
                  B
                </span>
                <div className="truncate">
                  <span className="block text-sm font-bold tracking-tight text-white leading-none">
                    BOTHRA
                  </span>
                  <span className="block text-[10px] font-semibold tracking-widest text-amber-400 uppercase mt-0.5">
                    BUILDTECH CMS
                  </span>
                </div>
              </div>

              {/* Desktop Collapse / Expand Toggle */}
              <button
                type="button"
                onClick={toggleCollapse}
                className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Collapse Sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </>
          ) : (
            /* Sleek Collapsed Brand & Expand Toggle */
            <button
              type="button"
              onClick={toggleCollapse}
              className="group relative w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 flex items-center justify-center text-white font-extrabold text-base tracking-wider transition-all shadow-md shadow-indigo-600/30"
              title="Expand Sidebar (Click to expand)"
            >
              <span className="font-extrabold">B</span>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-indigo-400 group-hover:text-white group-hover:bg-indigo-500 transition-colors shadow-sm">
                <PanelLeftOpen className="w-2.5 h-2.5" />
              </span>
            </button>
          )}
        </div>

        {/* Scrollable Navigation List */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {/* 1. Dashboard */}
          <NavLink
            to="/dashboard"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/dashboard'))}
            title="Dashboard"
          >
            <LayoutDashboard className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
            {!isCollapsed && <span className="truncate">Dashboard</span>}
          </NavLink>

          {/* 1.5 Client Inquiries & Reach Out Desk */}
          <NavLink
            to="/inquiries"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/inquiries'))}
            title="Client Inquiries & Reach Out Desk"
          >
            <Users className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0 text-amber-400`} />
            {!isCollapsed && (
              <span className="flex-1 flex items-center justify-between truncate">
                <span>Client Inquiries</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Leads
                </span>
              </span>
            )}
          </NavLink>

          {/* Section Divider: Website Pages */}
          {!isCollapsed ? (
            <div className="pt-3 pb-1 px-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Website Pages
              </span>
            </div>
          ) : (
            <div className="py-2 flex justify-center">
              <div className="w-8 border-t border-slate-800/80" />
            </div>
          )}

          {/* 2. Home Page */}
          <NavLink
            to="/pages/home"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/pages/home'))}
            title="Home Page"
          >
            <Home className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
            {!isCollapsed && <span className="truncate">Home</span>}
          </NavLink>

          {/* 3. About Us (Expandable Nested Navigation) */}
          {!isCollapsed ? (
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
                  <span className="truncate">About Us</span>
                </NavLink>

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
              </div>

              {/* Nested Subpages: Our Story & Founders */}
              {aboutUsExpanded && (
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
          ) : (
            <NavLink
              to="/pages/about-us"
              onClick={() => onClose && onClose()}
              className={() =>
                getNavItemClass(
                  isPageActive('/pages/about-us') || isPageActive('/pages/founders')
                )
              }
              title="About Us & Founders"
            >
              <Building className="w-5 h-5 flex-shrink-0" />
            </NavLink>
          )}

          {/* 4. Projects */}
          <NavLink
            to="/pages/projects"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/pages/projects'))}
            title="Projects"
          >
            <Building2 className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
            {!isCollapsed && <span className="truncate">Projects</span>}
          </NavLink>

          {/* 4.1 Project Details Manager */}
          <NavLink
            to="/projects"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/projects'))}
            title="Project Details"
          >
            <Building className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0 text-indigo-400`} />
            {!isCollapsed && <span className="truncate">Project Details</span>}
          </NavLink>

          {/* 6. Other Businesses */}
          <NavLink
            to="/pages/other-businesses"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/pages/other-businesses'))}
            title="Other Businesses"
          >
            <Briefcase className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
            {!isCollapsed && <span className="truncate">Other Businesses</span>}
          </NavLink>

          {/* 7. Contact Us */}
          <NavLink
            to="/pages/contact"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/pages/contact'))}
            title="Contact Us"
          >
            <Mail className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
            {!isCollapsed && <span className="truncate">Contact Us</span>}
          </NavLink>

          {/* 7.1 Privacy Policy */}
          <NavLink
            to="/pages/privacy-policy"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/pages/privacy-policy'))}
            title="Privacy Policy"
          >
            <BookOpen className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
            {!isCollapsed && <span className="truncate">Privacy Policy</span>}
          </NavLink>

          {/* 7.2 Terms of Use */}
          <NavLink
            to="/pages/terms-of-use"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/pages/terms-of-use'))}
            title="Terms of Use"
          >
            <BookOpen className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
            {!isCollapsed && <span className="truncate">Terms of Use</span>}
          </NavLink>

          {/* Section Divider: Centralized Assets & Tools */}
          {!isCollapsed ? (
            <div className="pt-3 pb-1 px-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Centralized CMS
              </span>
            </div>
          ) : (
            <div className="py-2 flex justify-center">
              <div className="w-8 border-t border-slate-800/80" />
            </div>
          )}

          {/* 8. Centralized Assets */}
          <NavLink
            to="/assets"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/assets'))}
            title="Centralized Assets"
          >
            <Boxes className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
            {!isCollapsed && <span className="truncate">Assets</span>}
          </NavLink>

          {/* 9. Media Library */}
          <NavLink
            to="/media"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/media'))}
            title="Media Library"
          >
            <Image className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
            {!isCollapsed && <span className="truncate">Media Library</span>}
          </NavLink>

          {/* 10. Website Brand Logo (Centralized Placement) */}
          <NavLink
            to="/branding"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/branding'))}
            title="Website Brand Logo"
          >
            <Sparkles className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0 text-amber-400`} />
            {!isCollapsed && <span className="truncate">Website Logo</span>}
          </NavLink>

          {/* 11. SEO Settings */}
          <NavLink
            to="/seo"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/seo'))}
            title="SEO Settings"
          >
            <Search className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
            {!isCollapsed && <span className="truncate">SEO Settings</span>}
          </NavLink>

          {/* 12. Account & System Settings */}
          <NavLink
            to="/settings"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/settings'))}
            title="Settings"
          >
            <Settings className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} flex-shrink-0`} />
            {!isCollapsed && <span className="truncate">Settings</span>}
          </NavLink>
        </nav>

        {/* View Public Website Link Card */}
        <div className={`p-3 border-t border-slate-800 bg-slate-950/40 ${isCollapsed ? 'flex justify-center px-1' : ''}`}>
          <a
            href={getPublicWebsiteUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ${
              isCollapsed ? 'w-11 h-11 justify-center' : 'justify-between px-3 py-2'
            }`}
            title="Public Website (Opens in new tab)"
          >
            <span className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2 truncate'}`}>
              <ExternalLink className={`${isCollapsed ? 'w-5 h-5' : 'w-3.5 h-3.5'} flex-shrink-0`} />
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
