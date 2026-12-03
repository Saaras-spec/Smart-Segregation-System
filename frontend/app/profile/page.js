'use client';

import { useEffect, useState } from 'react';
import { Check, Moon, Palette, Sun } from 'lucide-react';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
import { Card, CardTitle, ViewHead } from '../../components/ui/DashboardWidgets';
import {
  ACCENTS,
  DEFAULT_ACCENT,
  getStoredAccent,
  getStoredTheme,
  setStoredAccent,
  setStoredTheme,
} from '../../lib/theme';

const CITIZEN_ROLES = ['citizen'];

function ProfileContent({ user }) {
  const [theme, setTheme] = useState('light');
  const [accent, setAccent] = useState(DEFAULT_ACCENT);

  useEffect(() => {
    setTheme(getStoredTheme());
    setAccent(getStoredAccent());
  }, []);

  const handleTheme = (next) => {
    setTheme(next);
    setStoredTheme(next);
  };

  const handleAccent = (hex) => {
    setAccent(hex);
    setStoredAccent(hex);
  };

  return (
    <div className="space-y-6">
      <ViewHead
        title="Profile & Appearance"
        sub="Your account details and dashboard display preferences."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card label="Account details">
          <CardTitle>Account Details</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Share your Email or User ID with a collection centre operator when
            submitting segregated waste.
          </p>

          <dl className="mt-5 divide-y divide-border text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-muted-foreground">Full Name</dt>
              <dd className="font-semibold text-foreground">{user.name}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-muted-foreground">Email Address</dt>
              <dd className="text-foreground">{user.email}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-muted-foreground">Citizen User ID</dt>
              <dd className="font-mono text-xs text-muted-foreground">{user.id}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-muted-foreground">Role</dt>
              <dd className="font-semibold capitalize text-[var(--fy-text)]">
                {user.role}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-muted-foreground">Member Since</dt>
              <dd className="text-muted-foreground">
                {user.createdAt
                  ? new Date(user.createdAt).toLocaleDateString()
                  : '—'}
              </dd>
            </div>
          </dl>
        </Card>

        <Card label="Appearance settings">
          <CardTitle>Appearance</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Customize theme mode and accent color for your workspace.
          </p>

          <div className="mt-5 space-y-6">
            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Theme Mode
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleTheme('light')}
                  className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${
                    theme === 'light'
                      ? 'fy-primary text-[#f2f8f4]'
                      : 'bg-muted text-foreground hover:bg-[var(--fy-soft)]'
                  }`}
                >
                  <Sun className="h-4 w-4" />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => handleTheme('dark')}
                  className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${
                    theme === 'dark'
                      ? 'fy-primary text-[#f2f8f4]'
                      : 'bg-muted text-foreground hover:bg-[var(--fy-soft)]'
                  }`}
                >
                  <Moon className="h-4 w-4" />
                  Dark
                </button>
              </div>
            </div>

            <div>
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Palette className="h-3.5 w-3.5" />
                Accent Color
              </p>
              <div className="flex flex-wrap gap-2.5">
                {ACCENTS.map((item) => {
                  const selected = accent === item.hex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleAccent(item.hex)}
                      aria-label={item.label}
                      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                        selected
                          ? 'bg-[var(--fy-soft)] text-[var(--fy-text)] ring-2 ring-[var(--fy-700)]'
                          : 'bg-muted text-foreground hover:bg-[var(--fy-soft)]'
                      }`}
                    >
                      <span
                        className="grid h-4 w-4 place-items-center rounded-full text-white"
                        style={{ backgroundColor: item.hex }}
                      >
                        {selected ? <Check className="h-2.5 w-2.5" /> : null}
                      </span>
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function CitizenProfilePage() {
  return (
    <AuthGuard allowedRoles={CITIZEN_ROLES}>
      {({ user }) => (
        <DashboardShell user={user} title="Profile">
          <ProfileContent user={user} />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
