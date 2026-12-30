import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Link2, CheckCircle2, Shield, RefreshCw, X, Trash2, Key, AlertTriangle } from 'lucide-react';

export default function Integrations() {
  const [integrations, setIntegrations] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState({
    apiKey: '',
    apiSecret: '',
    webhookUrl: '',
    webhookSecret: '',
    verifyWebhookSignature: true,
    preventDuplicateEvents: true,
    retryAttempts: 3
  });
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const fetchIntegrations = async () => {
    try {
      const res = await API.get('/system/integrations');
      setIntegrations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const handleOpenConfig = (item) => {
    setSelectedItem(item);
    setFormData({
      apiKey: item.apiKey || '',
      apiSecret: item.apiSecret || '',
      webhookUrl: item.webhookUrl || '',
      webhookSecret: item.webhookSecret || '',
      verifyWebhookSignature: item.verifyWebhookSignature !== undefined ? item.verifyWebhookSignature : true,
      preventDuplicateEvents: item.preventDuplicateEvents !== undefined ? item.preventDuplicateEvents : true,
      retryAttempts: item.retryAttempts || 3,
    });
    setTestResult(null);
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/system/integrations/${selectedItem._id}`, formData);
      setSelectedItem(null);
      fetchIntegrations();
    } catch (err) {
      alert('Failed to update integration credentials');
    }
  };

  const handleTestConnection = async (id) => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await API.post(`/system/integrations/${id}/test`);
      setTestResult(res.data);
      fetchIntegrations();
    } catch (err) {
      alert('Connection test failed');
    } finally {
      setTesting(false);
    }
  };

  const handleDisconnect = async (id, name, isEmail) => {
    if (isEmail) {
      alert('Brevo SMTP email integration is a mandatory core service and cannot be disconnected.');
      return;
    }
    if (window.confirm(`Disconnect and revoke credentials for "${name}"?`)) {
      try {
        await API.delete(`/system/integrations/${id}`);
        fetchIntegrations();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to disconnect integration');
      }
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Integration Management</h2>
        <p className="text-sm text-slate-500">Manage platform-supported third-party integrations with encrypted credential storage.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {integrations.map((item) => {
          const isConnected = item.connectionStatus === 'Connected';
          return (
            <div key={item._id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Link2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{item.serviceName}</h3>
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    isConnected ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {item.connectionStatus}
                  </span>
                </div>

                <p className="text-xs text-slate-600">{item.description}</p>
                <p className="text-xs font-mono text-slate-500">API Key: {item.maskedKey}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => handleOpenConfig(item)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow"
                >
                  Configure Credentials
                </button>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleTestConnection(item._id)}
                    disabled={testing}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                    title="Test Connection"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDisconnect(item._id, item.serviceName, item.providerKey === 'email')}
                    className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl"
                    title="Disconnect"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Configure Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 my-8">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Key className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-lg">Configure: {selectedItem.serviceName}</h3>
              </div>
              <button onClick={() => setSelectedItem(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {testResult && (
                <div className={`p-3 rounded-xl text-xs font-semibold ${testResult.success ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                  {testResult.message}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">API Key / Client ID</label>
                <input
                  type="text"
                  placeholder="e.g. sk_live_..."
                  value={formData.apiKey}
                  onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">API Secret / Token</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.apiSecret}
                  onChange={(e) => setFormData({ ...formData, apiSecret: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Webhook URL</label>
                <input
                  type="text"
                  placeholder="https://api.kgscrm.com/webhook"
                  value={formData.webhookUrl}
                  onChange={(e) => setFormData({ ...formData, webhookUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Webhook Secret Signature</label>
                <input
                  type="text"
                  placeholder="whsec_..."
                  value={formData.webhookSecret}
                  onChange={(e) => setFormData({ ...formData, webhookSecret: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>

              <div className="space-y-2 pt-2 border-t">
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={formData.verifyWebhookSignature}
                    onChange={(e) => setFormData({ ...formData, verifyWebhookSignature: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-xs font-bold text-slate-800">Verify Webhook Signature (HMAC)</span>
                </label>

                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={formData.preventDuplicateEvents}
                    onChange={(e) => setFormData({ ...formData, preventDuplicateEvents: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-xs font-bold text-slate-800">Prevent Duplicate Event Processing (Idempotency)</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Retry Attempts on Failure</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={formData.retryAttempts}
                  onChange={(e) => setFormData({ ...formData, retryAttempts: parseInt(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t">
                <button type="button" onClick={() => setSelectedItem(null)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-xl shadow">Save Credentials</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
