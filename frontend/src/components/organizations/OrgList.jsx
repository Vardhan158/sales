import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Building2, Plus, Search, Filter, MoreVertical, ShieldAlert, CheckCircle, Ban, Trash2, Eye } from 'lucide-react';
import CreateOrgModal from './CreateOrgModal';
import OrgDetailModal from './OrgDetailModal';

export default function OrgList() {
  const [organizations, setOrganizations] = useState([]);
  const [metrics, setMetrics] = useState({ total: 0, active: 0, suspended: 0, trial: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedOrgId, setSelectedOrgId] = useState(null);

  const fetchOrgs = async () => {
    try {
      const { data } = await API.get(`/organizations?search=${search}&status=${statusFilter}`);
      setOrganizations(data.organizations);
      setMetrics(data.metrics);
    } catch (error) {
      console.error('Error fetching organizations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrgs();
  }, [search, statusFilter]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await API.patch(`/organizations/${id}/status`, { status: newStatus });
      fetchOrgs();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update organization status');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete organization "${name}"? This action cannot be undone.`)) {
      try {
        await API.delete(`/organizations/${id}`);
        fetchOrgs();
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to delete organization');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Organizations Management</h2>
          <p className="text-sm text-slate-500">Provision tenants and control organization status.</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Provision New Organization</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by name, domain, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-500 uppercase">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Statuses</option>
              <option value="Pending Activation">Pending Activation</option>
              <option value="Active">Active</option>
              <option value="Trial">Trial</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>
      </div>

      {/* Organizations Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-4 px-6">Organization</th>
                <th className="py-4 px-6">Domain</th>
                <th className="py-4 px-6">Admin Contact</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Users</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {organizations.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400 font-medium">
                    No organizations found matching criteria.
                  </td>
                </tr>
              ) : (
                organizations.map((org) => (
                  <tr key={org._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900">{org.name}</div>
                      <div className="text-xs text-slate-400">ID: {org._id.substring(0, 10)}...</div>
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-indigo-600 font-semibold">{org.domain}</td>
                    <td className="py-4 px-6">
                      <div className="text-slate-800 font-medium">{org.adminName}</div>
                      <div className="text-xs text-slate-400">{org.adminEmail}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        org.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                        org.status === 'Pending Activation' ? 'bg-amber-100 text-amber-800' :
                        org.status === 'Trial' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {org.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-slate-600">
                      {org.currentUsers} / {org.maxUsers}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => setSelectedOrgId(org._id)}
                        className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {org.status === 'Active' ? (
                        <button
                          onClick={() => handleStatusChange(org._id, 'Suspended')}
                          className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl transition-colors"
                          title="Suspend Organization"
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleStatusChange(org._id, 'Active')}
                          className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl transition-colors"
                          title="Activate Organization"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(org._id, org.name)}
                        className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl transition-colors"
                        title="Delete Organization"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isCreateOpen && (
        <CreateOrgModal
          onClose={() => setIsCreateOpen(false)}
          onSuccess={() => {
            setIsCreateOpen(false);
            fetchOrgs();
          }}
        />
      )}

      {selectedOrgId && (
        <OrgDetailModal
          orgId={selectedOrgId}
          onClose={() => setSelectedOrgId(null)}
          onUpdate={fetchOrgs}
        />
      )}
    </div>
  );
}
