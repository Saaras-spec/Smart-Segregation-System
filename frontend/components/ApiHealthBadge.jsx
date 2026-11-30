'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

/**
 * Client Component that checks the Express /api/health endpoint
 * to confirm frontend-backend communication is working.
 */
export default function ApiHealthBadge() {
  const [status, setStatus] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    let active = true;

    apiRequest('/health')
      .then((data) => {
        if (active) setStatus({ loading: false, data, error: null });
      })
      .catch((err) => {
        if (active) setStatus({ loading: false, data: null, error: err.message });
      });

    return () => {
      active = false;
    };
  }, []);

  if (status.loading) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm text-slate-600 shadow-sm">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-amber-400" />
        Checking backend connection...
      </div>
    );
  }

  if (status.error) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-sm text-red-700">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
        Backend offline ({status.error})
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm text-emerald-800">
      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
      Backend connected &bull; DB: {status.data?.database || 'unknown'}
    </div>
  );
}
