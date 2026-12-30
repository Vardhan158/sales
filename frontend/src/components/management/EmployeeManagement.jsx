import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Users, Shield, Plus, Mail, CheckCircle, Ban, Trash2, X, Send, Eye, Edit3, AlertTriangle, Search, Calendar } from 'lucide-react';

export default function EmployeeManagement() {
  const { admin } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [teamFilter, setTeamFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editEmp, setEditEmp] = useState(null);
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobileNumber: '',
    designation: 'CRM Executive',
    departmentId: '',
    teamId: '',
    joiningDate: new Date().toISOString().split('T')[0],
  });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchData = async () => {
    try {
      const res = await API.get(`/org-employees?search=${search}&status=${statusFilter}&department=${deptFilter}&team=${teamFilter}&page=${page}&limit=10`);
      setEmployees(res.data.employees || []);
      setDepartments(res.data.departments || []);
      setTeams(res.data.teams || []);
      setTotalPages(res.data.pagination?.pages || 1);

      if (res.data.departments?.length > 0 && !formData.departmentId) {
        setFormData(prev => ({ ...prev, departmentId: res.data.departments[0]._id }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, statusFilter, deptFilter, teamFilter, page]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      const res = await API.post('/org-employees', formData);
      setSuccessMsg(res.data.message || 'Employee created and activation email sent.');
      fetchData();
      setIsCreateOpen(false);
      setFormData({
        name: '',
        email: '',
        mobileNumber: '',
        designation: 'CRM Executive',
        departmentId: departments[0]?._id || '',
        teamId: '',
        joiningDate: new Date().toISOString().split('T')[0],
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create employee');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.put(`/org-employees/${editEmp._id}`, {
        name: editEmp.name,
        email: editEmp.email,
        mobileNumber: editEmp.mobileNumber,
        designation: editEmp.designation,
        departmentId: editEmp.departmentId?._id || editEmp.departmentId,
        teamId: editEmp.teamId?._id || editEmp.teamId,
        joiningDate: editEmp.joiningDate ? new Date(editEmp.joiningDate).toISOString().split('T')[0] : undefined
      });
      setEditEmp(null);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update employee');
    }
  };

  const handleStatusChange = async (id, status, currentStatus) => {
    if (currentStatus === 'PendingInvitation' && status === 'Active') {
      alert('Security Policy: Pending invitation accounts must complete secure email activation rather than manual status bypass.');
      return;
    }
    try {
      await API.patch(`/org-employees/${id}/status`, { status });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleResend = async (id) => {
    try {
      const res = await API.post(`/org-employees/${id}/resend`);
      alert(res.data.message || 'Invitation resent successfully via Brevo.');
    } catch (err) {
      alert('Failed to resend invitation');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete employee "${name}"?`)) {
      try {
        await API.delete(`/org-employees/${id}`);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete employee');
      }
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading employees...</div>;
  }

  const getActiveTeamsForDept = (deptId) => {
    return teams.filter(t => t.isActive && (t.departmentId?._id === deptId || t.departmentId === deptId));
  };

  const createTeamsList = getActiveTeamsForDept(formData.departmentId);
  const editDeptId = editEmp?.departmentId?._id || editEmp?.departmentId;
  const editTeamsList = getActiveTeamsForDept(editDeptId);

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Employee Management</h2>
          <p className="text-sm text-slate-400">Provision and manage CRM Executive employees with Brevo SMTP invitations.</p>
        </div>
        <button
          onClick={() => { setError(''); setSuccessMsg(''); setIsCreateOpen(true); }}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs shadow"
        >
          <Plus className="w-4 h-4" />
          <span>Provision Employee</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search name, email, employee ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="PendingInvitation">Pending Invitation</option>
          <option value="Inactive">Inactive</option>
          <option value="Locked">Locked</option>
        </select>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Departments</option>
          {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>

        <select
          value={teamFilter}
          onChange={(e) => setTeamFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Teams</option>
          {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
        </select>
      </div>

      {/* Employees Table */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/60 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase">
              <th className="py-4 px-6">Employee ID</th>
              <th className="py-4 px-6">Name & Email</th>
              <th className="py-4 px-6">Designation & Role</th>
              <th className="py-4 px-6">Department / Team</th>
              <th className="py-4 px-6">Joining Date</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-sm">
            {employees.length === 0 ? (
              <tr><td colSpan="7" className="py-8 text-center text-slate-500">No employees found.</td></tr>
            ) : (
              employees.map((emp) => {
                const isSelf = emp._id === admin?._id;
                const isOrgAdmin = emp.role === 'OrgAdmin';
                return (
                  <tr key={emp._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-6 font-mono text-xs font-bold text-indigo-400">{emp.employeeId}</td>
                    <td className="py-4 px-6">
                      <div className="font-bold text-white flex items-center space-x-2">
                        <span>{emp.name}</span>
                        {isSelf && <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded">You</span>}
                      </div>
                      <div className="font-mono text-xs text-slate-400">{emp.email} • {emp.mobileNumber || 'No phone'}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-slate-200 text-xs font-semibold">{emp.designation}</div>
                      <span className={`inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded ${
                        isOrgAdmin ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {isOrgAdmin ? 'Organization Admin' : 'CRM Executive'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-300 text-xs">
                      <div>{emp.departmentId?.name || emp.department || 'N/A'}</div>
                      <div className="text-[11px] text-indigo-400 font-mono">{emp.teamId?.name ? `Team: ${emp.teamId.name}` : 'No team'}</div>
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-slate-400">
                      {new Date(emp.joiningDate || emp.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        emp.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' :
                        emp.status === 'PendingInvitation' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {emp.status === 'PendingInvitation' ? 'Pending Invitation' : emp.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => setSelectedEmp(emp)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditEmp(emp)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
                        title="Edit Employee"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {emp.status === 'PendingInvitation' && (
                        <button
                          onClick={() => handleResend(emp._id)}
                          className="p-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-xl"
                          title="Resend Invitation"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      )}
                      {!isSelf && (
                        <>
                          {emp.status === 'Active' ? (
                            <button
                              onClick={() => handleStatusChange(emp._id, 'Inactive', emp.status)}
                              className="p-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-xl"
                              title="Suspend Employee"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleStatusChange(emp._id, 'Active', emp.status)}
                              className={`p-2 rounded-xl ${emp.status === 'PendingInvitation' ? 'bg-slate-800 text-slate-600 cursor-not-allowed' : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400'}`}
                              title={emp.status === 'PendingInvitation' ? 'Pending accounts must activate via email token' : 'Activate Employee'}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(emp._id, emp.name)}
                            className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl"
                            title="Delete Employee"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm">
          <button
            onClick={() => setPage(p => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-xs font-semibold text-slate-400">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Provision Employee Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Provision CRM Executive Employee</h3>
              <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-xl text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {successMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-xl text-xs font-semibold">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. David Miller"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. david@organization.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Mobile Number</label>
                  <input
                    type="text"
                    placeholder="e.g. +91 98765 43210"
                    value={formData.mobileNumber}
                    onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Designation</label>
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Department</label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value, teamId: '' })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  >
                    {departments.map(d => <option key={d._id} value={d._id}>{d.name} ({d.code})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Team (Active & Dept-scoped)</label>
                  <select
                    value={formData.teamId}
                    onChange={(e) => setFormData({ ...formData, teamId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  >
                    <option value="">No team assigned</option>
                    {createTeamsList.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Joining Date</label>
                <input
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">System Role (Authoritative)</label>
                <div className="w-full px-3.5 py-2.5 bg-emerald-950/40 border border-emerald-500/35 rounded-xl text-sm font-bold text-emerald-300 flex items-center justify-between">
                  <span>CRM Executive</span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">Fixed Role</span>
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-800">
                <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl shadow">Provision Employee & Send Invite</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {editEmp && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-800 p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Edit Employee: {editEmp.name}</h3>
              <button onClick={() => setEditEmp(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editEmp.name}
                    onChange={(e) => setEditEmp({ ...editEmp, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={editEmp.email}
                    onChange={(e) => setEditEmp({ ...editEmp, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Mobile Number</label>
                  <input
                    type="text"
                    placeholder="e.g. +91 98765 43210"
                    value={editEmp.mobileNumber || ''}
                    onChange={(e) => setEditEmp({ ...editEmp, mobileNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Designation</label>
                  <input
                    type="text"
                    value={editEmp.designation || ''}
                    onChange={(e) => setEditEmp({ ...editEmp, designation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Department</label>
                  <select
                    value={editEmp.departmentId?._id || editEmp.departmentId || ''}
                    onChange={(e) => setEditEmp({ ...editEmp, departmentId: e.target.value, teamId: '' })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  >
                    {departments.map(d => <option key={d._id} value={d._id}>{d.name} ({d.code})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Team (Active & Dept-scoped)</label>
                  <select
                    value={editEmp.teamId?._id || editEmp.teamId || ''}
                    onChange={(e) => setEditEmp({ ...editEmp, teamId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  >
                    <option value="">No team assigned</option>
                    {editTeamsList.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Joining Date</label>
                <input
                  type="date"
                  value={editEmp.joiningDate ? new Date(editEmp.joiningDate).toISOString().split('T')[0] : ''}
                  onChange={(e) => setEditEmp({ ...editEmp, joiningDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-800">
                <button type="button" onClick={() => setEditEmp(null)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl shadow">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employee Details Modal */}
      {selectedEmp && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Employee Details: {selectedEmp.name}</h3>
              <button onClick={() => setSelectedEmp(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2 text-xs">
              <p><strong>Employee ID:</strong> <span className="font-mono text-indigo-400">{selectedEmp.employeeId}</span></p>
              <p><strong>Name:</strong> {selectedEmp.name}</p>
              <p><strong>Email:</strong> <span className="font-mono">{selectedEmp.email}</span></p>
              <p><strong>Mobile:</strong> {selectedEmp.mobileNumber || 'N/A'}</p>
              <p><strong>Designation:</strong> {selectedEmp.designation}</p>
              <p><strong>System Role:</strong> <span className={selectedEmp.role === 'OrgAdmin' ? 'text-indigo-400 font-bold' : 'text-emerald-400 font-bold'}>{selectedEmp.role === 'OrgAdmin' ? 'Organization Admin' : 'CRM Executive'}</span></p>
              <p><strong>Department:</strong> {selectedEmp.departmentId?.name || selectedEmp.department || 'N/A'}</p>
              <p><strong>Team:</strong> {selectedEmp.teamId?.name || 'No team assigned'}</p>
              <p><strong>Status:</strong> {selectedEmp.status}</p>
              <p><strong>Joining Date:</strong> {new Date(selectedEmp.joiningDate || selectedEmp.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="pt-2 flex justify-end">
              <button onClick={() => setSelectedEmp(null)} className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
