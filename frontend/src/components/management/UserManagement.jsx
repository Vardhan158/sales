import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Users, Search, Key, Ban, CheckCircle, Download, Trash2, Shield, Eye, LogOut, X } from 'lucide-react';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [search, setSearch] = useState('');
  const [orgFilter, setOrgFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // User Details Modal
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    try {
      const [userRes, orgRes] = await Promise.all([
        API.get(`/admins?search=${search}&organization=${orgFilter}&role=${roleFilter}&department=${deptFilter}&status=${statusFilter}&page=${page}&limit=10`),
        API.get('/organizations')
      ]);
      setUsers(userRes.data.users);
      setTotalPages(userRes.data.pagination.pages);
      setOrganizations(orgRes.data.organizations);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, orgFilter, roleFilter, deptFilter, statusFilter, page]);

  const handleStatusChange = async (id, status) => {
    try {
      await API.patch(`/admins/${id}/status`, { status });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user status');
    }
  };

  const handlePasswordReset = async (id, email) => {
    if (window.confirm(`Initiate password reset for user "${email}"?`)) {
      try {
        const res = await API.post(`/admins/${id}/reset-password`);
        alert(`Password reset initiated:\n${res.data.resetLink}`);
      } catch (err) {
        alert('Failed to initiate password reset');
      }
    }
  };

  const handleLogoutAllDevices = async (id, name) => {
    if (window.confirm(`Terminate all active sessions and log out "${name}" from all devices?`)) {
      try {
        await API.patch(`/admins/${id}/status`, { status: 'Locked' });
        alert(`All sessions terminated for ${name}. Account temporarily locked.`);
        fetchUsers();
      } catch (err) {
        alert('Failed to terminate sessions');
      }
    }
  };

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
      + ["User ID,Name,Email,Organization,Department,Role,Status,Created"]
        .concat(users.map(u => `${u.employeeId},"${u.name}",${u.email},"${u.organizationId?.name || ''}",${u.department},${u.role},${u.status},${u.createdAt}`))
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "kgs_crm_users_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
          <p className="text-sm text-slate-500">Platform-wide visibility and account security management for all users.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-indigo-600/30 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Export Authorized Users (CSV)</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search name, email, ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={orgFilter}
          onChange={(e) => setOrgFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Organizations</option>
          {organizations.map(o => <option key={o._id} value={o._id}>{o.name}</option>)}
        </select>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Roles</option>
          <option value="SuperAdmin">SuperAdmin</option>
          <option value="OrgAdmin">OrgAdmin</option>
          <option value="Manager">Manager</option>
          <option value="Executive">Executive</option>
        </select>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Departments</option>
          <option value="Sales">Sales</option>
          <option value="Marketing">Marketing</option>
          <option value="Finance">Finance</option>
          <option value="Support">Support</option>
          <option value="Management">Management</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Locked">Locked</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-4 px-6">User ID</th>
              <th className="py-4 px-6">Employee Name</th>
              <th className="py-4 px-6">Email</th>
              <th className="py-4 px-6">Organization</th>
              <th className="py-4 px-6">Department</th>
              <th className="py-4 px-6">Role</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6">Created Date</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {users.length === 0 ? (
              <tr>
                <td colSpan="9" className="py-8 text-center text-slate-400">No users found matching filters.</td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 font-mono text-xs font-bold text-indigo-600">{u.employeeId}</td>
                  <td className="py-4 px-6 font-bold text-slate-900">{u.name}</td>
                  <td className="py-4 px-6 font-mono text-xs text-slate-600">{u.email}</td>
                  <td className="py-4 px-6 font-semibold text-slate-800">{u.organizationId?.name || 'N/A'}</td>
                  <td className="py-4 px-6 text-slate-600">{u.department}</td>
                  <td className="py-4 px-6"><span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 font-semibold rounded-lg text-xs">{u.role}</span></td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      u.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-xs text-slate-500 font-mono">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="py-4 px-6 text-right space-x-1">
                    <button
                      onClick={() => setSelectedUser(u)}
                      className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handlePasswordReset(u._id, u.email)}
                      className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl"
                      title="Initiate Password Reset"
                    >
                      <Key className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleLogoutAllDevices(u._id, u.name)}
                      className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl"
                      title="Log out from all devices"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                    {u.status === 'Active' ? (
                      <button
                        onClick={() => handleStatusChange(u._id, 'Inactive')}
                        className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl"
                        title="Suspend Account"
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStatusChange(u._id, 'Active')}
                        className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl"
                        title="Reactivate Account"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <button
            onClick={() => setPage(p => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-xs font-semibold text-slate-600">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* User Details & Activity Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-lg">User Account Details</h3>
              <button onClick={() => setSelectedUser(null)} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2 text-xs">
              <p><strong>Name:</strong> {selectedUser.name}</p>
              <p><strong>Email:</strong> <span className="font-mono">{selectedUser.email}</span></p>
              <p><strong>Employee ID:</strong> <span className="font-mono">{selectedUser.employeeId}</span></p>
              <p><strong>Organization:</strong> {selectedUser.organizationId?.name} ({selectedUser.organizationId?.code})</p>
              <p><strong>Department:</strong> {selectedUser.department}</p>
              <p><strong>Role:</strong> {selectedUser.role}</p>
              <p><strong>Status:</strong> {selectedUser.status}</p>
              <p><strong>Created:</strong> {new Date(selectedUser.createdAt).toLocaleString()}</p>
            </div>
            <div className="pt-2 flex justify-end">
              <button onClick={() => setSelectedUser(null)} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
