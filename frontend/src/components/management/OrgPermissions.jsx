import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Shield, Save, CheckCircle2, AlertTriangle, Users, RotateCcw } from 'lucide-react';

const PERMISSION_LEVELS = ['No Access', 'Read Only', 'Create & Edit', 'Full Access'];

export default function OrgPermissions() {
  const [employees, setEmployees] = useState([]);
  const [modulesEnabled, setModulesEnabled] = useState({});
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [currentPermissions, setCurrentPermissions] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async () => {
    try {
      const { data } = await API.get('/org-permissions');
      const emps = data.employees || [];
      setEmployees(emps);
      setModulesEnabled(data.modulesEnabled || {});
      if (emps.length > 0 && !selectedEmpId) {
        setSelectedEmpId(emps[0]._id);
        setCurrentPermissions(emps[0].permissions || {});
      } else if (selectedEmpId) {
        const found = emps.find(e => e._id === selectedEmpId);
        if (found) setCurrentPermissions(found.permissions || {});
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load employee permissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSelectEmployee = (empId) => {
    setSelectedEmpId(empId);
    setError('');
    setSuccess('');
    const found = employees.find(e => e._id === empId);
    if (found) {
      setCurrentPermissions(found.permissions || {});
    }
  };

  const handleLevelChange = (modKey, level) => {
    setCurrentPermissions(prev => ({
      ...prev,
      [modKey]: level
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedEmpId) return;
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await API.put(`/org-permissions/${selectedEmpId}`, { permissions: currentPermissions });
      setSuccess('Employee module permissions updated and persisted successfully.');
      setTimeout(() => setSuccess(''), 3000);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save employee permissions');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!selectedEmpId) return;
    if (window.confirm('Reset employee permissions to role defaults?')) {
      setError('');
      setSuccess('');
      try {
        await API.post(`/org-permissions/${selectedEmpId}/reset`);
        setSuccess('Employee permissions reset to default successfully.');
        setTimeout(() => setSuccess(''), 3000);
        fetchData();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to reset permissions');
      }
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading employee permissions...</div>;
  }

  const selectedEmployee = employees.find(e => e._id === selectedEmpId);

  // Filter modules enabled by Super Admin
  const activeModules = Object.entries(modulesEnabled).filter(([key, enabled]) => enabled === true);

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">CRM Executive Permissions Management</h2>
          <p className="text-sm text-slate-400">Configure granular module permissions for individual CRM Executive employees (subject to Super Admin ceilings).</p>
        </div>
        {selectedEmployee && (
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl flex items-center space-x-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Role Defaults</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow flex items-center space-x-1.5 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Permissions'}</span>
            </button>
          </div>
        )}
      </div>

      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl flex items-center space-x-3 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-4 rounded-xl text-xs font-semibold flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {employees.length === 0 ? (
        <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 text-center text-slate-500">
          No CRM Executive employees found in this organization. Provision employees first before configuring permissions.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Employee Selection Sidebar */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-sm p-4 space-y-3">
            <h3 className="font-bold text-white text-xs uppercase tracking-wider px-2">CRM Executive Employees</h3>
            <div className="space-y-1.5 max-h-[60vh] overflow-y-auto">
              {employees.map(emp => (
                <button
                  key={emp._id}
                  onClick={() => handleSelectEmployee(emp._id)}
                  className={`w-full text-left p-3 rounded-xl transition-all ${
                    selectedEmpId === emp._id ? 'bg-indigo-600 text-white shadow' : 'bg-slate-950/60 text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="font-bold text-xs">{emp.name}</div>
                  <div className="text-[11px] opacity-80 font-mono">{emp.employeeId} • {emp.designation}</div>
                  <span className={`inline-block mt-1 px-2 py-0.5 text-[9px] font-bold rounded ${
                    emp.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                  }`}>
                    {emp.status}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Granular Permission Matrix */}
          <div className="lg:col-span-2 bg-slate-900 rounded-2xl border border-slate-800 shadow-sm overflow-hidden p-6 space-y-6">
            {selectedEmployee ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="font-bold text-white text-base">Permissions for {selectedEmployee.name}</h3>
                    <p className="text-xs text-slate-400 font-mono">{selectedEmployee.email} ({selectedEmployee.employeeId})</p>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-full">CRM Executive</span>
                </div>

                <div className="space-y-4">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-950/60 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase">
                        <th className="py-3 px-4">Enabled Module</th>
                        <th className="py-3 px-4 text-center">Permission Level</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-sm">
                      {activeModules.length === 0 ? (
                        <tr><td colSpan="2" className="py-6 text-center text-slate-500">No modules enabled by Super Admin for this organization.</td></tr>
                      ) : (
                        activeModules.map(([modKey]) => {
                          const currentLevel = currentPermissions[modKey] || 'No Access';
                          return (
                            <tr key={modKey} className="hover:bg-slate-800/40 transition-colors">
                              <td className="py-3.5 px-4 font-bold text-white capitalize">{modKey}</td>
                              <td className="py-3.5 px-4 text-center">
                                <select
                                  value={currentLevel}
                                  onChange={(e) => handleLevelChange(modKey, e.target.value)}
                                  className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-indigo-500"
                                >
                                  {PERMISSION_LEVELS.map(level => (
                                    <option key={level} value={level}>{level}</option>
                                  ))}
                                </select>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-slate-500">Select an employee from the left panel to configure permissions.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
