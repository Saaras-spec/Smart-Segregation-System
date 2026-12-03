'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, Coins, MapPin, Recycle } from 'lucide-react';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
import {
  BarsCard,
  Card,
  CardTitle,
  EmptyState,
  ErrorBanner,
  Gauge,
  Highlight,
  LoadingSkeleton,
  StatCard,
  ViewHead,
  rowV,
} from '../../components/ui/DashboardWidgets';
import { apiRequest } from '../../lib/api';
import { getToken } from '../../lib/auth';

const CITIZEN_ROLES = ['citizen'];

function CitizenDashboardContent({ user, searchQuery }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getToken();
    apiRequest('/wallet/dashboard', { token })
      .then((res) => setData(res))
      .catch((err) => setError(err.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton label="Loading your dashboard..." />;
  if (error) return <ErrorBanner message={error} />;

  const wallet = data?.wallet || { balance: 0, totalEarned: 0, totalRedeemed: 0 };
  const recentCollections = data?.recentCollections || [];
  const activeCentres = data?.activeCentres || [];

  const q = searchQuery.trim().toLowerCase();
  const filteredCentres = activeCentres.filter(
    (c) =>
      !q ||
      `${c.name} ${c.address}`.toLowerCase().includes(q)
  );
  const filteredCollections = recentCollections.filter(
    (col) =>
      !q ||
      `${col.centreId?.name || ''} ${col.status || ''}`.toLowerCase().includes(q)
  );

  const completedCount = recentCollections.filter(
    (c) => c.status !== 'cancelled'
  ).length;
  const cancelledCount = recentCollections.filter(
    (c) => c.status === 'cancelled'
  ).length;
  const latest = recentCollections[0] || null;

  return (
    <>
      <ViewHead
        title={`Welcome back, ${user.name}`}
        sub="Track your segregated waste submissions, Green Coins, and nearby centres."
      >
        <Link
          href="/centres"
          className="fy-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-transform hover:-translate-y-0.5"
        >
          <MapPin className="h-4 w-4" />
          Find Centres
        </Link>
        <Link
          href="/wallet"
          className="fy-ghost inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-transform hover:-translate-y-0.5"
        >
          <Coins className="h-4 w-4" />
          View Wallet
        </Link>
      </ViewHead>

      <div className="fy-grid">
        <StatCard
          area="s1"
          hero
          title="Wallet Balance"
          value={wallet.balance ?? 0}
          note="Available Green Coins"
          href="/wallet"
        />
        <StatCard
          area="s2"
          title="Total Earned"
          value={wallet.totalEarned ?? 0}
          note="Lifetime Green Coins"
          href="/wallet"
        />
        <StatCard
          area="s3"
          title="Waste Submitted"
          value={data?.totalWasteSubmitted ?? 0}
          decimals={1}
          suffix=" kg"
          note="Total segregated weight"
          href="/collections"
        />
        <StatCard
          area="s4"
          title="Completed Drops"
          value={data?.completedCollections ?? 0}
          note="Verified at centres"
          href="/collections"
        />

        <BarsCard
          collections={recentCollections}
          title="Weekly Activity"
          area="an"
        />

        <Card area="re" className="flex flex-col" label="Latest activity">
          <CardTitle>Latest Drop-off</CardTitle>
          {latest ? (
            <>
              <p className="mt-4 text-[19px] font-semibold leading-snug tracking-[-0.02em] text-foreground">
                {latest.centreId?.name || 'Collection Centre'}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {new Date(latest.createdAt).toLocaleDateString()} ·{' '}
                {latest.totalWeight} kg (+{latest.totalCoins} Coins)
              </p>
            </>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No drops yet. Visit an active centre to earn Green Coins.
            </p>
          )}
          <Link
            href="/collections"
            className="fy-primary mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-medium"
          >
            <Recycle className="h-4 w-4" />
            View Collections
          </Link>
        </Card>

        <div className="fy-side">
          <Card area="pr" className="fy-grow flex flex-col" label="Collection Centres">
            <div className="flex items-center justify-between gap-3">
              <CardTitle>Active Centres</CardTitle>
              <Link
                href="/centres"
                className="fy-chip rounded-full px-3 py-1 text-xs font-semibold text-foreground"
              >
                All
              </Link>
            </div>
            {filteredCentres.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                No active centres match your search.
              </p>
            ) : (
              <ul className="fy-scroll mt-4 grid max-h-[240px] gap-3 overflow-y-auto pr-1">
                {filteredCentres.map((centre, i) => (
                  <motion.li
                    key={centre._id}
                    custom={i}
                    variants={rowV}
                    initial="hidden"
                    animate="show"
                    className="flex items-start gap-3"
                  >
                    <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-lg bg-[var(--fy-soft)] text-[var(--fy-text)]">
                      <MapPin className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14.5px] font-medium text-foreground">
                        <Highlight text={centre.name} q={searchQuery} />
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {centre.address}
                      </p>
                    </div>
                  </motion.li>
                ))}
              </ul>
            )}
          </Card>

          <section
            style={{ gridArea: 'tr' }}
            aria-label="Green Coins wallet"
            className="fy-swirl flex min-h-[190px] flex-col rounded-[20px] p-5 shadow-[var(--fy-shadow)]"
          >
            <h2 className="text-[17px] font-medium tracking-[-0.02em]">
              Green Coins Wallet
            </h2>
            <p className="mt-auto pt-3 text-[38px] font-semibold leading-none tracking-[-0.03em]">
              {wallet.balance ?? 0}
              <span className="ml-1.5 text-sm font-normal text-[#b9d4c3]">
                Coins
              </span>
            </p>
            <Link
              href="/rewards"
              className="mt-4 inline-flex items-center justify-between rounded-full bg-[var(--fy-800)] px-4 py-2.5 text-xs font-semibold text-[#eef6f1] transition-colors hover:bg-[var(--fy-700)]"
            >
              <span>Browse Eco Rewards</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        </div>

        <Card area="tm" label="Recent collections">
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Recent Collections</CardTitle>
            <Link
              href="/collections"
              className="fy-chip rounded-full px-3 py-1 text-xs font-semibold text-foreground"
            >
              History
            </Link>
          </div>
          {filteredCollections.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No collections yet"
                description="Bring segregated Plastic, Metal, or General waste to any centre."
              />
            </div>
          ) : (
            <ul className="mt-4 grid gap-3">
              {filteredCollections.map((col, i) => (
                <motion.li
                  key={col._id}
                  custom={i}
                  variants={rowV}
                  initial="hidden"
                  animate="show"
                  className="flex items-center gap-3.5"
                >
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-[var(--fy-soft)] text-xs font-bold text-[var(--fy-text)]">
                    +{col.totalCoins}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14.5px] font-medium text-foreground">
                      <Highlight
                        text={col.centreId?.name || 'Collection Centre'}
                        q={searchQuery}
                      />
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {new Date(col.createdAt).toLocaleDateString()} ·{' '}
                      <strong className="font-semibold text-foreground">
                        {col.totalWeight} kg
                      </strong>
                    </p>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize ${
                      col.status === 'cancelled'
                        ? 'bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]'
                        : 'bg-[var(--fy-soft)] text-[var(--fy-text)]'
                    }`}
                  >
                    {col.status}
                  </span>
                </motion.li>
              ))}
            </ul>
          )}
        </Card>

        <Card area="pg" className="flex flex-col" label="Collection completion">
          <CardTitle>Drop-off Status</CardTitle>
          <Gauge
            completed={completedCount}
            cancelled={cancelledCount}
            label="Completed"
          />
          <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
            <li className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-full bg-[var(--fy-700)]"
              />
              Completed ({completedCount})
            </li>
            <li className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="fy-sw-hatch h-3.5 w-3.5 rounded-full"
              />
              Cancelled ({cancelledCount})
            </li>
          </ul>
        </Card>
      </div>
    </>
  );
}

export default function CitizenDashboardPage() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <AuthGuard allowedRoles={CITIZEN_ROLES}>
      {({ user }) => (
        <DashboardShell
          user={user}
          title="Citizen Dashboard"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search centres or collections..."
        >
          <CitizenDashboardContent user={user} searchQuery={searchQuery} />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
