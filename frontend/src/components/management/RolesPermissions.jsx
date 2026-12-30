import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Shield, Save, CheckCircle2, Copy } from 'lucide-react';

const MODULE_LABELS = {
  dashboard: 'Dashboard',
  leadManagement: 'Lead Management',
  contacts: 'Contacts',
  accounts: 'Accounts',
  marketing: 'Marketing',
  dealsPipeline: 'Deals & Pipeline',
  tasksFollowUps: 'Tasks & Follow-ups',
  communication: 'Communication',
  calendar: 'Calendar',
  productsServices: 'Products & Services',
  quotations: 'Quotations',
  finance: 'Finance',
  customerManagement: 'Customer Management',
  reportsAnalytics: 'Reports & Analytics',
  automation: 'Automation',
};

export default function RolesPermissions() {
  const [roles, setRoles] = useState([]);
  const [selectedRoleIndex, setSelectedRoleIndex] = useState(2); // default to CRM Executive
  const [success, setSuccess] = useState(false);

  const fetchRoles = async () => {
    try {
      const res = await API.get('/system/roles');
      setRoles(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  if (roles.length === 0) {
    return <div className="p-6 text-slate-500">Loading roles & permissions matrix...</div>;
  }

  const currentRole = roles[selectedRoleIndex];

  const handleModuleChange = (modKey, value) => {
    const updated = { ...currentRole };
    updated.modules[modKey] = value;
    const newRoles = [...roles];
    newRoles[selectedRoleIndex] = updated;
    setRoles(newRoles);
  };

  const handleSensitiveChange = (actionKey, value) => {
    const updated = { ...currentRole };
    updated.sensitiveActions[actionKey] = value;
    const newRoles = [...roles];
    newRoles[selectedRoleIndex] = updated;
    setRoles(newRoles);
  };

  const handleSave = async () => {
    try {
      await API.put(`/system/roles/${currentRole._id}`, {
        modules: currentRole.modules,
        sensitiveActions: currentRole.sensitiveActions,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert('Failed to save permission matrix');
    }
  };

  const handleCopyConfig = () => {
    navigator.clipboard.writeText(JSON.stringify(currentRole.modules, null, 2));
    alert('Permission configuration copied to clipboard!');
  };

  // Count summary
  const counts = Object.values(currentRole.modules).reduce((acc, val) => {
    if (val === 'No Access') acc.noAccess++;
    if (val === 'Read Only') acc.readOnly++;
    if (val === 'Read & Edit') acc.edit++;
    return acc;
  }, { noAccess: 0, readOnly: 0, edit: 0 });

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Roles & Permissions</h2>
          <p className="text-sm text-slate-500">Implement role-based access control with dynamic module and page-level permissions.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleCopyConfig}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl flex items-center space-x-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Configuration</span>
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow flex items-center space-x-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Matrix Changes</span>
          </button>
        </div>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center space-x-3 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>Role permissions updated and audited successfully.</span>
        </div>
      )}

      {/* Role Selection Tabs */}
      <div className="flex space-x-3">
        {roles.map((r, idx) => (
          <button
            key={r._id}
            onClick={() => setSelectedRoleIndex(idx)}
            className={`px-5 py-3 rounded-2xl text-sm font-bold border transition-all ${
              selectedRoleIndex === idx
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {r.roleName}
          </button>
        ))}
      </div>

      {/* Summary Chips */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-6 text-xs font-bold text-slate-600">
        <span>Role: <strong className="text-indigo-600">{currentRole.roleName}</strong> ({currentRole.description})</span>
        <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg">{counts.noAccess} No Access</span>
        <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg">{counts.readOnly} Read Only</span>
        <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg">{counts.edit} Read & Edit</span>
      </div>

      {/* Interactive Permission Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-4 px-6">Module / Feature</th>
              <th className="py-4 px-6 text-center">No Access</th>
              <th className="py-4 px-6 text-center">Read Only</th>
              <th className="py-4 px-6 text-center">Read & Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {Object.entries(currentRole.modules).map(([modKey, perm]) => (
              <tr key={modKey} className="hover:bg-slate-50/50 transition-colors">
                <td className="py-4 px-6 font-bold text-slate-900">{MODULE_LABELS[modKey] || modKey}</td>
                <td className="py-4 px-6 text-center">
                  <input
                    type="radio"
                    name={modKey}
                    checked={perm === 'No Access'}
                    onChange={() => handleModuleChange(modKey, 'No Access')}
                    className="w-4 h-4 text-indigo-600 cursor-pointer"
                  />
                </td>
                <td className="py-4 px-6 text-center">
                  <input
                    type="radio"
                    name={modKey}
                    checked={perm === 'Read Only'}
                    onChange={() => handleModuleChange(modKey, 'Read Only')}
                    className="w-4 h-4 text-indigo-600 cursor-pointer"
                  />
                </td>
                <td className="py-4 px-6 text-center">
                  <input
                    type="radio"
                    name={modKey}
                    checked={perm === 'Read & Edit'}
                    onChange={() => handleModuleChange(modKey, 'Read & Edit')}
                    className="w-4 h-4 text-indigo-600 cursor-pointer"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Sensitive Actions */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 text-base">Sensitive Actions (Explicit Privileges Required)</h3>
        <div className="grid grid-cols-3 gap-4">
          <label className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={currentRole.sensitiveActions?.approval || false}
              onChange={(e) => handleSensitiveChange('approval', e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded"
            />
            <span className="text-xs font-bold text-slate-800">Approval Privilege</span>
          </label>

          <label className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={currentRole.sensitiveActions?.deletion || false}
              onChange={(e) => handleSensitiveChange('deletion', e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded"
            />
            <span className="text-xs font-bold text-slate-800">Deletion Privilege</span>
          </label>

          <label className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={currentRole.sensitiveActions?.export || false}
              onChange={(e) => handleSensitiveChange('export', e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded"
            />
            <span className="text-xs font-bold text-slate-800">Export Privilege</span>
          </label>
        </div>
      </div>
    </div>
  );
}
