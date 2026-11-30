'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
import PhotoViewButton from '../../components/PhotoViewButton';
import { apiRequest } from '../../lib/api';
import { getToken } from '../../lib/auth';

const ADMIN_ROLES = ['admin'];

function AdminDashboardContent() {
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

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Loading admin dashboard...
      </div>
    );
  }

  const m = overview?.metrics || {};
  const users = overview?.users || [];

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      {/* System Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Registered Citizens
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {m.totalCitizens ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total Operators</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {m.totalOperators ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Collection Centres
            </p>
            <Link
              href="/admin/centres"
              className="text-xs font-medium text-emerald-600 hover:underline"
            >
              Manage
            </Link>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {m.totalCentres ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Completed Collections
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {m.totalCompletedCollections ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Waste Collected
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {m.totalWasteCollected ?? 0} kg
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Green Coins Distributed
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">
            {m.totalCoinsDistributed ?? 0}
          </p>
        </div>
      </div>

      {/* Reward Rates Configuration */}
      <form
        onSubmit={handleRatesSubmit}
        className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-slate-900">
          Manage Green Coin Reward Rates (Coins per kg)
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Updates take effect immediately for all new waste collections.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="plasticRate"
              className="block text-sm font-medium text-slate-700"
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
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="metalRate"
              className="block text-sm font-medium text-slate-700"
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
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="generalRate"
              className="block text-sm font-medium text-slate-700"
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
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingRates}
          className="mt-4 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {savingRates ? 'Saving...' : 'Update Reward Rates'}
        </button>
      </form>

      {/* Registered Users */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Registered Users ({users.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Assigned Centre</th>
                <th className="py-2.5">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-2.5 pr-4 font-medium text-slate-900">
                    {u.name}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-600">{u.email}</td>
                  <td className="py-2.5 pr-4">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-slate-600">
                    {u.centreId?.name || '—'}
                  </td>
                  <td className="py-2.5 text-slate-500">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* All Collection Records */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          All Collection Records ({collections.length})
        </h2>
        {collections.length === 0 ? (
          <p className="text-sm text-slate-600">No collections recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">ID</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Citizen</th>
                  <th className="py-2.5 pr-4">Centre</th>
                  <th className="py-2.5 pr-4">Operator</th>
                  <th className="py-2.5 pr-4">Total kg</th>
                  <th className="py-2.5 pr-4">Coins</th>
                  <th className="py-2.5">Photo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {collections.map((c) => (
                  <tr key={c._id}>
                    <td className="py-2.5 pr-4 font-mono text-xs text-slate-500">
                      {String(c._id).slice(-8)}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-slate-900">
                      {c.userId?.name || 'Citizen'}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600">
                      {c.centreId?.name || '—'}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600">
                      {c.operatorId?.name || '—'}
                    </td>
                    <td className="py-2.5 pr-4">{c.totalWeight} kg</td>
                    <td className="py-2.5 pr-4 font-semibold text-emerald-700">
                      +{c.totalCoins}
                    </td>
                    <td className="py-2.5">
                      {c.imageUrl ? (
                        <PhotoViewButton imageUrl={c.imageUrl} />
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <AuthGuard allowedRoles={ADMIN_ROLES}>
      {({ user }) => (
        <DashboardShell user={user} title="Admin Dashboard">
          <AdminDashboardContent />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
