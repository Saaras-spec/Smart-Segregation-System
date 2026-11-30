'use client';

import { useEffect, useState } from 'react';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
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

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Loading wallet...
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

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Current Green Coins Balance
          </p>
          <p className="mt-2 text-4xl font-bold text-emerald-600">
            {wallet?.balance ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Coins Earned
          </p>
          <p className="mt-2 text-4xl font-bold text-slate-900">
            {wallet?.totalEarned ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Coins Redeemed
          </p>
          <p className="mt-2 text-4xl font-bold text-slate-900">
            {wallet?.totalRedeemed ?? 0}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Transaction History
        </h2>

        {transactions.length === 0 ? (
          <p className="text-sm text-slate-600">
            No transactions yet. Your Green Coin earnings will appear here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Type</th>
                  <th className="py-2.5 pr-4">Description</th>
                  <th className="py-2.5 pr-4">Collection ID</th>
                  <th className="py-2.5">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => {
                  const isRedeem = tx.type === 'redeem';
                  return (
                    <tr key={tx._id}>
                      <td className="py-2.5 pr-4 text-slate-600">
                        {new Date(tx.createdAt).toLocaleString()}
                      </td>
                      <td className="py-2.5 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                            isRedeem
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-slate-800">
                        {tx.description}
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-xs text-slate-500">
                        {tx.collectionId ? String(tx.collectionId).slice(-8) : '—'}
                      </td>
                      <td
                        className={`py-2.5 font-semibold ${
                          isRedeem ? 'text-amber-700' : 'text-emerald-700'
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
      </div>
    </div>
  );
}

export default function CitizenWalletPage() {
  return (
    <AuthGuard allowedRoles={CITIZEN_ROLES}>
      {({ user }) => (
        <DashboardShell user={user} title="My Green Coins Wallet">
          <WalletContent />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
