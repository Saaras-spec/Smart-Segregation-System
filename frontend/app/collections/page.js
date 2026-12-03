'use client';

import { useEffect, useState } from 'react';
import AuthGuard from '../../components/AuthGuard';
import DashboardShell from '../../components/DashboardShell';
import {
  EmptyState,
  ErrorBanner,
  LoadingSkeleton,
  ReadOnlyCollectionBoard,
  ViewHead,
} from '../../components/ui/DashboardWidgets';
import { apiRequest } from '../../lib/api';
import { getToken } from '../../lib/auth';

const CITIZEN_ROLES = ['citizen'];

function CollectionsContent({ searchQuery }) {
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

  if (loading) return <LoadingSkeleton label="Loading collection history..." />;
  if (error) return <ErrorBanner message={error} />;

  return (
    <>
      <ViewHead
        title={`My Collections (${collections.length})`}
        sub="Read-only board of your waste drop-offs grouped by status."
      />

      {collections.length === 0 ? (
        <EmptyState
          title="No collections yet"
          description="You have no recorded waste collections yet. Visit any active centre to earn Green Coins."
        />
      ) : (
        <ReadOnlyCollectionBoard
          collections={collections}
          searchQuery={searchQuery}
          showCitizen={false}
          showCentre={true}
        />
      )}
    </>
  );
}

export default function CitizenCollectionsPage() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <AuthGuard allowedRoles={CITIZEN_ROLES}>
      {({ user }) => (
        <DashboardShell
          user={user}
          title="My Collections"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search by centre or status..."
        >
          <CollectionsContent searchQuery={searchQuery} />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
