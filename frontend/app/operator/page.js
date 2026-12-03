'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Plus, Recycle } from 'lucide-react';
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

const OPERATOR_ROLES = ['operator'];
const round2 = (n) => Math.round(n * 100) / 100;

function OperatorContent({ user, searchQuery: headerSearch }) {
  const [stats, setStats] = useState({
    todayCount: 0,
    todayWeight: 0,
    collections: [],
    total: 0,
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
  const [citizenQuery, setCitizenQuery] = useState('');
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
        total: opData.pagination?.total ?? (opData.collections || []).length,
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
    if (!citizenQuery.trim()) return;
    setSearching(true);
    setError('');

    try {
      const token = getToken();
      const res = await apiRequest(
        `/collections/search-citizen?q=${encodeURIComponent(citizenQuery.trim())}`,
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
      setCitizenQuery('');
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

  if (loading) return <LoadingSkeleton label="Loading operator dashboard..." />;

  const centre = user.centreId;
  const completedCount = stats.collections.filter(
    (c) => c.status !== 'cancelled'
  ).length;
  const cancelledCount = stats.collections.filter(
    (c) => c.status === 'cancelled'
  ).length;

  const q = headerSearch.trim().toLowerCase();
  const recentFiltered = stats.collections
    .filter(
      (col) =>
        !q ||
        `${col.userId?.name || ''} ${col.userId?.email || ''} ${col.status}`
          .toLowerCase()
          .includes(q)
    )
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <ViewHead
        title="Operator Dashboard"
        sub="Log segregated waste collections and credit citizen Green Coins."
      >
        <button
          type="button"
          disabled={!centre || !centre.isActive}
          onClick={() => setShowForm((prev) => !prev)}
          className="fy-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {showForm ? 'Close Collection Form' : 'New Collection'}
        </button>
      </ViewHead>

      <ErrorBanner message={error} />
      {successMsg ? (
        <div className="rounded-2xl bg-[var(--fy-soft)] px-4 py-3 text-sm font-medium text-[var(--fy-text)] ring-1 ring-current/20">
          {successMsg}
        </div>
      ) : null}

      {/* New Collection Form (Preserved with Photo Upload & Live Preview) */}
      {showForm && centre && centre.isActive ? (
        <Card label="Record New Waste Collection" className="ring-1 ring-[var(--fy-700)]/30">
          <CardTitle>Record New Waste Collection</CardTitle>

          {/* Step 1: Search Citizen */}
          <form onSubmit={handleCitizenSearch} className="mt-4 flex flex-wrap gap-2">
            <input
              type="text"
              value={citizenQuery}
              onChange={(e) => setCitizenQuery(e.target.value)}
              placeholder="Search citizen by email or User ID..."
              className="min-w-[220px] flex-1 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-[var(--fy-700)]"
            />
            <button
              type="submit"
              disabled={searching}
              className="fy-primary rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {searching ? 'Searching...' : 'Find Citizen'}
            </button>
          </form>

          {searchResults.length > 0 ? (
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
                  className="flex w-full items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5 text-left text-sm hover:border-[var(--fy-700)] hover:bg-[var(--fy-soft)]"
                >
                  <span>
                    <strong className="text-foreground">{c.name}</strong> &bull;{' '}
                    <span className="text-muted-foreground">{c.email}</span>
                  </span>
                  <span className="text-xs font-semibold text-[var(--fy-text)]">
                    Select
                  </span>
                </button>
              ))}
            </div>
          ) : null}

          {selectedCitizen ? (
            <div className="mt-4 flex items-center justify-between rounded-xl bg-[var(--fy-soft)] px-4 py-3 text-sm text-[var(--fy-text)]">
              <div>
                <span className="font-semibold">
                  Selected Citizen: {selectedCitizen.name}
                </span>{' '}
                <span className="opacity-85">({selectedCitizen.email})</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCitizen(null)}
                className="text-xs font-semibold underline"
              >
                Change
              </button>
            </div>
          ) : null}

          {/* Step 2: Enter Weights + Photo Upload + Live Preview */}
          <form onSubmit={handleCollectionSubmit} className="mt-5 space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="plasticWeight"
                  className="block text-sm font-medium text-foreground"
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
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-[var(--fy-700)]"
                />
              </div>

              <div>
                <label
                  htmlFor="metalWeight"
                  className="block text-sm font-medium text-foreground"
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
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-[var(--fy-700)]"
                />
              </div>

              <div>
                <label
                  htmlFor="generalWeight"
                  className="block text-sm font-medium text-foreground"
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
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-[var(--fy-700)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="wastePhoto"
                className="block text-sm font-medium text-foreground"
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
                className="mt-1 block w-full text-sm text-muted-foreground file:mr-4 file:rounded-full file:border-0 file:bg-[var(--fy-soft)] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[var(--fy-text)]"
              />
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Waste preview"
                  className="mt-3 h-28 w-28 rounded-xl border border-border object-cover"
                />
              ) : null}
            </div>

            <div className="rounded-2xl bg-muted/60 p-4 text-sm">
              <p className="font-semibold text-foreground">
                Reward Calculation Preview
              </p>
              <div className="mt-2 space-y-1 text-muted-foreground">
                <p>
                  Plastic: {plasticVal} kg &times; {rates.plasticRate} coins ={' '}
                  <strong className="text-foreground">{plasticCoins} coins</strong>
                </p>
                <p>
                  Metal: {metalVal} kg &times; {rates.metalRate} coins ={' '}
                  <strong className="text-foreground">{metalCoins} coins</strong>
                </p>
                <p>
                  General: {generalVal} kg &times; {rates.generalRate} coins ={' '}
                  <strong className="text-foreground">{generalCoins} coins</strong>
                </p>
              </div>
              <p className="mt-3 border-t border-border pt-2 text-base font-bold text-[var(--fy-text)]">
                Total: {previewTotalCoins} Green Coins
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedCitizen}
              className="fy-primary rounded-full px-6 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Collection & Credit Coins'}
            </button>
          </form>
        </Card>
      ) : null}

      {/* Fernly Grid */}
      <div className="fy-grid">
        <StatCard
          area="s1"
          hero
          title="Collections Today"
          value={stats.todayCount}
          note="Logged today at centre"
        />
        <StatCard
          area="s2"
          title="Weight Today"
          value={stats.todayWeight}
          decimals={1}
          suffix=" kg"
          note="Segregated waste today"
        />
        <StatCard
          area="s3"
          title="Total Records"
          value={stats.total}
          note="All centre collections"
        />
        <StatCard
          area="s4"
          title="Cancelled"
          value={cancelledCount}
          note="In recent centre log"
        />

        <BarsCard
          collections={stats.collections}
          title="Centre Weekly Volume"
          area="an"
        />

        <Card area="re" className="flex flex-col" label="Assigned centre">
          <CardTitle>Assigned Centre</CardTitle>
          {centre ? (
            <>
              <div className="mt-4 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[var(--fy-mark)]" />
                <p className="text-[18px] font-semibold text-foreground">
                  {centre.name}
                </p>
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {centre.address} &bull; {centre.operatingHours}
              </p>
              {!centre.isActive ? (
                <p className="mt-2 rounded-lg bg-[var(--fy-amber-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--fy-amber)]">
                  Centre is currently inactive. Reactivate it in Collection Centres.
                </p>
              ) : null}
            </>
          ) : (
            <p className="mt-4 text-sm text-[var(--fy-amber)]">
              Not assigned to a centre yet. Assign yourself in Collection Centres.
            </p>
          )}
          <button
            type="button"
            disabled={!centre || !centre.isActive}
            onClick={() => setShowForm((p) => !p)}
            className="fy-primary mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-medium disabled:opacity-50"
          >
            <Recycle className="h-4 w-4" />
            {showForm ? 'Hide Form' : 'Record Collection'}
          </button>
        </Card>

        <div className="fy-side">
          <Card area="pr" className="fy-grow flex flex-col" label="Centre activity">
            <CardTitle>Recent Citizens</CardTitle>
            {recentFiltered.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                No recent collections match.
              </p>
            ) : (
              <ul className="fy-scroll mt-4 grid max-h-[240px] gap-3 overflow-y-auto pr-1">
                {recentFiltered.map((col, i) => (
                  <motion.li
                    key={col._id}
                    custom={i}
                    variants={rowV}
                    initial="hidden"
                    animate="show"
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        <Highlight
                          text={col.userId?.name || 'Citizen'}
                          q={headerSearch}
                        />
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {col.totalWeight} kg · +{col.totalCoins} Coins
                      </p>
                    </div>
                    <span className="rounded-md bg-[var(--fy-soft)] px-2 py-0.5 text-[11px] font-semibold capitalize text-[var(--fy-text)]">
                      {col.status}
                    </span>
                  </motion.li>
                ))}
              </ul>
            )}
          </Card>

          <section
            style={{ gridArea: 'tr' }}
            aria-label="Live reward rates"
            className="fy-swirl flex min-h-[190px] flex-col rounded-[20px] p-5 shadow-[var(--fy-shadow)]"
          >
            <h2 className="text-[17px] font-medium tracking-[-0.02em]">
              Active Coin Rates
            </h2>
            <div className="mt-auto space-y-1.5 pt-3 text-sm text-[#d9ece0]">
              <p className="flex justify-between">
                <span>Plastic</span>
                <strong className="text-white">{rates.plasticRate} / kg</strong>
              </p>
              <p className="flex justify-between">
                <span>Metal</span>
                <strong className="text-white">{rates.metalRate} / kg</strong>
              </p>
              <p className="flex justify-between">
                <span>General</span>
                <strong className="text-white">{rates.generalRate} / kg</strong>
              </p>
            </div>
          </section>
        </div>

        <Card area="tm" label="Centre collections overview">
          <CardTitle>Latest Drops at Centre</CardTitle>
          {recentFiltered.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No collections yet"
                description="Use New Collection above to log a citizen's segregated waste."
              />
            </div>
          ) : (
            <ul className="mt-4 grid gap-3">
              {recentFiltered.map((col, i) => (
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
                        text={col.userId?.name || 'Citizen'}
                        q={headerSearch}
                      />
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {col.userId?.email} · {col.totalWeight} kg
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

        <Card area="pg" className="flex flex-col" label="Centre completion rate">
          <CardTitle>Centre Status Share</CardTitle>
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

      {/* Read-only Collections Board */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">
          Centre Collections Board (Read-only)
        </h2>
        <ReadOnlyCollectionBoard
          collections={stats.collections}
          searchQuery={headerSearch}
          showCitizen={true}
          showCentre={false}
        />
      </div>
    </div>
  );
}

export default function OperatorDashboardPage() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <AuthGuard allowedRoles={OPERATOR_ROLES}>
      {({ user }) => (
        <DashboardShell
          user={user}
          title="Operator Dashboard"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Filter centre collections..."
        >
          <OperatorContent user={user} searchQuery={searchQuery} />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
