'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
import { apiRequest } from '../../lib/api';
import { getToken } from '../../lib/auth';

const CITIZEN_ROLES = ['citizen'];

function CitizenDashboardContent({ user }) {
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

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Loading your dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const wallet = data?.wallet || { balance: 0, totalEarned: 0 };
  const recentCollections = data?.recentCollections || [];
  const activeCentres = data?.activeCentres || [];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          Welcome back, {user.name}!
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Bring segregated Plastic, Metal, and General Waste to any registered
          collection centre to earn Green Coins.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Current Green Coins
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">
            {wallet.balance}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Waste Submitted
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {data?.totalWasteSubmitted ?? 0} kg
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Completed Collections
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {data?.completedCollections ?? 0}
          </p>
        </div>
      </div>

      {/* Recent Collection History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">
            Recent Collection History
          </h3>
          <Link
            href="/collections"
            className="text-sm font-medium text-emerald-600 hover:underline"
          >
            View all
          </Link>
        </div>

        {recentCollections.length === 0 ? (
          <p className="text-sm text-slate-600">
            No collections recorded yet. Visit a collection centre to get
            started!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Centre</th>
                  <th className="py-2.5 pr-4">Total Weight</th>
                  <th className="py-2.5">Coins Earned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentCollections.map((col) => (
                  <tr key={col._id}>
                    <td className="py-2.5 pr-4 text-slate-600">
                      {new Date(col.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-slate-900">
                      {col.centreId?.name || 'Collection Centre'}
                    </td>
                    <td className="py-2.5 pr-4">{col.totalWeight} kg</td>
                    <td className="py-2.5 font-semibold text-emerald-700">
                      +{col.totalCoins}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Available Collection Centres */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">
            Available Collection Centres
          </h3>
          <Link
            href="/centres"
            className="text-sm font-medium text-emerald-600 hover:underline"
          >
            Browse all
          </Link>
        </div>

        {activeCentres.length === 0 ? (
          <p className="text-sm text-slate-600">
            No active collection centres available yet.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeCentres.map((c) => (
              <div
                key={c._id}
                className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4"
              >
                <p className="font-semibold text-slate-900">{c.name}</p>
                <p className="mt-1 text-xs text-slate-600">{c.address}</p>
                <p className="mt-1 text-xs text-emerald-700">
                  {c.operatingHours}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CitizenDashboardPage() {
  return (
    <AuthGuard allowedRoles={CITIZEN_ROLES}>
      {({ user }) => (
        <DashboardShell user={user} title="Citizen Dashboard">
          <CitizenDashboardContent user={user} />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
