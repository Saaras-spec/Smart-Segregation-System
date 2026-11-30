'use client';

import { useEffect, useState } from 'react';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
import { apiRequest } from '../../lib/api';
import { getToken } from '../../lib/auth';

const CITIZEN_ROLES = ['citizen'];

function RewardsContent({ wallet }) {
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getToken();
    apiRequest('/rewards', { token })
      .then((res) => setRewards(res.rewards || []))
      .catch((err) => setError(err.message || 'Failed to load rewards'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Loading rewards catalogue...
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

  const currentBalance = wallet?.balance ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Eco Rewards Catalogue
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Browse available rewards you can work toward with your Green Coins.
            (Catalogue preview — redemption is planned for Phase 3.)
          </p>
        </div>
        <div className="rounded-xl bg-emerald-50 px-4 py-2 text-right">
          <p className="text-xs font-medium text-emerald-700">Your Balance</p>
          <p className="text-xl font-bold text-emerald-700">
            {currentBalance} Coins
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rewards.map((reward) => {
          const canAfford = currentBalance >= reward.requiredCoins;
          return (
            <div
              key={reward._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {reward.name}
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {reward.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-base font-bold text-emerald-700">
                  {reward.requiredCoins} Green Coins
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    canAfford
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {canAfford
                    ? 'Eligible'
                    : `Need ${reward.requiredCoins - currentBalance} more`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function RewardsCataloguePage() {
  return (
    <AuthGuard allowedRoles={CITIZEN_ROLES}>
      {({ user, wallet }) => (
        <DashboardShell user={user} title="Rewards Catalogue">
          <RewardsContent wallet={wallet} />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
