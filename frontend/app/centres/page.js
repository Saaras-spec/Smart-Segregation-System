'use client';

import { useEffect, useState } from 'react';
import { Clock, MapPin, Phone } from 'lucide-react';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
import {
  Card,
  EmptyState,
  ErrorBanner,
  Highlight,
  LoadingSkeleton,
  ViewHead,
} from '../../components/ui/DashboardWidgets';
import { apiRequest } from '../../lib/api';
import { getToken } from '../../lib/auth';

const CITIZEN_ROLES = ['citizen'];

function CentresContent({ searchQuery }) {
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

  if (loading) return <LoadingSkeleton label="Loading collection centres..." />;
  if (error) return <ErrorBanner message={error} />;

  const q = searchQuery.trim().toLowerCase();
  const filtered = centres.filter(
    (c) =>
      !q ||
      `${c.name} ${c.address} ${c.operatingHours}`.toLowerCase().includes(q)
  );

  return (
    <>
      <ViewHead
        title="Collection Centres"
        sub="Visit any active community centre to drop off segregated waste."
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No active collection centres found"
          description={
            centres.length === 0
              ? 'Please check back later once an operator registers a centre.'
              : 'Try clearing your search filter.'
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((centre) => (
            <Card key={centre._id} lift className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-[17px] font-semibold text-foreground">
                    <Highlight text={centre.name} q={searchQuery} />
                  </h2>
                  <span className="shrink-0 rounded-full bg-[var(--fy-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--fy-text)]">
                    Active
                  </span>
                </div>
                <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                  <MapPin className="mt-0.5 h-4 w-4 flex-none text-[var(--fy-mark)]" />
                  <span>
                    <Highlight text={centre.address} q={searchQuery} />
                  </span>
                </p>
              </div>

              <div className="mt-4 space-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
                <p className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-[var(--fy-mark)]" />
                  <span>
                    <strong className="text-foreground">Hours:</strong>{' '}
                    {centre.operatingHours}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[var(--fy-mark)]" />
                  <span>
                    <strong className="text-foreground">Contact:</strong>{' '}
                    {centre.contactNumber}
                  </span>
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export default function CitizenCentresPage() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <AuthGuard allowedRoles={CITIZEN_ROLES}>
      {({ user }) => (
        <DashboardShell
          user={user}
          title="Collection Centres"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search centres by name or address..."
        >
          <CentresContent searchQuery={searchQuery} />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
