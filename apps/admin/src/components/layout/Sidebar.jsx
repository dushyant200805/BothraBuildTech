import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Home,
  Building2,
  Briefcase,
  Newspaper,
  MessageSquareQuote,
  HelpCircle,
  Mail,
  Menu as MenuIcon,
  Search,
  Globe,
  History,
  Inbox,
  Settings,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  Users,
  BookOpen,
  ChevronDown,
  ChevronRight,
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
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = propIsCollapsed !== undefined ? propIsCollapsed : internalCollapsed;
  const toggleCollapse = propOnToggleCollapse || (() => setInternalCollapsed(!internalCollapsed));
  const user = authService.getCurrentUser() || {};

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
      return selected;
    }
    const path = location.pathname.toLowerCase();
    if (path.startsWith('/pages/')) return path.replace('/pages/', '');
    return '';
  }, [location.pathname, location.search]);

  const [aboutUsExpanded, setAboutUsExpanded] = useState(() => {
    const curr = location.pathname.toLowerCase();
    return curr.includes('about') || curr.includes('founders');
  });

  React.useEffect(() => {
    const curr = location.pathname.toLowerCase();
    if (curr.includes('about') || curr.includes('founders') || currentSlugOrId === 'about-us' || currentSlugOrId === 'founders') {
      setAboutUsExpanded(true);
    }
  }, [location.pathname, currentSlugOrId]);

  const isPageActive = (path) => {
    const p = path.toLowerCase();
    const curr = location.pathname.toLowerCase();
    if (p === '/dashboard') return curr === '/dashboard' || curr === '/' || curr === '/admin';
    if (p === '/pages/home') return curr === '/pages/home' || (curr === '/pages' && (!currentSlugOrId || currentSlugOrId === 'home'));
    if (p === '/pages/about-us') return curr === '/pages/about-us' || (curr === '/pages' && (currentSlugOrId === 'about-us' || currentSlugOrId === 'about'));
    if (p === '/pages/founders') return curr === '/pages/founders' || (curr === '/pages' && currentSlugOrId === 'founders');
    if (p === '/projects') return curr === '/projects' || curr === '/pages/projects';
    if (p === '/pages/other-businesses') return curr === '/pages/other-businesses' || curr === '/pages/businesses';
    if (p === '/pages/blogs') return curr === '/pages/blogs' || curr === '/pages/insights';
    if (p === '/pages/contact') return curr === '/pages/contact';
    return curr === p || curr.startsWith(`${p}/`);
  };

  const getNavItemClass = (isActive) =>
    `flex items-center rounded-lg text-[13px] font-medium transition-all ${
      isCollapsed ? 'w-11 h-11 mx-auto justify-center my-0.5' : 'gap-3 px-3 py-2'
    } ${
      isActive
        ? 'bg-blue-600 text-white shadow-sm font-semibold'
        : 'text-slate-300 hover:text-white hover:bg-white/10'
    }`;

  const renderSectionLabel = (label) =>
    !isCollapsed ? (
      <div className="pt-4 pb-1.5 px-3">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </span>
      </div>
    ) : (
      <div className="my-2 border-t border-slate-800/80 mx-2" />
    );

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      authService.logout();
    }
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 bg-[#0F1B33] border-r border-slate-800/80 text-slate-200 flex flex-col transition-all duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-64'} w-64`}
      >
        {/* Brand Header */}
        <div className={`h-16 flex items-center border-b border-slate-800/80 ${isCollapsed ? 'justify-center px-2' : 'justify-between px-4'}`}>
          {!isCollapsed ? (
            <>
              <div className="flex items-center gap-2.5 overflow-hidden">
                <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  B
                </span>
                <div className="truncate">
                  <span className="block text-sm font-bold tracking-tight text-white leading-none">
                    BothraBuildTech
                  </span>
                  <span className="block text-[11px] font-medium text-slate-400 mt-0.5">
                    CMS Panel
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleCollapse}
                className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                title="Collapse Sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={toggleCollapse}
              className="group relative w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 flex items-center justify-center text-white font-bold text-base transition-all"
              title="Expand Sidebar"
            >
              <span>B</span>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#0F1B33] border border-slate-700 flex items-center justify-center text-blue-400">
                <PanelLeftOpen className="w-2.5 h-2.5" />
              </span>
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
          {!isCollapsed && (
            <div className="pb-1.5 px-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Main
              </span>
            </div>
          )}

          <NavLink
            to="/dashboard"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/dashboard'))}
            title="Dashboard"
          >
            <LayoutDashboard className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">Dashboard</span>}
          </NavLink>

          {renderSectionLabel('Website Content')}

          <NavLink
            to="/pages/home"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/pages/home'))}
            title="Home"
          >
            <Home className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">Home</span>}
          </NavLink>

          {/* About Us (with Our Story & Founders) */}
          {!isCollapsed ? (
            <div>
              <button
                type="button"
                onClick={() => setAboutUsExpanded(!aboutUsExpanded)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all ${
                  isPageActive('/pages/about-us') || isPageActive('/pages/founders')
                    ? 'bg-blue-600/20 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Users className="w-4 h-4 shrink-0" />
                  <span className="truncate">About Us</span>
                </span>
                {aboutUsExpanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
              </button>
              {aboutUsExpanded && (
                <div className="ml-5 mt-0.5 pl-3 border-l border-slate-700/70 space-y-0.5">
                  <NavLink
                    to="/pages/about-us"
                    onClick={() => onClose && onClose()}
                    className={() =>
                      `flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        isPageActive('/pages/about-us') ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/10'
                      }`
                    }
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>Our Story</span>
                  </NavLink>
                  <NavLink
                    to="/pages/founders"
                    onClick={() => onClose && onClose()}
                    className={() =>
                      `flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        isPageActive('/pages/founders') ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/10'
                      }`
                    }
                  >
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span>Founders</span>
                  </NavLink>
                </div>
              )}
            </div>
          ) : (
            <NavLink
              to="/pages/about-us"
              onClick={() => onClose && onClose()}
              className={() => getNavItemClass(isPageActive('/pages/about-us') || isPageActive('/pages/founders'))}
              title="About Us"
            >
              <Users className="w-5 h-5 shrink-0" />
            </NavLink>
          )}

          <NavLink
            to="/projects"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/projects'))}
            title="Projects"
          >
            <Building2 className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">Projects</span>}
          </NavLink>

          <NavLink
            to="/pages/other-businesses"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/pages/other-businesses'))}
            title="Other Businesses"
          >
            <Briefcase className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">Other Businesses</span>}
          </NavLink>

          <NavLink
            to="/pages/blogs"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/pages/blogs'))}
            title="Blogs / Insights"
          >
            <Newspaper className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">Blogs / Insights</span>}
          </NavLink>

          <NavLink
            to="/testimonials"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/testimonials'))}
            title="Testimonials"
          >
            <MessageSquareQuote className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">Testimonials</span>}
          </NavLink>

          <NavLink
            to="/faqs"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/faqs'))}
            title="FAQs"
          >
            <HelpCircle className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">FAQs</span>}
          </NavLink>

          <NavLink
            to="/pages/contact"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/pages/contact'))}
            title="Contact Us"
          >
            <Mail className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">Contact Us</span>}
          </NavLink>

          {renderSectionLabel('Website Configuration')}

          <NavLink
            to="/navigation"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/navigation'))}
            title="Navigation Menus"
          >
            <MenuIcon className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">Navigation Menus</span>}
          </NavLink>

          <NavLink
            to="/seo"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/seo'))}
            title="SEO Settings"
          >
            <Search className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">SEO Settings</span>}
          </NavLink>

          <NavLink
            to="/branding"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/branding'))}
            title="Website Branding"
          >
            <Globe className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">Website Branding</span>}
          </NavLink>

          <NavLink
            to="/history"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/history'))}
            title="Version History"
          >
            <History className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">Version History</span>}
          </NavLink>

          {renderSectionLabel('System')}

          <NavLink
            to="/inquiries"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/inquiries'))}
            title="Inquiries"
          >
            <Inbox className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">Inquiries</span>}
          </NavLink>

          <NavLink
            to="/settings"
            onClick={() => onClose && onClose()}
            className={() => getNavItemClass(isPageActive('/settings'))}
            title="Settings"
          >
            <Settings className={`${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} shrink-0`} />
            {!isCollapsed && <span className="truncate">Settings</span>}
          </NavLink>
        </nav>

        {/* Bottom Footer: View Live Website + Admin Profile / Logout */}
        <div className="p-3 border-t border-slate-800/80 space-y-2">
          <a
            href={getPublicWebsiteUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-center gap-2 rounded-lg border border-slate-700/80 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 transition-colors ${
              isCollapsed ? 'w-11 h-10 mx-auto' : 'w-full py-2 px-3'
            }`}
            title="View Live Website"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            {!isCollapsed && <span>View Live Website</span>}
          </a>

          {!isCollapsed ? (
            <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-slate-900/60">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">{user.name || 'Administrator'}</div>
                <div className="text-[10px] text-slate-400 truncate">{user.email || 'admin@bothrabuildtech.com'}</div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-white/10 transition-colors shrink-0"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="w-11 h-10 mx-auto flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/10 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
