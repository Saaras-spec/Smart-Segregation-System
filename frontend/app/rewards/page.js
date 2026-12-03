'use client';

import { useEffect, useState } from 'react';
import { Gift } from 'lucide-react';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
import {
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
  ViewHead,
} from '../../components/ui/DashboardWidgets';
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

  if (loading) return <LoadingSkeleton label="Loading rewards catalogue..." />;
  if (error) return <ErrorBanner message={error} />;

  const currentBalance = wallet?.balance ?? 0;

  return (
    <div className="space-y-6">
      <ViewHead
        title="Eco Rewards Catalogue"
        sub="Browse available rewards you can work toward with your Green Coins."
      >
        <div className="rounded-full bg-[var(--fy-soft)] px-4 py-2 text-sm font-semibold text-[var(--fy-text)]">
          Balance: {currentBalance} Coins
        </div>
      </ViewHead>

      {rewards.length === 0 ? (
        <EmptyState
          title="No rewards available yet"
          description="Check back soon for eco-friendly rewards."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rewards.map((reward) => {
            const canAfford = currentBalance >= reward.requiredCoins;
            const pct = Math.min(
              100,
              Math.round((currentBalance / Math.max(1, reward.requiredCoins)) * 100)
            );
            return (
              <Card key={reward._id} lift className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--fy-soft)] text-[var(--fy-text)]">
                      <Gift className="h-5 w-5" />
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        canAfford
                          ? 'bg-[var(--fy-soft)] text-[var(--fy-text)]'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {canAfford
                        ? 'Eligible'
                        : `Need ${reward.requiredCoins - currentBalance} more`}
                    </span>
                  </div>
                  <h2 className="mt-4 text-[17px] font-semibold text-foreground">
                    {reward.name}
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {reward.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-border pt-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--fy-text)]">
                      {reward.requiredCoins} Green Coins
                    </span>
                    <span className="text-muted-foreground">{pct}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-[var(--fy-700)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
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
