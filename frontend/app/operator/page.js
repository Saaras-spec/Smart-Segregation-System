'use client';

import { useCallback, useEffect, useState } from 'react';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
import PhotoViewButton from '../../components/PhotoViewButton';
import { apiRequest } from '../../lib/api';
import { getToken } from '../../lib/auth';

const OPERATOR_ROLES = ['operator'];

const round2 = (n) => Math.round(n * 100) / 100;

function OperatorContent({ user }) {
  const [stats, setStats] = useState({
    todayCount: 0,
    todayWeight: 0,
    collections: [],
  });
  const [rates, setRates] = useState({
    plasticRate: 10,
    metalRate: 15,
    generalRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // New Collection Form state
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedCitizen, setSelectedCitizen] = useState(null);

  const [weights, setWeights] = useState({
    plasticWeight: '0',
    metalWeight: '0',
    generalWeight: '0',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const loadDashboard = useCallback(async () => {
    try {
      setError('');
      const token = getToken();
      const [opData, rateData] = await Promise.all([
        apiRequest('/collections/operator', { token }),
        apiRequest('/collections/rates', { token }),
      ]);
      setStats({
        todayCount: opData.todayCount || 0,
        todayWeight: opData.todayWeight || 0,
        collections: opData.collections || [],
      });
      if (rateData.rates) {
        setRates(rateData.rates);
      }
    } catch (err) {
      setError(err.message || 'Failed to load operator dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCitizenSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setError('');

    try {
      const token = getToken();
      const res = await apiRequest(
        `/collections/search-citizen?q=${encodeURIComponent(searchQuery.trim())}`,
        { token }
      );
      setSearchResults(res.citizens || []);
      if ((res.citizens || []).length === 0) {
        setError('No registered citizen found matching that email or ID.');
      }
    } catch (err) {
      setError(err.message || 'Citizen search failed');
    } finally {
      setSearching(false);
    }
  };

  const plasticVal = Math.max(0, Number(weights.plasticWeight) || 0);
  const metalVal = Math.max(0, Number(weights.metalWeight) || 0);
  const generalVal = Math.max(0, Number(weights.generalWeight) || 0);

  const plasticCoins = round2(plasticVal * rates.plasticRate);
  const metalCoins = round2(metalVal * rates.metalRate);
  const generalCoins = round2(generalVal * rates.generalRate);
  const previewTotalCoins = round2(plasticCoins + metalCoins + generalCoins);

  const handleCollectionSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCitizen) {
      setError('Please search and select a registered citizen first.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccessMsg('');

    try {
      const token = getToken();
      const key =
        idempotencyKey ||
        `col_${user.id}_${selectedCitizen._id}_${Date.now()}`;
      if (!idempotencyKey) {
        setIdempotencyKey(key);
      }

      const formData = new FormData();
      formData.append('citizenId', selectedCitizen._id);
      formData.append('plasticWeight', String(plasticVal));
      formData.append('metalWeight', String(metalVal));
      formData.append('generalWeight', String(generalVal));
      formData.append('idempotencyKey', key);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await apiRequest('/collections', {
        method: 'POST',
        token,
        body: formData,
      });

      setSuccessMsg(
        `${res.message} — ${selectedCitizen.name} earned ${res.collection.totalCoins} Green Coins.`
      );
      setSelectedCitizen(null);
      setIdempotencyKey('');
      setSearchQuery('');
      setSearchResults([]);
      setWeights({ plasticWeight: '0', metalWeight: '0', generalWeight: '0' });
      setImageFile(null);
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
      setImagePreview('');
      setShowForm(false);
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Failed to record collection');
    } finally {
      setSubmitting(false);
    }
  };

  const centre = user.centreId;

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {successMsg}
        </div>
      )}

      {/* Assigned Centre Banner + New Collection Button */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Assigned Collection Centre
          </p>
          {centre ? (
            <>
              <div className="mt-1 flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">
                  {centre.name}
                </h2>
                {!centre.isActive && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                    Inactive
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm text-slate-600">
                {centre.address} &bull; {centre.operatingHours}
              </p>
              {!centre.isActive && (
                <p className="mt-1 text-xs font-medium text-amber-700">
                  This collection centre is currently inactive. Ask an admin to
                  reactivate it before recording new collections.
                </p>
              )}
            </>
          ) : (
            <p className="mt-1 text-sm font-medium text-amber-700">
              You are not assigned to a collection centre yet. Ask an admin to
              assign you in Admin &rarr; Collection Centres.
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={!centre || !centre.isActive}
          onClick={() => setShowForm((prev) => !prev)}
          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {showForm ? 'Close Collection Form' : '+ New Collection'}
        </button>
      </div>

      {/* Today's Stats */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Today&apos;s Collections
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">
            {stats.todayCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Today&apos;s Total Waste Collected
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {stats.todayWeight} kg
          </p>
        </div>
      </div>

      {/* New Collection Form */}
      {showForm && centre && centre.isActive && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Record New Waste Collection
          </h3>

          {/* Step 1: Search Citizen */}
          <form
            onSubmit={handleCitizenSearch}
            className="mt-4 flex flex-wrap gap-2"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search citizen by email or User ID..."
              className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={searching}
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900 disabled:opacity-60"
            >
              {searching ? 'Searching...' : 'Find Citizen'}
            </button>
          </form>

          {searchResults.length > 0 && (
            <div className="mt-3 space-y-2">
              {searchResults.map((c) => (
                <button
                  key={c._id}
                  type="button"
                  onClick={() => {
                    setSelectedCitizen(c);
                    setIdempotencyKey(`col_${user.id}_${c._id}_${Date.now()}`);
                    setSearchResults([]);
                  }}
                  className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2 text-left text-sm hover:border-emerald-400 hover:bg-emerald-50"
                >
                  <span>
                    <strong className="text-slate-900">{c.name}</strong> &bull;{' '}
                    <span className="text-slate-600">{c.email}</span>
                  </span>
                  <span className="text-xs font-medium text-emerald-700">
                    Select
                  </span>
                </button>
              ))}
            </div>
          )}

          {selectedCitizen && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm">
              <div>
                <span className="font-semibold text-emerald-900">
                  Selected Citizen: {selectedCitizen.name}
                </span>{' '}
                <span className="text-emerald-700">
                  ({selectedCitizen.email})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCitizen(null)}
                className="text-xs font-medium text-emerald-800 hover:underline"
              >
                Change
              </button>
            </div>
          )}

          {/* Step 2: Enter Weights + Live Preview */}
          <form onSubmit={handleCollectionSubmit} className="mt-5 space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="plasticWeight"
                  className="block text-sm font-medium text-slate-700"
                >
                  Plastic Weight (kg)
                </label>
                <input
                  id="plasticWeight"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={weights.plasticWeight}
                  onChange={(e) =>
                    setWeights({ ...weights, plasticWeight: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="metalWeight"
                  className="block text-sm font-medium text-slate-700"
                >
                  Metal Weight (kg)
                </label>
                <input
                  id="metalWeight"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={weights.metalWeight}
                  onChange={(e) =>
                    setWeights({ ...weights, metalWeight: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="generalWeight"
                  className="block text-sm font-medium text-slate-700"
                >
                  General Waste (kg)
                </label>
                <input
                  id="generalWeight"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={weights.generalWeight}
                  onChange={(e) =>
                    setWeights({ ...weights, generalWeight: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Optional Waste Image Upload */}
            <div>
              <label
                htmlFor="wastePhoto"
                className="block text-sm font-medium text-slate-700"
              >
                Waste Photo (Optional — JPEG, PNG, WebP, max 5MB)
              </label>
              <input
                id="wastePhoto"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  if (imagePreview) {
                    URL.revokeObjectURL(imagePreview);
                  }
                  setImageFile(file);
                  setImagePreview(file ? URL.createObjectURL(file) : '');
                }}
                className="mt-1 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
              />
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Waste preview"
                  className="mt-3 h-28 w-28 rounded-lg border border-slate-200 object-cover"
                />
              )}
            </div>

            {/* Reward Preview */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="font-semibold text-slate-800">
                Reward Calculation Preview
              </p>
              <div className="mt-2 space-y-1 text-slate-600">
                <p>
                  Plastic: {plasticVal} kg &times; {rates.plasticRate} coins ={' '}
                  <strong className="text-slate-900">
                    {plasticCoins} coins
                  </strong>
                </p>
                <p>
                  Metal: {metalVal} kg &times; {rates.metalRate} coins ={' '}
                  <strong className="text-slate-900">{metalCoins} coins</strong>
                </p>
                <p>
                  General: {generalVal} kg &times; {rates.generalRate} coins ={' '}
                  <strong className="text-slate-900">
                    {generalCoins} coins
                  </strong>
                </p>
              </div>
              <p className="mt-3 border-t border-slate-200 pt-2 text-base font-bold text-emerald-700">
                Total: {previewTotalCoins} Green Coins
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedCitizen}
              className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Collection & Credit Coins'}
            </button>
          </form>
        </div>
      )}

      {/* Recent Collections Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-slate-900">
          Recent Collections at Your Centre
        </h3>

        {loading ? (
          <p className="text-sm text-slate-600">Loading records...</p>
        ) : stats.collections.length === 0 ? (
          <p className="text-sm text-slate-600">
            No collections recorded at this centre yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Citizen</th>
                  <th className="py-2.5 pr-4">Plastic</th>
                  <th className="py-2.5 pr-4">Metal</th>
                  <th className="py-2.5 pr-4">General</th>
                  <th className="py-2.5 pr-4">Total kg</th>
                  <th className="py-2.5 pr-4">Coins</th>
                  <th className="py-2.5">Photo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.collections.map((col) => (
                  <tr key={col._id}>
                    <td className="py-2.5 pr-4 text-slate-600">
                      {new Date(col.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-slate-900">
                      {col.userId?.name || 'Citizen'}
                    </td>
                    <td className="py-2.5 pr-4">{col.plasticWeight} kg</td>
                    <td className="py-2.5 pr-4">{col.metalWeight} kg</td>
                    <td className="py-2.5 pr-4">{col.generalWeight} kg</td>
                    <td className="py-2.5 pr-4 font-medium">
                      {col.totalWeight} kg
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-emerald-700">
                      +{col.totalCoins}
                    </td>
                    <td className="py-2.5">
                      {col.imageUrl ? (
                        <PhotoViewButton imageUrl={col.imageUrl} />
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

export default function OperatorDashboardPage() {
  return (
    <AuthGuard allowedRoles={OPERATOR_ROLES}>
      {({ user }) => (
        <DashboardShell user={user} title="Operator Dashboard">
          <OperatorContent user={user} />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
