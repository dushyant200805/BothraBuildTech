import React, { useState, useEffect } from 'react';
import { Menu as MenuIcon, Sun, Moon, LogOut, PanelLeftOpen } from 'lucide-react';
import authService from '../../services/authService';

function getMergedUser() {
  const base = authService.getCurrentUser() || {};
  try {
    const saved = localStorage.getItem('bothra_admin_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...base,
        name: parsed.name || base.name,
        email: parsed.email || base.email,
        phone: parsed.phone || base.phone,
        role_name: parsed.designation || base.role_name,
      };
    }
  } catch {}
  return base;
}

export default function TopNav({ onToggleSidebar, isCollapsed, onToggleCollapse }) {
  const [user, setUser] = useState(getMergedUser);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const onProfileUpdate = () => setUser(getMergedUser());
    window.addEventListener('bothra_admin_profile_updated', onProfileUpdate);
    window.addEventListener('storage', onProfileUpdate);
    return () => {
      window.removeEventListener('bothra_admin_profile_updated', onProfileUpdate);
      window.removeEventListener('storage', onProfileUpdate);
    };
  }, []);

  useEffect(() => {
    const systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const saved = localStorage.getItem('bothra_admin_theme') || (systemDark ? 'dark' : 'light');
    setTheme(saved);
    document.documentElement.setAttribute('data-theme', saved);
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('bothra_admin_theme', next);
    document.documentElement.setAttribute('data-theme', next);
    if (next === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out of the administration console?')) {
      authService.logout();
    }
  };

  return (
    <header className="h-16 px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-30 transition-colors">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Toggle Navigation"
        >
          <MenuIcon className="w-5 h-5" />
        </button>

        {/* Desktop Sidebar Toggle (visible when collapsed) */}
        {isCollapsed && onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-white bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700/80 border border-slate-300/80 dark:border-slate-700/80 transition-all shadow-sm"
            title="Expand Sidebar (Click to expand)"
          >
            <PanelLeftOpen className="w-4 h-4 text-indigo-600 dark:text-amber-400" />
            <span className="text-[11px] font-medium tracking-wide">Expand Menu</span>
          </button>
        )}

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Bothra Buildtech CMS Production Console</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
        </button>

        {/* User Badge */}
        <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-800">
          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
            {user?.name ? user.name[0].toUpperCase() : 'A'}
          </div>
          <div className="hidden md:block text-left">
            <span className="block text-xs font-bold text-slate-900 dark:text-white leading-tight">
              {user?.name || 'Administrator'}
            </span>
            <span className="block text-[10px] text-indigo-600 dark:text-amber-400 font-semibold uppercase tracking-wider">
              {user?.role_name || user?.role || 'Super Admin'}
            </span>
          </div>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="p-2 ml-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
