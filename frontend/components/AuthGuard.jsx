'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '../lib/api';
import {
  clearAuthSession,
  getDashboardPathForRole,
  getToken,
  setAuthSession,
} from '../lib/auth';

/**
 * Protects client-side dashboard routes by verifying the JWT with GET /api/auth/me
 * and enforcing allowedRoles. Redirects unauthorized users cleanly.
 */
export default function AuthGuard({ allowedRoles, children }) {
  const router = useRouter();
  const [state, setState] = useState({ loading: true, user: null, wallet: null });
  const allowedRolesKey = Array.isArray(allowedRoles) ? allowedRoles.join(',') : '';

  useEffect(() => {
    let active = true;
    const token = getToken();

    if (!token) {
      router.replace('/login');
      return;
    }

    apiRequest('/auth/me', { token })
      .then((res) => {
        if (!active) return;
        const user = res.user;
        setAuthSession(token, user);

        const roles = allowedRolesKey ? allowedRolesKey.split(',') : null;
        if (roles && !roles.includes(user.role)) {
          router.replace(getDashboardPathForRole(user.role));
          return;
        }

        setState({ loading: false, user, wallet: res.wallet || null });
      })
      .catch(() => {
        if (!active) return;
        clearAuthSession();
        router.replace('/login');
      });

    return () => {
      active = false;
    };
  }, [allowedRolesKey, router]);

  if (state.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
          <span className="text-sm font-medium text-slate-700">
            Verifying your session...
          </span>
        </div>
      </div>
    );
  }

  return typeof children === 'function'
    ? children({ user: state.user, wallet: state.wallet })
    : children;
}
