'use client';

import { useCallback, useEffect, useState } from 'react';
import AuthGuard from '../../../components/AuthGuard';
import DashboardShell from '../../../components/DashboardShell';
import { apiRequest } from '../../../lib/api';
import { getToken } from '../../../lib/auth';

const ADMIN_ROLES = ['admin'];

const EMPTY_FORM = {
  name: '',
  address: '',
  contactNumber: '',
  operatingHours: '',
};

function AdminCentresContent() {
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

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      {/* Add / Edit Centre Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            {editingId ? 'Edit Collection Centre' : 'Add New Collection Centre'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="text-sm font-medium text-slate-600 hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="centreName"
              className="block text-sm font-medium text-slate-700"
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
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="centreContact"
              className="block text-sm font-medium text-slate-700"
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
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="centreAddress"
              className="block text-sm font-medium text-slate-700"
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
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="centreHours"
              className="block text-sm font-medium text-slate-700"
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
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-4 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {submitting
            ? 'Saving...'
            : editingId
              ? 'Update Centre'
              : 'Add Collection Centre'}
        </button>
      </form>

      {/* Centres List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Registered Collection Centres ({centres.length})
        </h2>

        {loading ? (
          <p className="text-sm text-slate-600">Loading centres...</p>
        ) : centres.length === 0 ? (
          <p className="text-sm text-slate-600">
            No collection centres added yet. Use the form above to add one.
          </p>
        ) : (
          <div className="space-y-4">
            {centres.map((centre) => {
              const assignedOps = operators.filter(
                (op) => op.centreId && op.centreId._id === centre._id
              );

              return (
                <div
                  key={centre._id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold text-slate-900">
                          {centre.name}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            centre.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {centre.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {centre.address}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Hours: {centre.operatingHours} &bull; Contact:{' '}
                        {centre.contactNumber}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        Assigned Operators:{' '}
                        {assignedOps.length > 0
                          ? assignedOps.map((op) => op.name).join(', ')
                          : 'None'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(centre)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(centre)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                          centre.isActive
                            ? 'border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                            : 'bg-emerald-600 text-white hover:bg-emerald-700'
                        }`}
                      >
                        {centre.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>

                  {/* Operator assignment row */}
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    <select
                      value={selectedOperatorByCentre[centre._id] || ''}
                      onChange={(e) =>
                        setSelectedOperatorByCentre({
                          ...selectedOperatorByCentre,
                          [centre._id]: e.target.value,
                        })
                      }
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="">Select an operator to assign...</option>
                      {operators.map((op) => (
                        <option key={op._id} value={op._id}>
                          {op.name} ({op.email})
                          {op.centreId ? ` — ${op.centreId.name}` : ''}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleAssignOperator(centre._id)}
                      className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-900"
                    >
                      Assign Operator
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminCentresPage() {
  return (
    <AuthGuard allowedRoles={ADMIN_ROLES}>
      {({ user }) => (
        <DashboardShell user={user} title="Manage Collection Centres">
          <AdminCentresContent />
        </DashboardShell>
      )}
    </AuthGuard>
  );
}
