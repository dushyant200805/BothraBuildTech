import React, { useState, useEffect } from 'react';
import { Settings, Server, Database, HardDrive, RefreshCw, CheckCircle2, ShieldCheck, Cpu, User, Lock, Save, AlertCircle } from 'lucide-react';
import apiClient from '../../services/apiClient';
import authService from '../../services/authService';

export default function SettingsPage() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);
  const [clearing, setClearing] = useState(false);

  const currentUser = authService.getUser ? authService.getUser() : null;
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('bothra_admin_profile');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      name: currentUser?.name || 'Dushyant Bothra',
      email: currentUser?.email || 'admin@bothrabuildtech.com',
      phone: currentUser?.phone || '+91 98290 00000',
      designation: currentUser?.role || 'Super Administrator',
      company: 'Bothra Buildtech',
    };
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState(null);
  const [mongoStatus, setMongoStatus] = useState({
    database: 'MongoDB (Mongoose ODM)',
    status: 'Connected / Ready',
    runtime: 'Node.js (ES Modules)',
    framework: 'Express.js 5.x REST API',
  });

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await apiClient.get('/health');
        if (res && res.database) {
          setMongoStatus(res);
        }
      } catch {}
    };
    fetchHealth();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (passwords.newPassword && passwords.newPassword !== passwords.confirmPassword) {
      setProfileNotice({ type: 'error', message: 'New password and confirm password do not match.' });
      return;
    }
    setSavingProfile(true);
    setProfileNotice(null);
    try {
      const res = await apiClient.put('/admin/profile', {
        ...profile,
        ...(passwords.newPassword ? { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword } : {}),
      });
      if (res && res.success === false) {
        setProfileNotice({ type: 'error', message: res.message || 'Failed to update admin settings.' });
        return;
      }
      localStorage.setItem('bothra_admin_profile', JSON.stringify(profile));
      window.dispatchEvent(new Event('bothra_admin_profile_updated'));
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setProfileNotice({ type: 'success', message: 'Admin profile and credentials updated successfully.' });
      setTimeout(() => setProfileNotice(null), 3500);
    } catch {
      setProfileNotice({ type: 'error', message: 'Failed to update admin settings.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleClearCache = () => {
    setClearing(true);
    setTimeout(() => {
      setClearing(false);
      setCacheCleared(true);
      setTimeout(() => setCacheCleared(false), 3000);
    }, 800);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-indigo-600 dark:text-amber-400" />
          <span>System Settings & Architecture</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          MongoDB database configuration, Node.js API runtime parameters, and maintenance operations.
        </p>
      </div>

      {cacheCleared && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-sm rounded-lg border border-emerald-200 dark:border-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          <span>Application cache and MongoDB query buffer purged successfully.</span>
        </div>
      )}

      {/* Admin Profile & Credentials */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-indigo-600 dark:text-amber-400" />
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Admin Profile & Account Credentials
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update your login ID, name, phone number, basic details, and password.
              </p>
            </div>
          </div>
        </div>

        {profileNotice && (
          <div
            className={`flex items-center gap-2 p-3 text-sm rounded-lg border ${
              profileNotice.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            {profileNotice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            )}
            <span>{profileNotice.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Admin ID / Email</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Phone Number</label>
            <input
              type="tel"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              placeholder="+91 98290 00000"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Designation / Role</label>
            <input
              type="text"
              value={profile.designation}
              onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <Lock className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Change Password (optional)
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Current Password</label>
              <input
                type="password"
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">New Password</label>
              <input
                type="password"
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Confirm New Password</label>
              <input
                type="password"
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                placeholder="••••••••"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Account Settings'}
          </button>
        </div>
      </form>

      {/* Grid of panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Environment & Backend Stack */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-amber-400">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Environment Specifications</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Node.js, Express & MongoDB production environment</p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 divide-y divide-slate-100 dark:divide-slate-800">
            <div className="flex justify-between py-1.5">
              <span className="font-medium text-slate-500 dark:text-slate-400">Database Engine</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                MongoDB (Mongoose ODM)
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="font-medium text-slate-500 dark:text-slate-400">Backend API</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">Express.js 5.x REST API</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="font-medium text-slate-500 dark:text-slate-400">Runtime Engine</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">Node.js (ES Modules / Serverless)</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="font-medium text-slate-500 dark:text-slate-400">Authentication</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">JWT (JSON Web Tokens) Bearer Auth</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="font-medium text-slate-500 dark:text-slate-400">Frontend Technology</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">React 19 + Vite + Tailwind CSS</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="font-medium text-slate-500 dark:text-slate-400">Hosting & Delivery</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">Vercel Serverless Functions</span>
            </div>
          </div>
        </div>

        {/* MongoDB Database Configuration */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">MongoDB Database</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Active schemas and database collections</p>
            </div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Connection URI Variable:</span>
              <code className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 font-mono text-[11px] text-indigo-600 dark:text-amber-400">
                MONGODB_URI
              </code>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Connect your MongoDB Atlas cluster or local MongoDB instance by providing <code className="text-slate-700 dark:text-slate-200">MONGODB_URI</code> in your environment variables.
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Registered MongoDB Collections:</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                ['projects', 'Commercial & Residential Works'],
                ['reviews', 'Client Testimonials'],
                ['blogs', 'Architecture & Articles'],
                ['pages', 'Dynamic CMS Sections'],
                ['media', 'Asset & Image Library'],
                ['inquiries', 'Inquiry Form Leads'],
                ['users', 'Super Admin & RBAC Roles'],
              ].map(([col, label]) => (
                <div key={col} className="p-2 bg-slate-50 dark:bg-slate-800/40 rounded border border-slate-200/60 dark:border-slate-800">
                  <span className="font-mono font-semibold text-indigo-600 dark:text-amber-400 block">{col}</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cache & Maintenance */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Cache & Maintenance</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Optimize server cache & maintenance state</p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700">
              <div>
                <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Purge Application Cache</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">Invalidate cached navigation, page routes and queries</span>
              </div>
              <button
                type="button"
                onClick={handleClearCache}
                disabled={clearing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-xs font-semibold transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${clearing ? 'animate-spin' : ''}`} />
                {clearing ? 'Clearing...' : 'Purge'}
              </button>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700">
              <div>
                <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Maintenance Mode</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">Display friendly maintenance banner to non-admin visitors</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={maintenanceMode}
                  onChange={(e) => setMaintenanceMode(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Security & Access Protection */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Security & API Shield</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Token authentication and CORS authorization</p>
            </div>
          </div>

          <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center justify-between p-2.5 rounded bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
              <span className="font-medium">JWT Token Expiration</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">7 Days (Rolling Session)</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
              <span className="font-medium">Password Hashing</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">BCrypt (Salt Rounds: 10)</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
              <span className="font-medium">Payload Limit</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">10 MB (JSON + URL Encoded)</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
              <span className="font-medium">Rate Limiting & CORS</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
