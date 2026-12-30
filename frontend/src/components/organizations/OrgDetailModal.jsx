import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { X, Building2, Users, Sliders, Shield, History, Ban, Archive, CheckCircle } from 'lucide-react';

export default function OrgDetailModal({ orgId, onClose, onUpdate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details'); // details, modules, users, activity
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});

  const fetchDetail = async () => {
    try {
      const res = await API.get(`/organizations/${orgId}`);
      setData(res.data);
      setFormData(res.data.org);
    } catch (error) {
      console.error('Failed to load org details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [orgId]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/organizations/${orgId}`, formData);
      setEditMode(false);
      fetchDetail();
      onUpdate();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update organization');
    }
  };

  const handleStatusChange = async (status) => {
    if (window.confirm(`Are you sure you want to change organization status to ${status}?`)) {
      try {
        await API.patch(`/organizations/${orgId}/status`, { status });
        fetchDetail();
        onUpdate();
      } catch (err) {
        alert('Failed to change organization status');
      }
    }
  };

  if (loading || !data) {
    return (
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl p-8 shadow-2xl">Loading organization workspace...</div>
      </div>
    );
  }

  const { org, admins, activityLogs } = data;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 my-8">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-bold text-lg">{org.name}</h3>
              <p className="text-xs text-indigo-400 font-mono">Code: {org.code} | Domain: {org.domain}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6">
          <button
            onClick={() => setActiveTab('details')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'details' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Organization Details
          </button>
          <button
            onClick={() => setActiveTab('modules')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'modules' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Module Access Control
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'users' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Organization Users ({admins.length})
          </button>
          <button
            onClick={() => setActiveTab('activity')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'activity' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Activity Audit Trail
          </button>
        </div>

        <div className="p-6 max-h-[65vh] overflow-y-auto space-y-6">
          {activeTab === 'details' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <p className="text-xs text-slate-400 uppercase font-semibold">Status & Subscription</p>
                  <p className="text-base font-bold text-slate-900 mt-0.5">{org.status} — <span className="text-indigo-600">{org.subscriptionTier}</span></p>
                </div>
                <div className="flex space-x-2">
                  {org.status !== 'Active' && (
                    <button onClick={() => handleStatusChange('Active')} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-xl shadow flex items-center">
                      <CheckCircle className="w-3.5 h-3.5 mr-1" /> Activate
                    </button>
                  )}
                  {org.status !== 'Suspended' && (
                    <button onClick={() => handleStatusChange('Suspended')} className="px-3 py-1.5 bg-amber-600 text-white text-xs font-semibold rounded-xl shadow flex items-center">
                      <Ban className="w-3.5 h-3.5 mr-1" /> Suspend
                    </button>
                  )}
                  {org.status !== 'Archived' && (
                    <button onClick={() => handleStatusChange('Archived')} className="px-3 py-1.5 bg-slate-700 text-white text-xs font-semibold rounded-xl shadow flex items-center">
                      <Archive className="w-3.5 h-3.5 mr-1" /> Archive
                    </button>
                  )}
                </div>
              </div>

              {editMode ? (
                <form onSubmit={handleSave} className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-800 text-sm">Edit Organization Settings</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Name</label>
                      <input type="text" value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Domain</label>
                      <input type="text" value={formData.domain || ''} onChange={(e) => setFormData({ ...formData, domain: e.target.value })} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Max Users</label>
                      <input type="number" value={formData.maxUsers || 50} onChange={(e) => setFormData({ ...formData, maxUsers: parseInt(e.target.value) })} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Currency</label>
                      <input type="text" value={formData.defaultCurrency || ''} onChange={(e) => setFormData({ ...formData, defaultCurrency: e.target.value })} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm" />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2 pt-2">
                    <button type="button" onClick={() => setEditMode(false)} className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg">Cancel</button>
                    <button type="submit" className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg shadow">Save Changes</button>
                  </div>
                </form>
              ) : (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-center">
                  <div className="grid grid-cols-2 gap-6 text-xs">
                    <div>
                      <span className="text-slate-400 uppercase font-semibold">Industry & Type</span>
                      <p className="font-bold text-slate-800 mt-0.5">{org.industry} — {org.orgType}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 uppercase font-semibold">Time Zone & Currency</span>
                      <p className="font-bold text-slate-800 mt-0.5">{org.timeZone} | {org.defaultCurrency}</p>
                    </div>
                  </div>
                  <button onClick={() => setEditMode(true)} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-xl shadow">Edit</button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'modules' && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 text-sm">Organization CRM Module Access</h4>
              <div className="grid grid-cols-2 gap-3">
                {org.modulesEnabled && Object.entries(org.modulesEnabled).map(([mod, enabled]) => (
                  <div key={mod} className={`p-3 rounded-xl border flex items-center justify-between ${
                    enabled ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}>
                    <span className="text-xs font-bold capitalize">{mod}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${enabled ? 'bg-emerald-200 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                      {enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 text-sm">Assigned Administrators</h4>
              <div className="space-y-2">
                {admins.map((adm) => (
                  <div key={adm._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{adm.name}</p>
                      <p className="text-xs text-slate-500">{adm.email}</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 font-semibold rounded-md">{adm.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 text-sm">Organization Activity Audit Trail</h4>
              <div className="space-y-2">
                {activityLogs.map((log) => (
                  <div key={log._id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex justify-between items-center">
                    <div>
                      <p className="font-bold text-slate-800">{log.action}</p>
                      <p className="text-slate-500 mt-0.5">{log.details}</p>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400">{new Date(log.createdAt).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold rounded-xl">Close</button>
        </div>
      </div>
    </div>
  );
}
