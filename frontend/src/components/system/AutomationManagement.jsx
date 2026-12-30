import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Workflow, Plus, Share2, CheckCircle, Ban, Trash2, X, Activity, AlertTriangle } from 'lucide-react';

export default function AutomationManagement() {
  const [activeTab, setActiveTab] = useState('templates'); // templates, logs
  const [templates, setTemplates] = useState([]);
  const [logs, setLogs] = useState([]);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    trigger: 'New lead created',
    condition: 'Lead source is website',
    action: 'Assign executive and create follow-up task',
    category: 'Leads',
  });
  const [error, setError] = useState('');

  const fetchAutomations = async () => {
    try {
      const res = await API.get('/automation');
      setTemplates(res.data.templates);
      setLogs(res.data.logs);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAutomations();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/automation', formData);
      setIsAddOpen(false);
      setFormData({ name: '', trigger: 'New lead created', condition: 'Lead source is website', action: 'Assign executive and create follow-up task', category: 'Leads' });
      fetchAutomations();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create automation template');
    }
  };

  const handleToggleActive = async (id, currentStatus) => {
    try {
      await API.put(`/automation/${id}`, { isActive: !currentStatus });
      fetchAutomations();
    } catch (err) {
      alert('Failed to update template status');
    }
  };

  const handleShare = async (id, name) => {
    try {
      await API.post(`/automation/${id}/share`);
      alert(`Automation template "${name}" successfully shared with organization tenants.`);
      fetchAutomations();
    } catch (err) {
      alert('Failed to share template');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete template "${name}"?`)) {
      try {
        await API.delete(`/automation/${id}`);
        fetchAutomations();
      } catch (err) {
        alert('Failed to delete template');
      }
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Automation Management</h2>
          <p className="text-sm text-slate-500">Configure global automation templates for different CRM processes.</p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-indigo-600/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Create Template</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('templates')}
          className={`py-3 px-5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'templates' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Global Automation Templates ({templates.length})
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`py-3 px-5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'logs' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Execution History & Logs ({logs.length})
        </button>
      </div>

      {activeTab === 'templates' && (
        <div className="space-y-4">
          {templates.map((tpl) => (
            <div key={tpl._id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0 mt-1">
                  <Workflow className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <h3 className="font-bold text-slate-900 text-base">{tpl.name}</h3>
                    <span className="px-2.5 py-0.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-md">{tpl.category}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${tpl.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {tpl.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    <strong className="text-slate-700">Trigger:</strong> {tpl.trigger} | <strong className="text-slate-700">Condition:</strong> {tpl.condition}
                  </p>
                  <p className="text-xs text-indigo-600 font-medium">
                    <strong>Action:</strong> {tpl.action}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 self-end md:self-center">
                <button
                  onClick={() => handleShare(tpl._id, tpl.name)}
                  className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs rounded-xl flex items-center space-x-1"
                  title="Share with Organizations"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share ({tpl.sharedCount})</span>
                </button>
                <button
                  onClick={() => handleToggleActive(tpl._id, tpl.isActive)}
                  className={`p-2 rounded-xl ${tpl.isActive ? 'bg-amber-50 text-amber-700 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
                  title={tpl.isActive ? 'Deactivate' : 'Activate'}
                >
                  {tpl.isActive ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => handleDelete(tpl._id, tpl.name)}
                  className="p-2 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl"
                  title="Delete Template"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-4 px-6">Timestamp</th>
                <th className="py-4 px-6">Template Name</th>
                <th className="py-4 px-6">Target Entity</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Execution Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 font-mono text-xs text-slate-500">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="py-4 px-6 font-bold text-slate-900">{log.templateName}</td>
                  <td className="py-4 px-6 font-mono text-xs text-indigo-600">{log.targetEntity}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      log.status === 'Success' ? 'bg-emerald-100 text-emerald-700' :
                      log.status === 'Retry' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-600 text-xs">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Template Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-lg">Create Automation Template</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {error && <div className="bg-rose-50 text-rose-700 p-3 rounded-xl text-sm border border-rose-200">{error}</div>}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Template Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VIP Lead Fast-Track"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  <option value="Leads">Leads</option>
                  <option value="Deals">Deals</option>
                  <option value="Tasks">Tasks</option>
                  <option value="Finance">Finance</option>
                  <option value="Renewals">Renewals</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Trigger *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. New lead created"
                  value={formData.trigger}
                  onChange={(e) => setFormData({ ...formData, trigger: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Condition *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lead value > $10,000"
                  value={formData.condition}
                  onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Action *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Assign to senior executive and priority alert"
                  value={formData.action}
                  onChange={(e) => setFormData({ ...formData, action: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t">
                <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-xl shadow">Create Template</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
