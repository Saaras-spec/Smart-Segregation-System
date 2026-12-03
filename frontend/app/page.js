'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Clock,
  Coins,
  MapPin,
  Recycle,
  Scale,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { API_BASE_URL } from '../lib/api';

const E_OUT = [0.22, 1, 0.36, 1];
const CITY_FILTERS = ['All', 'Delhi', 'Mumbai', 'Bengaluru', 'Pune', 'Hyderabad'];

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

export default function HomePage() {
  const [plasticKg, setPlasticKg] = useState(3);
  const [metalKg, setMetalKg] = useState(2);
  const [centres, setCentres] = useState([]);
  const [cityFilter, setCityFilter] = useState('All');

  useEffect(() => {
    fetch(`${API_BASE_URL}/centres/public`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.centres?.length) {
          setCentres(data.centres);
        }
      })
      .catch(() => {});
  }, []);

  const filteredCentres = useMemo(() => {
    if (cityFilter === 'All') return centres.slice(0, 6);
    const q = cityFilter.toLowerCase();
    return centres
      .filter((c) => `${c.name} ${c.address}`.toLowerCase().includes(q))
      .slice(0, 6);
  }, [centres, cityFilter]);

  const previewCoins = plasticKg * 10 + metalKg * 15;

  return (
    <div className="fy-root min-h-screen w-full" style={{ '--fy-a': '#1d7347' }}>
      <div className="mx-auto max-w-[82rem] px-4 py-4 sm:px-6 sm:py-6">
        {/* Top Navigation Pill */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: E_OUT }}
          className="flex items-center justify-between rounded-[22px] bg-card px-4 py-3 shadow-[var(--fy-shadow)] sm:px-6"
        >
          <Link href="/" className="flex items-center gap-2.5">
            <BrandMark className="h-8 w-8 text-[var(--fy-mark)]" />
            <span className="text-[19px] font-semibold tracking-[-0.03em] text-foreground">
              Smart Waste
            </span>
            <span className="hidden rounded-full bg-[var(--fy-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--fy-text)] sm:inline-block">
              GreenCoin
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
            <a href="#workflow" className="transition-colors hover:text-foreground">
              Workflow
            </a>
            <a href="#rates" className="transition-colors hover:text-foreground">
              Coin Rates
            </a>
            <a href="#centres" className="transition-colors hover:text-foreground">
              Centres
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="fy-ghost rounded-full px-4 py-2 text-xs font-semibold sm:px-5 sm:text-sm"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="fy-primary rounded-full px-4 py-2 text-xs font-semibold sm:px-5 sm:text-sm"
            >
              Get Started
            </Link>
          </div>
        </motion.header>

        {/* Asymmetric Hero */}
        <section className="mt-5 grid gap-4 lg:grid-cols-12 lg:gap-5">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: E_OUT }}
            className="flex flex-col justify-between rounded-[26px] bg-card p-7 shadow-[var(--fy-shadow)] sm:p-10 lg:col-span-7"
          >
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--fy-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--fy-text)]">
                <span className="h-2 w-2 rounded-full bg-[var(--fy-700)]" />
                {centres.length > 0
                  ? `${centres.length} Active Collection Centres`
                  : 'Community Waste Segregation Network'}
              </div>

              <h1 className="mt-6 text-[34px] font-semibold leading-[1.08] tracking-[-0.04em] text-foreground sm:text-[48px]">
                Sort at home.
                <br />
                <span className="text-[var(--fy-700)]">Earn Green Coins</span>{' '}
                for every kilo.
              </h1>

              <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-muted-foreground sm:text-[16.5px]">
                Separate Plastic, Metal, and General waste, drop it off at a
                registered community centre, and receive verified Green Coins
                directly in your digital wallet.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="fy-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5"
              >
                Create Citizen Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="fy-ghost inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5"
              >
                <ShieldCheck className="h-4 w-4 text-[var(--fy-mark)]" />
                Operator Sign In
              </Link>
            </div>
          </motion.div>

          {/* Interactive Live Coin Estimator Card */}
          <motion.div
            id="rates"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: E_OUT, delay: 0.08 }}
            className="fy-swirl flex flex-col justify-between rounded-[26px] p-7 shadow-[var(--fy-shadow)] sm:p-8 lg:col-span-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b9d4c3]">
                  Live Coin Estimator
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-[-0.02em] text-white">
                  Estimate your drop-off
                </h2>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#eef6f1] text-[#071a10]">
                <Coins className="h-5 w-5" />
              </span>
            </div>

            <div className="my-6 space-y-4 rounded-[20px] bg-black/25 p-5 backdrop-blur-sm">
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[#d9ece0]">
                  <span>Plastic ({plasticKg} kg)</span>
                  <span>10 Coins / kg</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={plasticKg}
                  onChange={(e) => setPlasticKg(Number(e.target.value))}
                  aria-label="Plastic weight in kilograms"
                  className="mt-2 w-full accent-[#5bd494]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[#d9ece0]">
                  <span>Metal ({metalKg} kg)</span>
                  <span>15 Coins / kg</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={metalKg}
                  onChange={(e) => setMetalKg(Number(e.target.value))}
                  aria-label="Metal weight in kilograms"
                  className="mt-2 w-full accent-[#5bd494]"
                />
              </div>

              <div className="flex items-center justify-between border-t border-white/15 pt-3 text-xs text-[#b9d4c3]">
                <span>General Waste</span>
                <span>0 Coins / kg (safely disposed)</span>
              </div>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs text-[#b9d4c3]">Estimated Reward</p>
                <p className="text-[40px] font-semibold leading-none tracking-[-0.04em] text-white">
                  {previewCoins}
                  <span className="ml-1.5 text-sm font-normal text-[#b9d4c3]">
                    Coins
                  </span>
                </p>
              </div>
              <Link
                href="/register"
                className="rounded-full bg-[#eef6f1] px-4 py-2 text-xs font-semibold text-[#071a10] transition-colors hover:bg-white"
              >
                Start earning
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Rich 3-Step Bento Workflow */}
        <section id="workflow" className="mt-5 grid gap-4 md:grid-cols-3">
          {/* Card 1: Deep Hero Green */}
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3 }}
            transition={{ duration: 0.45, ease: E_OUT }}
            className="fy-hero relative flex flex-col justify-between rounded-[24px] p-6"
          >
            <div className="flex items-center justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 text-white">
                <Recycle className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#d9ece0]">
                STEP 01
              </span>
            </div>

            <div className="mt-6">
              <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-white">
                Segregate at source
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#cde8d7]">
                Sort clean Plastic, Metal, and General waste at home before
                visiting your nearest hub.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white">
                Plastic · 10/kg
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white">
                Metal · 15/kg
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-[#cde8d7]">
                General · 0/kg
              </span>
            </div>
          </motion.article>

          {/* Card 2: Operator Weigh & Photo */}
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3 }}
            transition={{ duration: 0.45, ease: E_OUT, delay: 0.06 }}
            className="flex flex-col justify-between rounded-[24px] bg-card p-6 shadow-[var(--fy-shadow)]"
          >
            <div className="flex items-center justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--fy-soft)] text-[var(--fy-text)]">
                <Scale className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground">
                STEP 02
              </span>
            </div>

            <div className="mt-6">
              <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-foreground">
                Weigh &amp; photo check
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Verified centre operators weigh each material and attach photo
                proof on the spot.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl bg-[var(--fy-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--fy-text)]">
              <span className="inline-flex items-center gap-1.5">
                <Camera className="h-3.5 w-3.5" />
                Photo-verified drops
              </span>
              <span>Idempotent</span>
            </div>
          </motion.article>

          {/* Card 3: Instant Wallet Credit */}
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3 }}
            transition={{ duration: 0.45, ease: E_OUT, delay: 0.12 }}
            className="flex flex-col justify-between rounded-[24px] bg-card p-6 shadow-[var(--fy-shadow)]"
          >
            <div className="flex items-center justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--fy-soft)] text-[var(--fy-text)]">
                <Wallet className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground">
                STEP 03
              </span>
            </div>

            <div className="mt-6">
              <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-foreground">
                Instant wallet ledger
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Coins credit atomically to your wallet and unlock eco-friendly
                rewards in the catalogue.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl bg-muted/80 px-3.5 py-2.5 text-xs">
              <span className="font-medium text-muted-foreground">
                Sample Credit
              </span>
              <span className="font-semibold text-[var(--fy-text)]">
                +{previewCoins} Green Coins
              </span>
            </div>
          </motion.article>
        </section>

        {/* Interactive City Filter + Live Centres Grid */}
        <section
          id="centres"
          className="mt-5 rounded-[26px] bg-card p-6 shadow-[var(--fy-shadow)] sm:p-7"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.07em] text-[var(--fy-text)]">
                Drop-Off Network
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-foreground">
                Active Collection Centres
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {CITY_FILTERS.map((city) => {
                const active = cityFilter === city;
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setCityFilter(city)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'fy-primary text-[#f2f8f4]'
                        : 'bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredCentres.length === 0 ? (
            <p className="mt-5 text-sm text-muted-foreground">
              Sign in to view all active collection centres in your city.
            </p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCentres.map((c) => (
                <motion.div
                  key={c._id}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-muted/45 p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-[var(--fy-soft)] text-[var(--fy-text)]">
                        <MapPin className="h-4 w-4" />
                      </span>
                      <span className="rounded-full bg-[var(--fy-soft)] px-2.5 py-0.5 text-[10.5px] font-semibold text-[var(--fy-text)]">
                        Active
                      </span>
                    </div>
                    <h3 className="mt-3 truncate text-[15px] font-semibold text-foreground">
                      {c.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {c.address}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-medium text-foreground">
                      <Clock className="h-3 w-3 text-[var(--fy-mark)]" />
                      {c.operatingHours}
                    </span>
                    <Link
                      href="/register"
                      className="inline-flex items-center gap-0.5 font-semibold text-[var(--fy-text)] hover:underline"
                    >
                      Drop here
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Bottom Deep-Green Swirl CTA */}
        <section className="fy-swirl mt-5 flex flex-wrap items-center justify-between gap-6 rounded-[26px] p-7 shadow-[var(--fy-shadow)] sm:p-9">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#b9d4c3]">
              Ready to Start
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
              Join as a Citizen or verified Centre Operator.
            </h2>
            <p className="mt-2 text-sm text-[#cde8d7]">
              Citizens track drop-offs and Green Coins. Operators weigh waste,
              upload photos, and manage centres.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full bg-[#eef6f1] px-6 py-3 text-sm font-semibold text-[#071a10] transition-colors hover:bg-white"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-white/15 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/25"
            >
              Sign in
            </Link>
          </div>
        </section>

        {/* Minimal Footer */}
        <footer className="mt-5 flex flex-wrap items-center justify-between gap-3 px-2 py-3 text-xs text-muted-foreground">
          <p>Smart Waste Segregation &amp; GreenCoin Reward System</p>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-foreground">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-foreground">
              Register
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
