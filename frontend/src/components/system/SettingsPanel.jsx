import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Settings, Shield, Server, Save, CheckCircle2 } from 'lucide-react';

export default function SettingsPanel() {
  const [activeTab, setActiveTab] = useState('general'); // general, security, system
  const [config, setConfig] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    API.get('/config').then(res => setConfig(res.data)).catch(console.error);
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put('/config', config);
      setConfig(res.data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert('Failed to update platform settings');
    }
  };

  if (!config) return <div className="p-6 text-slate-500">Loading platform settings...</div>;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Platform Settings</h2>
          <p className="text-sm text-slate-500">Manage global platform-level configurations across general, security, and system parameters.</p>
        </div>
        <button
          onClick={handleSave}
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-indigo-600/30 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>Save Settings</span>
        </button>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center space-x-3 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>Platform settings updated and audited successfully.</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('general')}
          className={`py-3 px-6 text-xs font-bold border-b-2 transition-all flex items-center space-x-2 ${
            activeTab === 'general' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>General Settings</span>
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`py-3 px-6 text-xs font-bold border-b-2 transition-all flex items-center space-x-2 ${
            activeTab === 'security' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Security Settings</span>
        </button>
        <button
          onClick={() => setActiveTab('system')}
          className={`py-3 px-6 text-xs font-bold border-b-2 transition-all flex items-center space-x-2 ${
            activeTab === 'system' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Server className="w-4 h-4" />
          <span>System Settings</span>
        </button>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        {activeTab === 'general' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Platform Name</label>
              <input
                type="text"
                value={config.generalSettings?.platformName || ''}
                onChange={(e) => setConfig({
                  ...config,
                  generalSettings: { ...config.generalSettings, platformName: e.target.value }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Default Language</label>
              <input
                type="text"
                value={config.generalSettings?.defaultLanguage || ''}
                onChange={(e) => setConfig({
                  ...config,
                  generalSettings: { ...config.generalSettings, defaultLanguage: e.target.value }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Default Time Zone</label>
              <input
                type="text"
                value={config.generalSettings?.defaultTimeZone || ''}
                onChange={(e) => setConfig({
                  ...config,
                  generalSettings: { ...config.generalSettings, defaultTimeZone: e.target.value }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Default Currency</label>
              <input
                type="text"
                value={config.generalSettings?.defaultCurrency || ''}
                onChange={(e) => setConfig({
                  ...config,
                  generalSettings: { ...config.generalSettings, defaultCurrency: e.target.value }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Support Email</label>
              <input
                type="email"
                value={config.generalSettings?.supportEmail || ''}
                onChange={(e) => setConfig({
                  ...config,
                  generalSettings: { ...config.generalSettings, supportEmail: e.target.value }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Support Phone</label>
              <input
                type="text"
                value={config.generalSettings?.supportPhone || ''}
                onChange={(e) => setConfig({
                  ...config,
                  generalSettings: { ...config.generalSettings, supportPhone: e.target.value }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Password Policy</label>
              <input
                type="text"
                value={config.securitySettings?.passwordPolicy || ''}
                onChange={(e) => setConfig({
                  ...config,
                  securitySettings: { ...config.securitySettings, passwordPolicy: e.target.value }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Session Timeout (Minutes)</label>
              <input
                type="number"
                value={config.securitySettings?.sessionTimeoutMinutes || 60}
                onChange={(e) => setConfig({
                  ...config,
                  securitySettings: { ...config.securitySettings, sessionTimeoutMinutes: parseInt(e.target.value) }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Maximum Login Attempts</label>
              <input
                type="number"
                value={config.securitySettings?.maxLoginAttempts || 5}
                onChange={(e) => setConfig({
                  ...config,
                  securitySettings: { ...config.securitySettings, maxLoginAttempts: parseInt(e.target.value) }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Account Lockout Duration (Minutes)</label>
              <input
                type="number"
                value={config.securitySettings?.accountLockoutDurationMinutes || 30}
                onChange={(e) => setConfig({
                  ...config,
                  securitySettings: { ...config.securitySettings, accountLockoutDurationMinutes: parseInt(e.target.value) }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div className="md:col-span-2 flex items-center space-x-3 pt-2">
              <input
                type="checkbox"
                id="req2fa"
                checked={config.securitySettings?.require2FA || false}
                onChange={(e) => setConfig({
                  ...config,
                  securitySettings: { ...config.securitySettings, require2FA: e.target.checked }
                })}
                className="w-4 h-4 text-indigo-600 rounded"
              />
              <label htmlFor="req2fa" className="text-sm font-semibold text-slate-800">Enforce Multi-Factor Authentication (MFA) for Super Admins</label>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">File Upload Limit (MB)</label>
              <input
                type="number"
                value={config.systemSettings?.fileUploadLimitMb || 25}
                onChange={(e) => setConfig({
                  ...config,
                  systemSettings: { ...config.systemSettings, fileUploadLimitMb: parseInt(e.target.value) }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Data Retention (Days)</label>
              <input
                type="number"
                value={config.systemSettings?.dataRetentionDays || 90}
                onChange={(e) => setConfig({
                  ...config,
                  systemSettings: { ...config.systemSettings, dataRetentionDays: parseInt(e.target.value) }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Default Organization Max Users</label>
              <input
                type="number"
                value={config.systemSettings?.defaultOrgMaxUsers || 50}
                onChange={(e) => setConfig({
                  ...config,
                  systemSettings: { ...config.systemSettings, defaultOrgMaxUsers: parseInt(e.target.value) }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div className="md:col-span-2 flex items-center space-x-3 pt-2">
              <input
                type="checkbox"
                id="maint"
                checked={config.systemSettings?.maintenanceMode || false}
                onChange={(e) => setConfig({
                  ...config,
                  systemSettings: { ...config.systemSettings, maintenanceMode: e.target.checked }
                })}
                className="w-4 h-4 text-indigo-600 rounded"
              />
              <label htmlFor="maint" className="text-sm font-semibold text-slate-800">Enable Global Maintenance Mode</label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
