'use client';

import { useEffect, useState } from 'react';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
import { apiRequest } from '../../lib/api';
import { getToken } from '../../lib/auth';

const CITIZEN_ROLES = ['citizen'];

function CentresContent() {
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getToken();
    apiRequest('/centres', { token })
      .then((res) => setCentres(res.centres || []))
      .catch((err) => setError(err.message || 'Failed to load centres'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Loading collection centres...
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

  if (centres.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="text-base font-semibold text-slate-900">
          No active collection centres yet
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Please check back later once an administrator registers a centre.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {centres.map((centre) => (
        <div
          key={centre._id}
          className="flex flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">
                {centre.name}
              </h2>
              <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                Active
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">{centre.address}</p>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <p>
              <span className="font-semibold text-slate-700">Hours:</span>{' '}
              {centre.operatingHours}
            </p>
            <p>
              <span className="font-semibold text-slate-700">Contact:</span>{' '}
              {centre.contactNumber}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CitizenCentresPage() {
  return (
    <AuthGuard allowedRoles={CITIZEN_ROLES}>
      {({ user }) => (
        <DashboardShell user={user} title="Available Collection Centres">
          <CentresContent />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
