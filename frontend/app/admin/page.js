'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Building2, Coins } from 'lucide-react';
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
  ReadOnlyCollectionBoard,
  StatCard,
  ViewHead,
  rowV,
} from '../../components/ui/DashboardWidgets';
import { apiRequest } from '../../lib/api';
import { getToken } from '../../lib/auth';

const ADMIN_ROLES = ['operator'];

function AdminDashboardContent({ searchQuery }) {
  const [overview, setOverview] = useState(null);
  const [collections, setCollections] = useState([]);
  const [ratesForm, setRatesForm] = useState({
    plasticRate: '10',
    metalRate: '15',
    generalRate: '0',
  });
  const [loading, setLoading] = useState(true);
  const [savingRates, setSavingRates] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadAdminData = useCallback(async () => {
    try {
      setError('');
      const token = getToken();
      const [ov, cols] = await Promise.all([
        apiRequest('/admin/overview', { token }),
        apiRequest('/collections/admin', { token }),
      ]);
      setOverview(ov);
      setCollections(cols.collections || []);
      if (ov.rewardRules) {
        setRatesForm({
          plasticRate: String(ov.rewardRules.plasticRate),
          metalRate: String(ov.rewardRules.metalRate),
          generalRate: String(ov.rewardRules.generalRate),
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to load admin overview');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleRatesSubmit = async (e) => {
    e.preventDefault();
    setSavingRates(true);
    setError('');
    setMessage('');

    try {
      const token = getToken();
      const res = await apiRequest('/admin/reward-rules', {
        method: 'PUT',
        token,
        body: JSON.stringify({
          plasticRate: Number(ratesForm.plasticRate),
          metalRate: Number(ratesForm.metalRate),
          generalRate: Number(ratesForm.generalRate),
        }),
      });
      setMessage(res.message || 'Reward rates updated');
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Failed to update reward rates');
    } finally {
      setSavingRates(false);
    }
  };

  if (loading) return <LoadingSkeleton label="Loading system overview..." />;

  const m = overview?.metrics || {};
  const users = overview?.users || [];
  const rules = overview?.rewardRules || {
    plasticRate: 10,
    metalRate: 15,
    generalRate: 0,
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredUsers = users.filter(
    (u) =>
      !q ||
      `${u.name} ${u.email} ${u.role} ${u.centreId?.name || ''}`
        .toLowerCase()
        .includes(q)
  );
  const recentCollections = collections.slice(0, 5);
  const completedCount = collections.filter(
    (c) => c.status !== 'cancelled'
  ).length;
  const cancelledCount = collections.filter(
    (c) => c.status === 'cancelled'
  ).length;

  return (
    <div className="space-y-6">
      <ViewHead
        title="System Overview"
        sub="Monitor system-wide waste segregation, centres, users, and coin rules."
      >
        <Link
          href="/admin/centres"
          className="fy-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-transform hover:-translate-y-0.5"
        >
          <Building2 className="h-4 w-4" />
          Manage Centres
        </Link>
      </ViewHead>

      <ErrorBanner message={error} />
      {message ? (
        <div className="rounded-2xl bg-[var(--fy-soft)] px-4 py-3 text-sm font-medium text-[var(--fy-text)] ring-1 ring-current/20">
          {message}
        </div>
      ) : null}

      {/* Fernly Grid */}
      <div className="fy-grid">
        <StatCard
          area="s1"
          hero
          title="Coins Distributed"
          value={m.totalCoinsDistributed ?? 0}
          note="Total Green Coins issued"
        />
        <StatCard
          area="s2"
          title="Registered Citizens"
          value={m.totalCitizens ?? 0}
          note={`${m.totalOperators ?? 0} operators active`}
        />
        <StatCard
          area="s3"
          title="Collection Centres"
          value={m.totalCentres ?? 0}
          note="Manage centres & operators"
          href="/admin/centres"
        />
        <StatCard
          area="s4"
          title="Completed Drops"
          value={m.totalCompletedCollections ?? 0}
          note="Verified waste collections"
        />

        <BarsCard
          collections={collections}
          title="System Weekly Collections"
          area="an"
        />

        <Card area="re" className="flex flex-col" label="Current coin rates">
          <CardTitle>Active Coin Rates</CardTitle>
          <div className="mt-4 space-y-2 text-sm">
            <p className="flex justify-between">
              <span className="text-muted-foreground">Plastic</span>
              <strong className="text-foreground">{rules.plasticRate} / kg</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-muted-foreground">Metal</span>
              <strong className="text-foreground">{rules.metalRate} / kg</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-muted-foreground">General</span>
              <strong className="text-foreground">{rules.generalRate} / kg</strong>
            </p>
          </div>
          <Link
            href="/admin/centres"
            className="fy-primary mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-medium"
          >
            <Building2 className="h-4 w-4" />
            Open Centres
          </Link>
        </Card>

        <div className="fy-side">
          <Card area="pr" className="fy-grow flex flex-col" label="User directory">
            <CardTitle>Recent Users ({users.length})</CardTitle>
            <ul className="fy-scroll mt-4 grid max-h-[240px] gap-3 overflow-y-auto pr-1">
              {filteredUsers.slice(0, 6).map((u, i) => (
                <motion.li
                  key={u._id}
                  custom={i}
                  variants={rowV}
                  initial="hidden"
                  animate="show"
                  className="flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      <Highlight text={u.name} q={searchQuery} />
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      <Highlight text={u.email} q={searchQuery} />
                    </p>
                  </div>
                  <span className="rounded-md bg-[var(--fy-soft)] px-2 py-0.5 text-[11px] font-semibold capitalize text-[var(--fy-text)]">
                    {u.role}
                  </span>
                </motion.li>
              ))}
            </ul>
          </Card>

          <section
            style={{ gridArea: 'tr' }}
            aria-label="Total waste collected"
            className="fy-swirl flex min-h-[190px] flex-col rounded-[20px] p-5 shadow-[var(--fy-shadow)]"
          >
            <h2 className="text-[17px] font-medium tracking-[-0.02em]">
              Total Waste Recycled
            </h2>
            <p className="mt-auto pt-3 text-[38px] font-semibold leading-none tracking-[-0.03em]">
              {m.totalWasteCollected ?? 0}
              <span className="ml-1.5 text-sm font-normal text-[#b9d4c3]">
                kg
              </span>
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-[#b9d4c3]">
              <Coins className="h-3.5 w-3.5" />
              {m.totalOperators ?? 0} operators assigned
            </p>
          </section>
        </div>

        <Card area="tm" label="Recent system collections">
          <CardTitle>Recent System Collections</CardTitle>
          {recentCollections.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No collections yet"
                description="Collections logged by operators will appear here."
              />
            </div>
          ) : (
            <ul className="mt-4 grid gap-3">
              {recentCollections.map((col, i) => (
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
                      {col.userId?.name || 'Citizen'} &bull;{' '}
                      <span className="text-muted-foreground">
                        {col.centreId?.name || 'Centre'}
                      </span>
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      Operator: {col.operatorId?.name || 'Operator'} ·{' '}
                      {col.totalWeight} kg
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(col.createdAt).toLocaleDateString()}
                  </span>
                </motion.li>
              ))}
            </ul>
          )}
        </Card>

        <Card area="pg" className="flex flex-col" label="System completion share">
          <CardTitle>Collection Status Share</CardTitle>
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

      {/* Reward Rates Configuration (Preserved) */}
      <Card label="Manage Green Coin Reward Rates">
        <form onSubmit={handleRatesSubmit}>
          <CardTitle>Manage Green Coin Reward Rates (Coins per kg)</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Updates take effect immediately for all new waste collections.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="plasticRate"
                className="block text-sm font-medium text-foreground"
              >
                Plastic Rate (coins/kg)
              </label>
              <input
                id="plasticRate"
                type="number"
                min="0"
                step="0.5"
                required
                value={ratesForm.plasticRate}
                onChange={(e) =>
                  setRatesForm({ ...ratesForm, plasticRate: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-[var(--fy-700)]"
              />
            </div>
            <div>
              <label
                htmlFor="metalRate"
                className="block text-sm font-medium text-foreground"
              >
                Metal Rate (coins/kg)
              </label>
              <input
                id="metalRate"
                type="number"
                min="0"
                step="0.5"
                required
                value={ratesForm.metalRate}
                onChange={(e) =>
                  setRatesForm({ ...ratesForm, metalRate: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-[var(--fy-700)]"
              />
            </div>
            <div>
              <label
                htmlFor="generalRate"
                className="block text-sm font-medium text-foreground"
              >
                General Waste Rate (coins/kg)
              </label>
              <input
                id="generalRate"
                type="number"
                min="0"
                step="0.5"
                required
                value={ratesForm.generalRate}
                onChange={(e) =>
                  setRatesForm({ ...ratesForm, generalRate: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-[var(--fy-700)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingRates}
            className="fy-primary mt-4 rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {savingRates ? 'Saving...' : 'Update Reward Rates'}
          </button>
        </form>
      </Card>

      {/* Registered Users Table */}
      <Card label="Registered users directory">
        <CardTitle>Registered Users ({filteredUsers.length})</CardTitle>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Assigned Centre</th>
                <th className="py-2.5">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredUsers.map((u) => (
                <tr key={u._id}>
                  <td className="py-2.5 pr-4 font-medium text-foreground">
                    <Highlight text={u.name} q={searchQuery} />
                  </td>
                  <td className="py-2.5 pr-4 text-muted-foreground">
                    <Highlight text={u.email} q={searchQuery} />
                  </td>
                  <td className="py-2.5 pr-4">
                    <span className="rounded-full bg-[var(--fy-soft)] px-2.5 py-0.5 text-xs font-semibold capitalize text-[var(--fy-text)]">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-muted-foreground">
                    {u.centreId?.name || '—'}
                  </td>
                  <td className="py-2.5 text-muted-foreground">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Read-only System Collections Board */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">
          All Collections Board (Read-only)
        </h2>
        <ReadOnlyCollectionBoard
          collections={collections}
          searchQuery={searchQuery}
          showCitizen={true}
          showCentre={true}
        />
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <AuthGuard allowedRoles={ADMIN_ROLES}>
      {({ user }) => (
        <DashboardShell
          user={user}
          title="Overview & Rates"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search users or collections..."
        >
          <AdminDashboardContent searchQuery={searchQuery} />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
