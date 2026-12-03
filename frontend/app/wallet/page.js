'use client';

import { useEffect, useState } from 'react';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
import {
  Card,
  CardTitle,
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
  StatCard,
  ViewHead,
} from '../../components/ui/DashboardWidgets';
import { apiRequest } from '../../lib/api';
import { getToken } from '../../lib/auth';

const CITIZEN_ROLES = ['citizen'];

function WalletContent() {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getToken();
    apiRequest('/wallet/my', { token })
      .then((res) => {
        setWallet(res.wallet);
        setTransactions(res.transactions || []);
      })
      .catch((err) => setError(err.message || 'Failed to load wallet'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton label="Loading wallet..." />;
  if (error) return <ErrorBanner message={error} />;

  return (
    <div className="space-y-6">
      <ViewHead
        title="Green Coins Wallet"
        sub="Review your current coin balance and transaction ledger."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          hero
          title="Current Balance"
          value={wallet?.balance ?? 0}
          note="Available Green Coins"
        />
        <StatCard
          title="Total Earned"
          value={wallet?.totalEarned ?? 0}
          note="Credited from drop-offs"
        />
        <StatCard
          title="Total Redeemed"
          value={wallet?.totalRedeemed ?? 0}
          note="Spent on eco rewards"
        />
      </div>

      <Card label="Transaction history">
        <CardTitle>Transaction History</CardTitle>

        {transactions.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No transactions yet"
              description="Your Green Coin earnings will appear here once an operator logs a collection."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Type</th>
                  <th className="py-2.5 pr-4">Description</th>
                  <th className="py-2.5 pr-4">Collection ID</th>
                  <th className="py-2.5">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions.map((tx) => {
                  const isRedeem = tx.type === 'redeem';
                  return (
                    <tr key={tx._id}>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {new Date(tx.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            isRedeem
                              ? 'bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]'
                              : 'bg-[var(--fy-soft)] text-[var(--fy-text)]'
                          }`}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-foreground">
                        {tx.description}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                        {tx.collectionId
                          ? String(tx.collectionId).slice(-8)
                          : '—'}
                      </td>
                      <td
                        className={`py-3 font-semibold ${
                          isRedeem
                            ? 'text-[var(--fy-amber)]'
                            : 'text-[var(--fy-text)]'
                        }`}
                      >
                        {isRedeem ? `-${tx.amount}` : `+${tx.amount}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function CitizenWalletPage() {
  return (
    <AuthGuard allowedRoles={CITIZEN_ROLES}>
      {({ user }) => (
        <DashboardShell user={user} title="Wallet">
          <WalletContent />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
