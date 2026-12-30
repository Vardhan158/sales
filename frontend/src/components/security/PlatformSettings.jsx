import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Settings, Shield, Globe, Bell, Cpu, User, LogOut, Save, CheckCircle2, AlertTriangle, Key } from 'lucide-react';

export default function PlatformSettings() {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [profile, setProfile] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  // Profile password change form
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });

  const fetchData = async () => {
    try {
      const [setRes, sessRes, profRes] = await Promise.all([
        API.get('/config'),
        API.get('/auth/sessions'),
        API.get('/auth/profile')
      ]);
      setSettings(setRes.data);
      setSessions(sessRes.data);
      setProfile(profRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await API.put('/config', settings);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      fetchData();
    } catch (err) {
      alert('Failed to save settings');
    }
  };

  const handleRevokeSession = async (sessionId) => {
    try {
      await API.delete(`/auth/sessions/${sessionId}`);
      fetchData();
    } catch (err) {
      alert('Failed to revoke session');
    }
  };

  const handleRevokeAll = async () => {
    if (window.confirm('Terminate all active sessions across all devices?')) {
      try {
        await API.post('/auth/sessions/revoke-all');
        fetchData();
      } catch (err) {
        alert('Failed to revoke sessions');
      }
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put('/auth/change-password', pwdForm);
      alert(res.data.message || 'Password changed successfully');
      setPwdForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to change password');
    }
  };

  if (loading || !settings) {
    return <div className="p-8 text-center text-slate-500 font-medium">Loading platform configurations...</div>;
  }

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Platform Settings & Security Policies</h2>
          <p className="text-sm text-slate-500">Configure global platform settings, security compliance policies, notifications, and active sessions.</p>
        </div>
        <button
          onClick={handleSaveSettings}
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-indigo-600/30 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>Save All Settings</span>
        </button>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center space-x-3 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>Platform settings updated, validated, and persisted successfully in MongoDB.</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { key: 'general', label: 'General Settings', icon: Globe },
          { key: 'security', label: 'Security & Maintenance', icon: Shield },
          { key: 'system', label: 'System & Limits', icon: Cpu },
          { key: 'notifications', label: 'Notifications', icon: Bell },
          { key: 'profile', label: 'Profile Management', icon: User },
          { key: 'sessions', label: 'Active Sessions', icon: LogOut },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all ${
                activeTab === tab.key
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        {activeTab === 'general' && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 text-base border-b pb-2">General Platform Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Platform Name</label>
                <input
                  type="text"
                  value={settings.general?.platformName || ''}
                  onChange={(e) => setSettings({ ...settings, general: { ...settings.general, platformName: e.target.value } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Support Email</label>
                <input
                  type="email"
                  value={settings.general?.supportEmail || ''}
                  onChange={(e) => setSettings({ ...settings, general: { ...settings.general, supportEmail: e.target.value } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Support Phone</label>
                <input
                  type="text"
                  value={settings.general?.supportPhone || ''}
                  onChange={(e) => setSettings({ ...settings, general: { ...settings.general, supportPhone: e.target.value } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Default Currency</label>
                <input
                  type="text"
                  value={settings.general?.defaultCurrency || ''}
                  onChange={(e) => setSettings({ ...settings, general: { ...settings.general, defaultCurrency: e.target.value } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Default Timezone</label>
                <input
                  type="text"
                  value={settings.general?.defaultTimezone || ''}
                  onChange={(e) => setSettings({ ...settings, general: { ...settings.general, defaultTimezone: e.target.value } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Date Format</label>
                <input
                  type="text"
                  value={settings.general?.dateFormat || ''}
                  onChange={(e) => setSettings({ ...settings, general: { ...settings.general, dateFormat: e.target.value } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            <h3 className="font-bold text-slate-900 text-base border-b pb-2">Security Compliance & Maintenance Mode</h3>

            {/* Maintenance Mode Banner */}
            <div className={`p-4 rounded-xl border flex items-center justify-between ${
              settings.security?.maintenanceMode ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}>
              <div>
                <h4 className="font-bold text-sm">Platform Maintenance Mode</h4>
                <p className="text-xs text-slate-500 mt-0.5">When enabled, normal tenant business operations are blocked while Super Admin recovery access is preserved.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.security?.maintenanceMode || false}
                  onChange={(e) => setSettings({ ...settings, security: { ...settings.security, maintenanceMode: e.target.checked } })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Password Min Length</label>
                <input
                  type="number"
                  value={settings.security?.passwordMinLength || 10}
                  onChange={(e) => setSettings({ ...settings, security: { ...settings.security, passwordMinLength: parseInt(e.target.value) } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Session Timeout (Minutes)</label>
                <input
                  type="number"
                  value={settings.security?.sessionTimeoutMinutes || 30}
                  onChange={(e) => setSettings({ ...settings, security: { ...settings.security, sessionTimeoutMinutes: parseInt(e.target.value) } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Max Login Attempts</label>
                <input
                  type="number"
                  value={settings.security?.maxLoginAttempts || 5}
                  onChange={(e) => setSettings({ ...settings, security: { ...settings.security, maxLoginAttempts: parseInt(e.target.value) } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.security?.mandatoryMfa !== false}
                  onChange={(e) => setSettings({ ...settings, security: { ...settings.security, mandatoryMfa: e.target.checked } })}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
                <span className="text-xs font-bold text-slate-800">Enforce Mandatory Super Admin MFA (OTP Verification)</span>
              </label>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 text-base border-b pb-2">System Limits & Data Retention</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Max Upload Size (MB)</label>
                <input
                  type="number"
                  value={settings.system?.maxUploadSizeMb || 25}
                  onChange={(e) => setSettings({ ...settings, system: { ...settings.system, maxUploadSizeMb: parseInt(e.target.value) } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Data Retention (Days)</label>
                <input
                  type="number"
                  value={settings.system?.dataRetentionDays || 90}
                  onChange={(e) => setSettings({ ...settings, system: { ...settings.system, dataRetentionDays: parseInt(e.target.value) } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Audit Log Retention (Days)</label>
                <input
                  type="number"
                  value={settings.system?.auditLogRetentionDays || 365}
                  onChange={(e) => setSettings({ ...settings, system: { ...settings.system, auditLogRetentionDays: parseInt(e.target.value) } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 text-base border-b pb-2">System Notification Preferences</h3>
            <div className="space-y-3">
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.notifications?.emailAlertsEnabled !== false}
                  onChange={(e) => setSettings({ ...settings, notifications: { ...settings.notifications, emailAlertsEnabled: e.target.checked } })}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
                <span className="text-xs font-bold text-slate-800">Enable System Email Alerts via Brevo SMTP</span>
              </label>

              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.notifications?.dailyDigestSummary !== false}
                  onChange={(e) => setSettings({ ...settings, notifications: { ...settings.notifications, dailyDigestSummary: e.target.checked } })}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
                <span className="text-xs font-bold text-slate-800">Receive Daily Operational Digest Summary</span>
              </label>
            </div>
          </div>
        )}

        {activeTab === 'profile' && profile && (
          <div className="space-y-6">
            <h3 className="font-bold text-slate-900 text-base border-b pb-2">Super Admin Profile & Credentials</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="p-4 bg-slate-50 rounded-xl border">
                <span className="text-xs text-slate-400 uppercase font-bold block">Name</span>
                <span className="font-bold text-slate-800">{profile.name}</span>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border">
                <span className="text-xs text-slate-400 uppercase font-bold block">Email</span>
                <span className="font-mono text-slate-800">{profile.email}</span>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4 pt-4 border-t">
              <h4 className="font-bold text-slate-900 text-sm">Change Super Admin Password</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={pwdForm.currentPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">New Secure Password</label>
                  <input
                    type="password"
                    required
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>
              <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl shadow">Update Password</button>
            </form>
          </div>
        )}

        {activeTab === 'sessions' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base">Active Sessions & Devices</h3>
              <button
                onClick={handleRevokeAll}
                className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl"
              >
                Log Out From All Devices
              </button>
            </div>

            <div className="space-y-3">
              {sessions.map((sess) => (
                <div key={sess._id} className="p-4 bg-slate-50 rounded-xl border flex items-center justify-between">
                  <div>
                    <div className="font-mono text-xs font-bold text-slate-800">IP: {sess.ipAddress}</div>
                    <div className="text-[11px] text-slate-400">Authenticated: {new Date(sess.createdAt).toLocaleString()}</div>
                  </div>
                  <button
                    onClick={() => handleRevokeSession(sess._id)}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl"
                  >
                    Revoke Session
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
