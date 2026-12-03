'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  UserRound,
  Wallet,
} from 'lucide-react';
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

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'citizen',
    key: '',
    centreId: '',
  });
  const [centres, setCentres] = useState([]);
  const [centresLoading, setCentresLoading] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (form.role !== 'operator' || centres.length > 0) return;
    setCentresLoading(true);
    apiRequest('/centres/public')
      .then((res) => setCentres(res.centres || []))
      .catch(() => {})
      .finally(() => setCentresLoading(false));
  }, [form.role, centres.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        ...(form.role === 'operator'
          ? { key: form.key, centreId: form.centreId }
          : {}),
      };

      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setAuthSession(data.token, data.user);
      router.push(getDashboardPathForRole(data.user.role));
    } catch (err) {
      setError(err.message || 'Registration failed');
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
              {form.role === 'operator'
                ? 'Join as a verified Centre Operator.'
                : 'Start earning Green Coins today.'}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#cde8d7]">
              {form.role === 'operator'
                ? 'Select your assigned collection centre location and enter your operator secret KEY to begin logging collections.'
                : 'Create your free citizen account to get a Green Coins wallet and track every recycled kilogram.'}
            </p>
          </div>

          <div className="mt-8 space-y-2 rounded-2xl bg-black/25 p-4 text-xs text-[#d9ece0] backdrop-blur-sm">
            <p className="flex items-center gap-2 font-semibold text-white">
              <Wallet className="h-4 w-4 text-[#5bd494]" />
              {form.role === 'operator'
                ? 'Operator Capabilities'
                : 'Instant Wallet Setup'}
            </p>
            <p className="leading-relaxed text-[#b9d4c3]">
              {form.role === 'operator'
                ? 'Weigh waste, upload photo proof, manage collection centres, and configure reward rates.'
                : 'Your Green Coins wallet is created automatically and credited in real time at drop-off.'}
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
              {form.role === 'operator'
                ? 'Operator Registration'
                : 'Citizen Registration'}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {form.role === 'operator'
                ? 'Enter your details, centre location, and operator KEY'
                : 'Create your account and get a Green Coins wallet'}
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
                Account Role
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-full bg-muted p-1">
                {['citizen', 'operator'].map((roleOption) => (
                  <button
                    key={roleOption}
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        role: roleOption,
                        key: '',
                        centreId: '',
                      })
                    }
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
                htmlFor="name"
                className="block text-sm font-medium text-foreground"
              >
                Full Name
              </label>
              <div className="relative mt-1.5">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="name"
                  type="text"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Aarav Sharma"
                  className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-3.5 text-sm text-foreground outline-none transition-colors focus:border-[var(--fy-700)]"
                />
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
                  minLength={6}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-3.5 text-sm text-foreground outline-none transition-colors focus:border-[var(--fy-700)]"
                />
              </div>
            </div>

            {form.role === 'operator' ? (
              <>
                <div>
                  <label
                    htmlFor="centreLocation"
                    className="block text-sm font-medium text-foreground"
                  >
                    Collection Centre Location
                  </label>
                  <div className="relative mt-1.5">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <select
                      id="centreLocation"
                      required
                      value={form.centreId}
                      onChange={(e) =>
                        setForm({ ...form, centreId: e.target.value })
                      }
                      className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-3.5 text-sm text-foreground outline-none transition-colors focus:border-[var(--fy-700)]"
                    >
                      <option value="">
                        {centresLoading
                          ? 'Loading collection centres...'
                          : 'Select your collection centre...'}
                      </option>
                      {centres.map((centre) => (
                        <option key={centre._id} value={centre._id}>
                          {centre.name} — {centre.address}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="operatorKey"
                    className="block text-sm font-medium text-foreground"
                  >
                    KEY
                  </label>
                  <div className="relative mt-1.5">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="operatorKey"
                      type="password"
                      required
                      value={form.key}
                      onChange={(e) =>
                        setForm({ ...form, key: e.target.value })
                      }
                      placeholder="Enter operator secret KEY"
                      className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-3.5 text-sm text-foreground outline-none transition-colors focus:border-[var(--fy-700)]"
                    />
                  </div>
                </div>
              </>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="fy-primary mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Register'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-semibold text-[var(--fy-text)] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </main>
  );
}
