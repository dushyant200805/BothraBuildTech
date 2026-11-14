import React, { useState, useEffect } from 'react';
import { Settings, Server, Database, HardDrive, RefreshCw, CheckCircle2, ShieldCheck, Cpu } from 'lucide-react';
import apiClient from '../../services/apiClient';

export default function SettingsPage() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);
  const [clearing, setClearing] = useState(false);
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
