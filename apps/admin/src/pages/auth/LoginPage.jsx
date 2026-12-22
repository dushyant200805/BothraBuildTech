import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import { resolveImageUrl } from '../../utils/url';
import { Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [branding] = useState(() => {
    try {
      const stored = localStorage.getItem('bothra_site_branding');
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore storage errors
    }
    return {};
  });

  const logoSrc = branding?.mode === 'image' && branding?.logoImageUrl ? resolveImageUrl(branding.logoImageUrl) : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await authService.login(email, password);
    setLoading(false);

    if (res.success) {
      navigate('/dashboard');
    } else {
      setError(res.message || 'Login failed. Please verify credentials.');
    }
  };

  const fillCredentials = (role) => {
    if (role === 'admin') {
      setEmail('admin@bothrabuildtech.com');
      setPassword('Admin@12345');
    } else if (role === 'editor') {
      setEmail('editor@bothrabuildtech.com');
      setPassword('Editor@12345');
    } else if (role === 'viewer') {
      setEmail('viewer@bothrabuildtech.com');
      setPassword('Viewer@12345');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background styling */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/40 via-slate-900 to-slate-950" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={branding.altText || 'Bothra Buildtech Logo'}
              className="h-14 w-auto mx-auto object-contain mb-4"
            />
          ) : (
            <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-extrabold text-2xl tracking-wider shadow-xl shadow-indigo-600/30 mb-4">
              {branding.mark || 'B'}
            </div>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-white">Bothra Buildtech</h1>
          <p className="text-xs font-semibold tracking-widest text-amber-400 uppercase mt-1">
            Content Management Console
          </p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-8">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Administrative Sign In</h2>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-3">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="admin-input pl-10"
                  style={{ paddingLeft: '42px' }}
                  placeholder="admin@bothrabuildtech.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="admin-input pl-10"
                  style={{ paddingLeft: '42px' }}
                  placeholder="••••••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-3">
              One-Click Role Selection
            </span>
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => fillCredentials('admin')}
                className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-medium"
              >
                Super Admin
              </button>
              <button
                type="button"
                onClick={() => fillCredentials('editor')}
                className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-medium"
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => fillCredentials('viewer')}
                className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-medium"
              >
                Viewer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
