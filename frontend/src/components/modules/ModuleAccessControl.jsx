import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Sliders, Save, CheckCircle2, Copy, Building2, AlertTriangle } from 'lucide-react';

const CRM_MODULES_LIST = [
  { key: 'dashboard', label: 'Dashboard (Mandatory Core)', core: true },
  { key: 'marketing', label: 'Marketing' },
  { key: 'leads', label: 'Lead Management (Required for Activation)' },
  { key: 'contacts', label: 'Contact Management' },
  { key: 'accounts', label: 'Accounts' },
  { key: 'deals', label: 'Deal Pipeline (Requires Leads & Accounts)' },
  { key: 'tasks', label: 'Tasks & Follow-ups' },
  { key: 'communication', label: 'Communication' },
  { key: 'calendar', label: 'Calendar' },
  { key: 'products', label: 'Products & Services' },
  { key: 'quotations', label: 'Quotations (Requires Products & Deals)' },
  { key: 'finance', label: 'Finance & Invoices (Requires Accounts)' },
  { key: 'customers', label: 'Customer Management' },
  { key: 'reports', label: 'Reports & Analytics' },
  { key: 'automation', label: 'Workflow Automation' },
  { key: 'ai', label: 'AI Intelligence (Requires Leads)' },
  { key: 'integrations', label: 'External Integrations' },
];

export default function ModuleAccessControl() {
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [modules, setModules] = useState({});
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/organizations').then(res => {
      setOrganizations(res.data.organizations);
      if (res.data.organizations.length > 0) {
        const firstOrg = res.data.organizations[0];
        setSelectedOrgId(firstOrg._id);
        setModules(firstOrg.modulesEnabled || {});
      }
    }).catch(console.error);
  }, []);

  const handleOrgChange = (e) => {
    const orgId = e.target.value;
    setSelectedOrgId(orgId);
    const org = organizations.find(o => o._id === orgId);
    if (org) {
      setModules(org.modulesEnabled || {});
    }
    setError('');
  };

  const handleToggle = (key, core) => {
    setError('');
    if (core) {
      setError('Dependency Rule: Dashboard is a mandatory core module and cannot be disabled.');
      return;
    }

    // Dependency check for disabling parent modules
    if (key === 'leads' && modules.leads) {
      if (modules.deals || modules.ai) {
        setError('Dependency Error: Cannot disable Lead Management while Deal Pipeline or AI Intelligence remain enabled.');
        return;
      }
    }
    if (key === 'products' && modules.products) {
      if (modules.quotations) {
        setError('Dependency Error: Cannot disable Products & Services while Quotations remain enabled.');
        return;
      }
    }
    if (key === 'deals' && modules.deals) {
      if (modules.quotations) {
        setError('Dependency Error: Cannot disable Deal Pipeline while Quotations remain enabled.');
        return;
      }
    }
    if (key === 'accounts' && modules.accounts) {
      if (modules.finance) {
        setError('Dependency Error: Cannot disable Accounts while Finance & Invoices remain enabled.');
        return;
      }
    }

    // Dependency check for enabling dependent modules
    if (key === 'deals' && !modules.deals && !modules.leads) {
      setError('Dependency Error: Deal Pipeline requires Lead Management to be enabled first.');
      return;
    }
    if (key === 'quotations' && !modules.quotations && (!modules.products || !modules.deals)) {
      setError('Dependency Error: Quotations require Products & Services and Deal Pipeline to be enabled.');
      return;
    }
    if (key === 'finance' && !modules.finance && !modules.accounts) {
      setError('Dependency Error: Finance & Invoices requires Accounts module to be enabled.');
      return;
    }
    if (key === 'ai' && !modules.ai && !modules.leads) {
      setError('Dependency Error: AI Intelligence requires Lead Management module to be enabled.');
      return;
    }

    setModules({ ...modules, [key]: !modules[key] });
  };

  const handleBulkEnableAll = () => {
    setError('');
    const updated = {};
    CRM_MODULES_LIST.forEach(m => updated[m.key] = true);
    setModules(updated);
  };

  const handleBulkDisableAll = () => {
    setError('');
    const updated = {};
    CRM_MODULES_LIST.forEach(m => updated[m.key] = m.core);
    setModules(updated);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.put(`/organizations/${selectedOrgId}`, { modulesEnabled: modules });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update module configuration');
    }
  };

  const handleCopy = () => {
    const enabledList = Object.entries(modules).filter(([k, v]) => v).map(([k]) => k);
    navigator.clipboard.writeText(JSON.stringify(enabledList, null, 2));
    alert('Enabled modules list copied to clipboard!');
  };

  const enabledCount = Object.values(modules).filter(Boolean).length;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Module Management & Dependency Validation</h2>
          <p className="text-sm text-slate-500">Enable or disable CRM capabilities with automated parent-child dependency enforcement.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleCopy}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl flex items-center space-x-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Enabled Modules</span>
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow flex items-center space-x-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center space-x-3 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>Module configuration saved and dependencies validated successfully.</span>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl flex items-center space-x-3 text-sm font-semibold">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Select Organization & Bulk Actions */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-4 flex-1">
          <Building2 className="w-5 h-5 text-indigo-600 flex-shrink-0" />
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-400 uppercase">Target Organization Workspace</label>
            <select
              value={selectedOrgId}
              onChange={handleOrgChange}
              className="mt-1 w-full max-w-md bg-slate-50 border border-slate-200 text-slate-800 text-sm font-semibold rounded-xl px-3 py-2"
            >
              {organizations.map(o => (
                <option key={o._id} value={o._id}>{o.name} ({o.code})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleBulkEnableAll}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-xl"
          >
            Enable All
          </button>
          <button
            onClick={handleBulkDisableAll}
            className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-xs rounded-xl"
          >
            Disable All (Non-Core)
          </button>
          <span className="text-xs font-bold px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-xl">
            {enabledCount} of {CRM_MODULES_LIST.length} Enabled
          </span>
        </div>
      </div>

      {/* Module Catalogue Grid */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 text-base border-b pb-2">CRM Module Catalogue & Dependencies</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {CRM_MODULES_LIST.map((item) => {
            const isEnabled = modules[item.key] || false;
            return (
              <div
                key={item.key}
                onClick={() => handleToggle(item.key, item.core)}
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  isEnabled ? 'bg-indigo-50/50 border-indigo-200 text-indigo-900' : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    disabled={item.core}
                    onChange={() => {}}
                    className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                  />
                  <span className="text-xs font-bold">{item.label}</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isEnabled ? 'bg-indigo-200 text-indigo-800' : 'bg-slate-200 text-slate-600'
                }`}>
                  {isEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
