'use client';

import { useEffect, useState } from 'react';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
import { apiRequest, BACKEND_ORIGIN } from '../../lib/api';
import { getToken } from '../../lib/auth';

const CITIZEN_ROLES = ['citizen'];

function CollectionsContent() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getToken();
    apiRequest('/collections/my', { token })
      .then((res) => setCollections(res.collections || []))
      .catch((err) => setError(err.message || 'Failed to load collections'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Loading collection history...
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
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">
        My Collection History ({collections.length})
      </h2>

      {collections.length === 0 ? (
        <p className="text-sm text-slate-600">
          You have no recorded waste collections yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Collection ID</th>
                <th className="py-2.5 pr-4">Centre</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Plastic</th>
                <th className="py-2.5 pr-4">Metal</th>
                <th className="py-2.5 pr-4">General</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5 pr-4">Coins</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Photo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {collections.map((col) => (
                <tr key={col._id}>
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-500">
                    {String(col._id).slice(-8)}
                  </td>
                  <td className="py-2.5 pr-4 font-medium text-slate-900">
                    {col.centreId?.name || 'Collection Centre'}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-600">
                    {new Date(col.createdAt).toLocaleDateString()}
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
                  <td className="py-2.5 pr-4">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium capitalize text-emerald-700">
                      {col.status}
                    </span>
                  </td>
                  <td className="py-2.5">
                    {col.imageUrl ? (
                      <a
                        href={`${BACKEND_ORIGIN}${col.imageUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-medium text-emerald-600 hover:underline"
                      >
                        View
                      </a>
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
  );
}

export default function CitizenCollectionsPage() {
  return (
    <AuthGuard allowedRoles={CITIZEN_ROLES}>
      {({ user }) => (
        <DashboardShell user={user} title="My Collection History">
          <CollectionsContent />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
