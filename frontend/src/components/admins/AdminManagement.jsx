import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Users, Shield, Plus, Mail, CheckCircle, Ban, Trash2, X, Send, Edit3 } from 'lucide-react';

export default function AdminManagement() {
  const [admins, setAdmins] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editAdmin, setEditAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    organizationId: '',
    name: '',
    email: '',
    mobileNumber: '',
    designation: 'Organization Administrator',
    role: 'OrgAdmin', // Authoritative role: Organization Admin only
  });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchData = async () => {
    try {
      const [adminRes, orgRes] = await Promise.all([
        API.get('/admins'),
        API.get('/organizations')
      ]);
      const adminList = Array.isArray(adminRes.data) ? adminRes.data : (adminRes.data.users || []);
      setAdmins(adminList);
      setOrganizations(orgRes.data.organizations || []);
      if (orgRes.data.organizations?.length > 0 && !formData.organizationId) {
        setFormData(prev => ({ ...prev, organizationId: orgRes.data.organizations[0]._id }));
      }
    } catch (error) {
      console.error('Failed to load admins:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      const res = await API.post('/admins', formData);
      setSuccessMsg(res.data.message || 'Admin created and secure invitation dispatched.');
      fetchData();
      setIsCreateOpen(false);
      setFormData({
        organizationId: organizations[0]?._id || '',
        name: '',
        email: '',
        mobileNumber: '',
        designation: 'Organization Administrator',
        role: 'OrgAdmin',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create organization admin');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.put(`/admins/${editAdmin._id}`, {
        name: editAdmin.name,
        email: editAdmin.email,
        mobileNumber: editAdmin.mobileNumber,
        designation: editAdmin.designation,
        role: editAdmin.role || 'OrgAdmin'
      });
      setEditAdmin(null);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update admin details');
    }
  };

  const handleStatusChange = async (id, status, currentStatus) => {
    if (currentStatus === 'PendingInvitation' && status === 'Active') {
      alert('Security Policy: Pending invitation accounts must complete secure email activation rather than manual status bypass.');
      return;
    }
    try {
      await API.patch(`/admins/${id}/status`, { status });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update admin status');
    }
  };

  const handleResend = async (id) => {
    try {
      const res = await API.post(`/admins/${id}/resend`);
      alert(res.data.message || 'Invitation resent successfully.');
    } catch (err) {
      alert('Failed to resend invitation');
    }
  };

  const handleDelete = async (id, email) => {
    if (window.confirm(`Delete admin user "${email}"?`)) {
      try {
        await API.delete(`/admins/${id}`);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete admin');
      }
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading administrators...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Organization Admin Management</h2>
          <p className="text-sm text-slate-500">Provision and manage Organization Administrator accounts with secure invitations.</p>
        </div>
        <button
          onClick={() => {
            setError('');
            setSuccessMsg('');
            setIsCreateOpen(true);
          }}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition-all text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Create Organization Admin</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-4 px-6">Admin Name</th>
              <th className="py-4 px-6">Email & Mobile</th>
              <th className="py-4 px-6">Organization</th>
              <th className="py-4 px-6">Designation & Role</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {Array.isArray(admins) && admins.map((adm) => (
              <tr key={adm._id} className="hover:bg-slate-50/50 transition-colors">
                <td className="py-4 px-6 font-bold text-slate-900">{adm.name}</td>
                <td className="py-4 px-6">
                  <div className="font-mono text-xs text-slate-700">{adm.email}</div>
                  <div className="text-xs text-slate-400">{adm.mobileNumber || 'No mobile set'}</div>
                </td>
                <td className="py-4 px-6">
                  <div className="font-semibold text-slate-800">{adm.organizationId?.name || 'N/A'}</div>
                  <div className="text-xs text-slate-400 font-mono">{adm.organizationId?.code}</div>
                </td>
                <td className="py-4 px-6">
                  <div className="text-slate-700 text-xs font-semibold">{adm.designation || 'Organization Administrator'}</div>
                  <span className="inline-block mt-1 px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded">
                    {adm.role === 'OrgAdmin' ? 'Organization Admin' : adm.role}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    adm.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                    adm.status === 'PendingInvitation' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {adm.status === 'PendingInvitation' ? 'Pending Invitation' : adm.status}
                  </span>
                </td>
                <td className="py-4 px-6 text-right space-x-2">
                  <button
                    onClick={() => setEditAdmin(adm)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                    title="Edit Admin"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleResend(adm._id)}
                    className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl"
                    title="Resend Invitation"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                  {adm.status === 'Active' ? (
                    <button
                      onClick={() => handleStatusChange(adm._id, 'Inactive', adm.status)}
                      className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl"
                      title="Deactivate Admin"
                    >
                      <Ban className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStatusChange(adm._id, 'Active', adm.status)}
                      className={`p-2 rounded-xl ${adm.status === 'PendingInvitation' ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'}`}
                      title={adm.status === 'PendingInvitation' ? 'Pending accounts must activate via email token' : 'Activate Admin'}
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(adm._id, adm.email)}
                    className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl"
                    title="Delete Admin"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Admin Modal (Organization Admin role is read-only) */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-lg">Provision Organization Administrator</h3>
              <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {error && <div className="bg-rose-50 text-rose-700 p-3 rounded-xl text-sm border border-rose-200">{error}</div>}
              {successMsg && <div className="bg-emerald-50 text-emerald-800 p-3 rounded-xl text-sm border border-emerald-200 font-semibold">{successMsg}</div>}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Select Organization</label>
                <select
                  name="organizationId"
                  value={formData.organizationId}
                  onChange={(e) => setFormData({ ...formData, organizationId: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  {organizations.map((org) => (
                    <option key={org._id} value={org._id}>{org.name} ({org.code})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Jane Smith"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="jane@org.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Mobile Number</label>
                  <input
                    type="text"
                    placeholder="e.g. +1-555-0144"
                    value={formData.mobileNumber}
                    onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Designation (Editable)</label>
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              {/* Read-Only System Role Display */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">System Role (Authoritative)</label>
                <div className="w-full px-3.5 py-2.5 bg-indigo-50 border border-indigo-200 rounded-xl text-sm font-bold text-indigo-900 flex items-center justify-between">
                  <span>Organization Admin</span>
                  <span className="text-[10px] bg-indigo-200 text-indigo-800 px-2 py-0.5 rounded-full">Fixed System Role</span>
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t">
                <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-xl shadow">Create Admin & Send Secure Invite</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Admin Modal */}
      {editAdmin && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-lg">Edit Administrator: {editAdmin.name}</h3>
              <button onClick={() => setEditAdmin(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              {error && <div className="bg-rose-50 text-rose-700 p-3 rounded-xl text-sm border border-rose-200">{error}</div>}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editAdmin.name}
                    onChange={(e) => setEditAdmin({ ...editAdmin, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={editAdmin.email}
                    onChange={(e) => setEditAdmin({ ...editAdmin, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Mobile Number</label>
                  <input
                    type="text"
                    value={editAdmin.mobileNumber || ''}
                    onChange={(e) => setEditAdmin({ ...editAdmin, mobileNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Designation (Editable)</label>
                  <input
                    type="text"
                    value={editAdmin.designation || ''}
                    onChange={(e) => setEditAdmin({ ...editAdmin, designation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              {/* Read-Only System Role Display */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">System Role (Authoritative)</label>
                <div className="w-full px-3.5 py-2.5 bg-indigo-50 border border-indigo-200 rounded-xl text-sm font-bold text-indigo-900 flex items-center justify-between">
                  <span>Organization Admin</span>
                  <span className="text-[10px] bg-indigo-200 text-indigo-800 px-2 py-0.5 rounded-full">Fixed System Role</span>
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t">
                <button type="button" onClick={() => setEditAdmin(null)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-xl shadow">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
