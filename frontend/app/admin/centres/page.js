'use client';

import { useCallback, useEffect, useState } from 'react';
import AuthGuard from '../../../components/AuthGuard';
import DashboardShell from '../../../components/DashboardShell';
import {
  Card,
  CardTitle,
  EmptyState,
  ErrorBanner,
  Highlight,
  LoadingSkeleton,
  ViewHead,
} from '../../../components/ui/DashboardWidgets';
import { apiRequest } from '../../../lib/api';
import { getToken } from '../../../lib/auth';

const ADMIN_ROLES = ['operator'];

const EMPTY_FORM = {
  name: '',
  address: '',
  contactNumber: '',
  operatingHours: '',
};

function AdminCentresContent({ searchQuery }) {
  const [centres, setCentres] = useState([]);
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [selectedOperatorByCentre, setSelectedOperatorByCentre] = useState({});

  const loadData = useCallback(async () => {
    try {
      setError('');
      const token = getToken();
      const data = await apiRequest('/centres/admin', { token });
      setCentres(data.centres || []);
      setOperators(data.operators || []);
    } catch (err) {
      setError(err.message || 'Failed to load centres');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const token = getToken();
      if (editingId) {
        await apiRequest(`/centres/${editingId}`, {
          method: 'PUT',
          token,
          body: JSON.stringify(form),
        });
        setMessage('Collection centre updated successfully.');
      } else {
        await apiRequest('/centres', {
          method: 'POST',
          token,
          body: JSON.stringify(form),
        });
        setMessage('Collection centre added successfully.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to save centre');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (centre) => {
    setEditingId(centre._id);
    setForm({
      name: centre.name,
      address: centre.address,
      contactNumber: centre.contactNumber,
      operatingHours: centre.operatingHours,
    });
    setMessage('');
    setError('');
  };

  const handleToggleStatus = async (centre) => {
    try {
      setError('');
      setMessage('');
      const token = getToken();
      const res = await apiRequest(`/centres/${centre._id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ isActive: !centre.isActive }),
      });
      setMessage(res.message);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to update status');
    }
  };

  const handleAssignOperator = async (centreId) => {
    const operatorId = selectedOperatorByCentre[centreId];
    if (!operatorId) {
      setError('Please select an operator first.');
      return;
    }

    try {
      setError('');
      setMessage('');
      const token = getToken();
      const res = await apiRequest(`/centres/${centreId}/assign-operator`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ operatorId }),
      });
      setMessage(res.message);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to assign operator');
    }
  };

  if (loading) return <LoadingSkeleton label="Loading collection centres..." />;

  const q = searchQuery.trim().toLowerCase();
  const filteredCentres = centres.filter(
    (c) =>
      !q ||
      `${c.name} ${c.address} ${c.contactNumber}`.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-6">
      <ViewHead
        title="Manage Collection Centres"
        sub="Add, edit, activate/deactivate centres and assign operators."
      />

      <ErrorBanner message={error} />
      {message ? (
        <div className="rounded-2xl bg-[var(--fy-soft)] px-4 py-3 text-sm font-medium text-[var(--fy-text)] ring-1 ring-current/20">
          {message}
        </div>
      ) : null}

      {/* Add / Edit Centre Form */}
      <Card label="Add or Edit Collection Centre">
        <form onSubmit={handleSubmit}>
          <div className="mb-4 flex items-center justify-between">
            <CardTitle>
              {editingId ? 'Edit Collection Centre' : 'Add New Collection Centre'}
            </CardTitle>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="text-sm font-medium text-muted-foreground hover:underline"
              >
                Cancel Edit
              </button>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="centreName"
                className="block text-sm font-medium text-foreground"
              >
                Centre Name
              </label>
              <input
                id="centreName"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="GreenPoint Sector 12"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-[var(--fy-700)]"
              />
            </div>

            <div>
              <label
                htmlFor="centreContact"
                className="block text-sm font-medium text-foreground"
              >
                Contact Number
              </label>
              <input
                id="centreContact"
                type="text"
                required
                value={form.contactNumber}
                onChange={(e) =>
                  setForm({ ...form, contactNumber: e.target.value })
                }
                placeholder="+91 98765 43210"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-[var(--fy-700)]"
              />
            </div>

            <div>
              <label
                htmlFor="centreAddress"
                className="block text-sm font-medium text-foreground"
              >
                Address
              </label>
              <input
                id="centreAddress"
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Plot 4, Main Market Road"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-[var(--fy-700)]"
              />
            </div>

            <div>
              <label
                htmlFor="centreHours"
                className="block text-sm font-medium text-foreground"
              >
                Operating Hours
              </label>
              <input
                id="centreHours"
                type="text"
                required
                value={form.operatingHours}
                onChange={(e) =>
                  setForm({ ...form, operatingHours: e.target.value })
                }
                placeholder="9:00 AM - 6:00 PM"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-[var(--fy-700)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="fy-primary mt-4 rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {submitting
              ? 'Saving...'
              : editingId
              ? 'Update Centre'
              : 'Add Collection Centre'}
          </button>
        </form>
      </Card>

      {/* Centres List */}
      <Card label="Registered collection centres">
        <CardTitle>Collection Centres ({filteredCentres.length})</CardTitle>

        {filteredCentres.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No collection centres found"
              description="Add your first collection centre using the form above."
            />
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {filteredCentres.map((centre) => {
              const assignedOps = operators.filter(
                (op) => op.centreId?._id === centre._id
              );

              return (
                <div
                  key={centre._id}
                  className="rounded-2xl border border-border bg-background p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold text-foreground">
                          <Highlight text={centre.name} q={searchQuery} />
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            centre.isActive
                              ? 'bg-[var(--fy-soft)] text-[var(--fy-text)]'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {centre.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        <Highlight text={centre.address} q={searchQuery} />
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Hours: {centre.operatingHours} &bull; Contact:{' '}
                        {centre.contactNumber}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Assigned Operator(s):{' '}
                        {assignedOps.length > 0
                          ? assignedOps.map((o) => o.name).join(', ')
                          : 'None'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(centre)}
                        className="fy-ghost rounded-full px-3.5 py-1.5 text-xs font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(centre)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                          centre.isActive
                            ? 'bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]'
                            : 'bg-[var(--fy-soft)] text-[var(--fy-text)]'
                        }`}
                      >
                        {centre.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>

                  {operators.length > 0 ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                      <select
                        value={selectedOperatorByCentre[centre._id] || ''}
                        onChange={(e) =>
                          setSelectedOperatorByCentre({
                            ...selectedOperatorByCentre,
                            [centre._id]: e.target.value,
                          })
                        }
                        className="rounded-xl border border-border bg-card px-3 py-1.5 text-xs text-foreground outline-none focus:border-[var(--fy-700)]"
                      >
                        <option value="">Select operator to assign...</option>
                        {operators.map((op) => (
                          <option key={op._id} value={op._id}>
                            {op.name} ({op.email})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleAssignOperator(centre._id)}
                        className="fy-primary rounded-full px-3.5 py-1.5 text-xs font-semibold"
                      >
                        Assign Operator
                      </button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

export default function AdminCentresPage() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <AuthGuard allowedRoles={ADMIN_ROLES}>
      {({ user }) => (
        <DashboardShell
          user={user}
          title="Manage Collection Centres"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search centres..."
        >
          <AdminCentresContent searchQuery={searchQuery} />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
