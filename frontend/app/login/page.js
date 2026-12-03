'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Lock, Mail, Recycle, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { getDashboardPathForRole, setAuthSession } from '../../lib/auth';

const E_OUT = [0.22, 1, 0.36, 1];

function BrandMark({ className = '' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={3.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.5" y="3.5" width="25" height="25" rx="8.5" />
      <path d="M16 23.5v-9" />
      <path d="M16 14.5C16 10.5 19.2 8 23 8c0 3.8-2.6 6.5-7 6.5Z" />
      <path d="M16 17.5C16 13.8 13 11.5 9.5 11.5c0 3.5 2.4 6 6.5 6Z" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '', role: 'citizen' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(form),
      });

      setAuthSession(data.token, data.user);
      router.push(getDashboardPathForRole(data.user.role));
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="fy-root flex min-h-screen items-center justify-center px-4 py-8"
      style={{ '--fy-a': '#1d7347' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: E_OUT }}
        className="grid w-full max-w-4xl overflow-hidden rounded-[28px] bg-card shadow-[var(--fy-shadow)] lg:grid-cols-12"
      >
        {/* Left Canopy Panel */}
        <div className="fy-swirl flex flex-col justify-between p-7 sm:p-9 lg:col-span-5">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#cde8d7] transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to home
            </Link>

            <div className="mt-8 flex items-center gap-2.5">
              <BrandMark className="h-9 w-9 text-[#eef6f1]" />
              <span className="text-xl font-semibold tracking-[-0.03em] text-white">
                Smart Waste
              </span>
            </div>

            <h2 className="mt-6 text-2xl font-semibold leading-tight tracking-[-0.03em] text-white sm:text-[28px]">
              Welcome back to GreenCoin.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#cde8d7]">
              Sign in as a Citizen to track your segregated waste and Green Coins,
              or as a Centre Operator to log verified drop-offs.
            </p>
          </div>

          <div className="mt-8 space-y-2 rounded-2xl bg-black/25 p-4 text-xs text-[#d9ece0] backdrop-blur-sm">
            <p className="flex items-center gap-2 font-semibold text-white">
              <Recycle className="h-4 w-4 text-[#5bd494]" />
              {form.role === 'operator'
                ? 'Operator Workspace'
                : 'Citizen Workspace'}
            </p>
            <p className="leading-relaxed text-[#b9d4c3]">
              {form.role === 'operator'
                ? 'Log verified waste drop-offs with photo proof, manage collection centres, and configure coin rates.'
                : 'Track your segregated waste submissions, Green Coins wallet balance, and eco-rewards catalogue.'}
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7">
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fy-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--fy-text)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Portal Sign In
            </span>
            <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-foreground">
              Sign in to your account
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Select your role and enter your credentials
            </p>
          </div>

          {error ? (
            <div className="mb-5 rounded-2xl bg-[var(--fy-rose-bg)] px-4 py-3 text-sm font-medium text-[var(--fy-rose)]">
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Role
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-full bg-muted p-1">
                {['citizen', 'operator'].map((roleOption) => (
                  <button
                    key={roleOption}
                    type="button"
                    onClick={() => setForm({ ...form, role: roleOption })}
                    className={`rounded-full py-2 text-sm font-semibold capitalize transition-all ${
                      form.role === roleOption
                        ? 'fy-primary text-[#f2f8f4] shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {roleOption}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-foreground"
              >
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-3.5 text-sm text-foreground outline-none transition-colors focus:border-[var(--fy-700)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-foreground"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="password"
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-3.5 text-sm text-foreground outline-none transition-colors focus:border-[var(--fy-700)]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="fy-primary mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New user?{' '}
            <Link
              href="/register"
              className="font-semibold text-[var(--fy-text)] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </motion.div>
    </main>
  );
}
