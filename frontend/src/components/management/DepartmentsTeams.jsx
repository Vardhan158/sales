import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Users, Shield, Plus, Building2, Trash2, Edit3, X, CheckCircle2, AlertTriangle, Layers, Search, Ban } from 'lucide-react';

export default function DepartmentsTeams() {
  const [departments, setDepartments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [masterDepartments, setMasterDepartments] = useState([]);

  const [activeTab, setActiveTab] = useState('departments');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [editDept, setEditDept] = useState(null);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [editTeam, setEditTeam] = useState(null);

  const [deptForm, setDeptForm] = useState({ masterDepartmentId: '', description: '', isActive: true });
  const [selectedMaster, setSelectedMaster] = useState(null);

  const [teamForm, setTeamForm] = useState({ name: '', departmentId: '', description: '', teamLeaderId: '', members: [], isActive: true });

  // Modal-specific error states
  const [deptModalError, setDeptModalError] = useState('');
  const [editDeptModalError, setEditDeptModalError] = useState('');
  const [teamModalError, setTeamModalError] = useState('');
  const [editTeamModalError, setEditTeamModalError] = useState('');

  const [globalError, setGlobalError] = useState('');

  const fetchData = async () => {
    try {
      const [depTeamRes, masterRes] = await Promise.all([
        API.get(`/departments-teams?search=${search}&status=${statusFilter}`),
        API.get('/master-config?category=department')
      ]);
      setDepartments(depTeamRes.data.departments || []);
      setTeams(depTeamRes.data.teams || []);
      setEmployees(depTeamRes.data.employees || []);
      const activeMasters = (masterRes.data || []).filter(m => m.isActive !== false);
      setMasterDepartments(activeMasters);

      if (activeMasters.length > 0 && !deptForm.masterDepartmentId) {
        setDeptForm(prev => ({ ...prev, masterDepartmentId: activeMasters[0]._id }));
        setSelectedMaster(activeMasters[0]);
      }
      if (depTeamRes.data.departments?.length > 0 && !teamForm.departmentId) {
        setTeamForm(prev => ({ ...prev, departmentId: depTeamRes.data.departments[0]._id }));
      }
    } catch (err) {
      console.error(err);
      setGlobalError('Failed to load departments and teams');
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, statusFilter]);

  const handleMasterChange = (e) => {
    const masterId = e.target.value;
    setDeptForm({ ...deptForm, masterDepartmentId: masterId });
    const found = masterDepartments.find(m => m._id === masterId);
    setSelectedMaster(found || null);
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    setDeptModalError('');
    try {
      await API.post('/departments-teams/departments', deptForm);
      setIsDeptModalOpen(false);
      setDeptForm({ masterDepartmentId: masterDepartments[0]?._id || '', description: '', isActive: true });
      fetchData();
    } catch (err) {
      setDeptModalError(err.response?.data?.message || 'Failed to create department');
    }
  };

  const handleUpdateDept = async (e) => {
    e.preventDefault();
    setEditDeptModalError('');
    try {
      await API.put(`/departments-teams/departments/${editDept._id}`, {
        description: editDept.description,
        isActive: editDept.isActive
      });
      setEditDept(null);
      fetchData();
    } catch (err) {
      setEditDeptModalError(err.response?.data?.message || 'Failed to update department');
    }
  };

  const handleToggleDeptStatus = async (d) => {
    try {
      await API.put(`/departments-teams/departments/${d._id}`, {
        isActive: !d.isActive
      });
      fetchData();
    } catch (err) {
      alert('Failed to toggle department status');
    }
  };

  const handleDeleteDept = async (id, name) => {
    if (window.confirm(`Delete department "${name}"?`)) {
      try {
        await API.delete(`/departments-teams/departments/${id}`);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete department');
      }
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setTeamModalError('');
    try {
      await API.post('/departments-teams/teams', teamForm);
      setIsTeamModalOpen(false);
      setTeamForm({ name: '', departmentId: departments[0]?._id || '', description: '', teamLeaderId: '', members: [], isActive: true });
      fetchData();
    } catch (err) {
      setTeamModalError(err.response?.data?.message || 'Failed to create team');
    }
  };

  const handleUpdateTeam = async (e) => {
    e.preventDefault();
    setEditTeamModalError('');
    try {
      await API.put(`/departments-teams/teams/${editTeam._id}`, {
        name: editTeam.name,
        departmentId: editTeam.departmentId?._id || editTeam.departmentId,
        description: editTeam.description,
        teamLeaderId: editTeam.teamLeaderId?._id || editTeam.teamLeaderId,
        members: editTeam.members?.map(m => m._id || m) || [],
        isActive: editTeam.isActive
      });
      setEditTeam(null);
      fetchData();
    } catch (err) {
      setEditTeamModalError(err.response?.data?.message || 'Failed to update team');
    }
  };

  const handleToggleTeamStatus = async (t) => {
    try {
      await API.put(`/departments-teams/teams/${t._id}`, {
        isActive: !t.isActive
      });
      fetchData();
    } catch (err) {
      alert('Failed to toggle team status');
    }
  };

  const handleDeleteTeam = async (id, name) => {
    if (window.confirm(`Delete team "${name}"?`)) {
      try {
        await API.delete(`/departments-teams/teams/${id}`);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete team');
      }
    }
  };

  const handleMemberToggle = (employeeId, isEditing = false) => {
    if (isEditing) {
      const current = editTeam.members?.map(m => m._id || m) || [];
      const updated = current.includes(employeeId) ? current.filter(id => id !== employeeId) : [...current, employeeId];
      setEditTeam({ ...editTeam, members: updated });
    } else {
      const current = teamForm.members;
      const updated = current.includes(employeeId) ? current.filter(id => id !== employeeId) : [...current, employeeId];
      setTeamForm({ ...teamForm, members: updated });
    }
  };

  const eligibleLeaders = employees.filter(e => e.role === 'OrgAdmin' || e.role === 'CRMExecutive' || e.role === 'SuperAdmin');

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Departments & Teams Management</h2>
          <p className="text-sm text-slate-400">Configure organization departments from Master Configuration, teams, and assignments.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => { setDeptModalError(''); setIsDeptModalOpen(true); }}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs shadow"
          >
            <Plus className="w-4 h-4" />
            <span>Assign Department</span>
          </button>
          <button
            onClick={() => { setTeamModalError(''); setIsTeamModalOpen(true); }}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs shadow"
          >
            <Plus className="w-4 h-4" />
            <span>Create Team</span>
          </button>
        </div>
      </div>

      {globalError && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-4 rounded-xl text-xs font-semibold flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{globalError}</span>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search department or team..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <span className="text-xs font-semibold text-slate-400 uppercase">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('departments')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'departments' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          Departments ({departments.length})
        </button>
        <button
          onClick={() => setActiveTab('teams')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'teams' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          Teams ({teams.length})
        </button>
      </div>

      {/* Departments View */}
      {activeTab === 'departments' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/60 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase">
                <th className="py-4 px-6">Department Name</th>
                <th className="py-4 px-6">Code</th>
                <th className="py-4 px-6">Description</th>
                <th className="py-4 px-6">Employee Count</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-sm">
              {departments.length === 0 ? (
                <tr><td colSpan="6" className="py-8 text-center text-slate-500">No departments found matching criteria.</td></tr>
              ) : (
                departments.map((d) => (
                  <tr key={d._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-6 font-bold text-white">{d.name}</td>
                    <td className="py-4 px-6 font-mono text-xs text-indigo-400">{d.code}</td>
                    <td className="py-4 px-6 text-slate-400 text-xs">{d.description || 'N/A'}</td>
                    <td className="py-4 px-6 font-mono text-xs text-slate-200">{d.employeeCount || 0} Members ({d.teamsCount || 0} Teams)</td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${d.isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                        {d.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => { setEditDeptModalError(''); setEditDept(d); }}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
                        title="Edit Description"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleDeptStatus(d)}
                        className={`p-2 rounded-xl ${d.isActive ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400' : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400'}`}
                        title={d.isActive ? 'Deactivate Department' : 'Activate Department'}
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteDept(d._id, d.name)}
                        className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl"
                        title="Delete Department"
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
      )}

      {/* Teams View */}
      {activeTab === 'teams' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/60 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase">
                <th className="py-4 px-6">Team Name & Code</th>
                <th className="py-4 px-6">Department</th>
                <th className="py-4 px-6">Team Leader</th>
                <th className="py-4 px-6">Members Count</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-sm">
              {teams.length === 0 ? (
                <tr><td colSpan="6" className="py-8 text-center text-slate-500">No teams found matching criteria.</td></tr>
              ) : (
                teams.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-white">{t.name}</div>
                      <div className="font-mono text-[11px] text-indigo-400">{t.code}</div>
                    </td>
                    <td className="py-4 px-6 text-slate-300 text-xs">{t.departmentId?.name || 'N/A'}</td>
                    <td className="py-4 px-6 text-indigo-400 text-xs font-semibold">{t.teamLeaderId?.name || 'Unassigned'}</td>
                    <td className="py-4 px-6 font-mono text-xs text-slate-300">{t.members?.length || 0} Members</td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${t.isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                        {t.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => { setEditTeamModalError(''); setEditTeam(t); }}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
                        title="Edit Team"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleTeamStatus(t)}
                        className={`p-2 rounded-xl ${t.isActive ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400' : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400'}`}
                        title={t.isActive ? 'Deactivate Team' : 'Activate Team'}
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteTeam(t._id, t.name)}
                        className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl"
                        title="Delete Team"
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
      )}

      {/* Create Department Modal */}
      {isDeptModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Assign Department from Master Config</h3>
              <button onClick={() => setIsDeptModalOpen(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            {deptModalError && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-xl text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{deptModalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateDept} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Select Active Master Department *</label>
                <select
                  required
                  value={deptForm.masterDepartmentId}
                  onChange={handleMasterChange}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                >
                  <option value="">Choose department...</option>
                  {masterDepartments.map(m => <option key={m._id} value={m._id}>{m.name} ({m.code})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Department Code (Read-Only)</label>
                <input
                  type="text"
                  readOnly
                  value={selectedMaster?.code || ''}
                  className="w-full px-3.5 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-indigo-400 text-sm font-mono cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Optional Organization Description</label>
                <textarea
                  rows="2"
                  placeholder="Custom department description..."
                  value={deptForm.description}
                  onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-800">
                <button type="button" onClick={() => setIsDeptModalOpen(false)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl shadow">Assign Department</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Department Modal */}
      {editDept && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Edit Department: {editDept.name}</h3>
              <button onClick={() => setEditDept(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            {editDeptModalError && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-xl text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{editDeptModalError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateDept} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Master Department Name (Read-Only)</label>
                <input
                  type="text"
                  readOnly
                  value={editDept.name}
                  className="w-full px-3.5 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-slate-400 text-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Department Code (Read-Only)</label>
                <input
                  type="text"
                  readOnly
                  value={editDept.code || ''}
                  className="w-full px-3.5 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-indigo-400 text-sm font-mono cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Organization Description (Editable)</label>
                <textarea
                  rows="2"
                  value={editDept.description || ''}
                  onChange={(e) => setEditDept({ ...editDept, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                />
              </div>

              <div>
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={editDept.isActive}
                    onChange={(e) => setEditDept({ ...editDept, isActive: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-xs font-bold text-slate-200">Department Active Status</span>
                </label>
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-800">
                <button type="button" onClick={() => setEditDept(null)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl shadow">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Team Modal */}
      {isTeamModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-800 p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Create Team</h3>
              <button onClick={() => setIsTeamModalOpen(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            {teamModalError && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-xl text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{teamModalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Team Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Enterprise Sales Alpha"
                  value={teamForm.name}
                  onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Active Department *</label>
                <select
                  required
                  value={teamForm.departmentId}
                  onChange={(e) => setTeamForm({ ...teamForm, departmentId: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                >
                  {departments.filter(d => d.isActive).map(d => <option key={d._id} value={d._id}>{d.name} ({d.code})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Optional Team Description</label>
                <textarea
                  rows="2"
                  placeholder="Team scope and objectives..."
                  value={teamForm.description}
                  onChange={(e) => setTeamForm({ ...teamForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Team Leader (Optional)</label>
                <select
                  value={teamForm.teamLeaderId}
                  onChange={(e) => setTeamForm({ ...teamForm, teamLeaderId: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                >
                  <option value="">No leader assigned (assign later)</option>
                  {eligibleLeaders.map(l => <option key={l._id} value={l._id}>{l.name} ({l.role})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-2">Team Members (Optional Multi-Select)</label>
                <div className="max-h-40 overflow-y-auto space-y-1.5 p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  {employees.length === 0 ? (
                    <p className="text-xs text-slate-500">No employees available.</p>
                  ) : (
                    employees.map(emp => (
                      <label key={emp._id} className="flex items-center space-x-2.5 text-xs text-slate-300 cursor-pointer hover:bg-slate-900 p-1.5 rounded-lg">
                        <input
                          type="checkbox"
                          checked={teamForm.members.includes(emp._id)}
                          onChange={() => handleMemberToggle(emp._id, false)}
                          className="w-4 h-4 text-indigo-600 rounded"
                        />
                        <span>{emp.name} ({emp.designation || emp.role})</span>
                      </label>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-800">
                <button type="button" onClick={() => setIsTeamModalOpen(false)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-emerald-600 text-white font-semibold text-xs rounded-xl shadow">Save Team</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Team Modal */}
      {editTeam && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-800 p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Edit Team: {editTeam.name}</h3>
              <button onClick={() => setEditTeam(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            {editTeamModalError && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-xl text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{editTeamModalError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateTeam} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Team Code (Read-Only)</label>
                <input
                  type="text"
                  readOnly
                  value={editTeam.code || ''}
                  className="w-full px-3.5 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-indigo-400 text-sm font-mono cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Team Name *</label>
                <input
                  type="text"
                  required
                  value={editTeam.name}
                  onChange={(e) => setEditTeam({ ...editTeam, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Active Department *</label>
                <select
                  required
                  value={editTeam.departmentId?._id || editTeam.departmentId}
                  onChange={(e) => setEditTeam({ ...editTeam, departmentId: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                >
                  {departments.filter(d => d.isActive).map(d => <option key={d._id} value={d._id}>{d.name} ({d.code})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Team Description</label>
                <textarea
                  rows="2"
                  value={editTeam.description || ''}
                  onChange={(e) => setEditTeam({ ...editTeam, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Team Leader</label>
                <select
                  value={editTeam.teamLeaderId?._id || editTeam.teamLeaderId || ''}
                  onChange={(e) => setEditTeam({ ...editTeam, teamLeaderId: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                >
                  <option value="">No leader assigned</option>
                  {eligibleLeaders.map(l => <option key={l._id} value={l._id}>{l.name} ({l.role})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-2">Team Members (Multi-Select)</label>
                <div className="max-h-40 overflow-y-auto space-y-1.5 p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  {employees.map(emp => {
                    const currentMemberIds = editTeam.members?.map(m => m._id || m) || [];
                    return (
                      <label key={emp._id} className="flex items-center space-x-2.5 text-xs text-slate-300 cursor-pointer hover:bg-slate-900 p-1.5 rounded-lg">
                        <input
                          type="checkbox"
                          checked={currentMemberIds.includes(emp._id)}
                          onChange={() => handleMemberToggle(emp._id, true)}
                          className="w-4 h-4 text-indigo-600 rounded"
                        />
                        <span>{emp.name} ({emp.designation || emp.role})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={editTeam.isActive}
                    onChange={(e) => setEditTeam({ ...editTeam, isActive: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-xs font-bold text-slate-200">Team Active Status</span>
                </label>
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-800">
                <button type="button" onClick={() => setEditTeam(null)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl shadow">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
