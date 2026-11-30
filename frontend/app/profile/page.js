'use client';

import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';

const CITIZEN_ROLES = ['citizen'];

export default function CitizenProfilePage() {
  return (
    <AuthGuard allowedRoles={CITIZEN_ROLES}>
      {({ user }) => (
        <DashboardShell user={user} title="My Profile">
          <div className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              Account Details
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Share your Email or User ID with a collection centre operator when
              submitting segregated waste.
            </p>

            <dl className="mt-6 divide-y divide-slate-100 text-sm">
              <div className="flex justify-between py-3">
                <dt className="font-medium text-slate-500">Full Name</dt>
                <dd className="font-semibold text-slate-900">{user.name}</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="font-medium text-slate-500">Email Address</dt>
                <dd className="text-slate-900">{user.email}</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="font-medium text-slate-500">Citizen User ID</dt>
                <dd className="font-mono text-xs text-slate-700">{user.id}</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="font-medium text-slate-500">Role</dt>
                <dd className="capitalize text-emerald-700">{user.role}</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="font-medium text-slate-500">Member Since</dt>
                <dd className="text-slate-700">
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : '—'}
                </dd>
              </div>
            </dl>
          </div>
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
