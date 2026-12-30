import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Bot, Save, CheckCircle2, Cpu, DollarSign, Shield, RefreshCw, Key, AlertTriangle } from 'lucide-react';

const AI_FEATURE_LABELS = {
  leadScoring: 'Lead Scoring',
  callTranscription: 'Call Transcription',
  callSummary: 'Call Summary Extraction',
  sentimentAnalysis: 'Sentiment Analysis',
  followUpSuggestions: 'Follow-up Suggestions',
  dealInsights: 'Deal Risk Insights',
  emailAssistance: 'Email Assistance Generator',
  salesAnalytics: 'Sales Intelligence & Analytics',
};

export default function AIConfiguration() {
  const [config, setConfig] = useState(null);
  const [logs, setLogs] = useState([]);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [success, setSuccess] = useState(false);

  const fetchData = async () => {
    try {
      const res = await API.get('/system/ai-config');
      setConfig(res.data.config);
      setLogs(res.data.logs);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await API.put('/system/ai-config', {
        ...config,
        apiKey: apiKeyInput,
      });
      setApiKeyInput('');
      setSuccess(true);
      fetchData();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert('Failed to update AI configuration');
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await API.post('/system/ai-config/test');
      setTestResult(res.data);
      fetchData();
    } catch (err) {
      alert('Connection test failed');
    } finally {
      setTesting(false);
    }
  };

  const handleFeatureToggle = (key) => {
    setConfig({
      ...config,
      features: { ...config.features, [key]: !config.features[key] }
    });
  };

  if (!config) return <div className="p-6 text-slate-500">Loading AI configuration...</div>;

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">AI Configuration & Intelligence</h2>
          <p className="text-sm text-slate-500">Control AI-powered CRM capabilities globally and monitor token usage, cost, and request logs.</p>
        </div>
        <button
          onClick={handleSave}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow flex items-center space-x-1.5"
        >
          <Save className="w-4 h-4" />
          <span>Save AI Configuration</span>
        </button>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center space-x-3 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>AI configuration and encrypted credentials saved successfully.</span>
        </div>
      )}

      {testResult && (
        <div className={`p-4 rounded-xl text-xs font-semibold ${testResult.success ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
          {testResult.message}
        </div>
      )}

      {/* Usage & Cost Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Connection Status</p>
          <h3 className={`text-xl font-extrabold mt-1 ${config.connectionStatus === 'Connected' ? 'text-emerald-600' : 'text-amber-600'}`}>
            {config.connectionStatus}
          </h3>
          <span className="text-[10px] text-slate-500 mt-1 block">Masked Key: {config.maskedKey}</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Token Usage</p>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1">{config.monthlyTokenUsage?.toLocaleString()}</h3>
          <span className="text-[10px] text-indigo-600 font-semibold mt-1 block">Limit: {config.orgUsageLimitTokens?.toLocaleString()}</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Estimated Cost</p>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1">${config.estimatedCostUsd?.toFixed(2)}</h3>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">Pay-as-you-go</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Data Retention</p>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1">{config.dataRetentionDays} Days</h3>
          <span className="text-[10px] text-slate-500 mt-1 block">Privacy compliant</span>
        </div>
      </div>

      {/* Provider & Credentials */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="font-bold text-slate-900 text-base">AI Provider & Encrypted API Key</h3>
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testing}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center space-x-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{testing ? 'Testing...' : 'Test AI Connection'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">AI Provider</label>
            <input
              type="text"
              value={config.provider}
              onChange={(e) => setConfig({ ...config, provider: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Model Name</label>
            <input
              type="text"
              value={config.modelName}
              onChange={(e) => setConfig({ ...config, modelName: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Update API Key (Encrypted at rest)</label>
            <input
              type="password"
              placeholder="Enter new API key to overwrite..."
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
            />
          </div>
        </div>
      </div>

      {/* 8 Configurable AI Features */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 text-base">Configurable AI Features (8 Modules)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {config.features && Object.entries(config.features).map(([key, enabled]) => (
            <div
              key={key}
              onClick={() => handleFeatureToggle(key)}
              className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                enabled ? 'bg-indigo-50/50 border-indigo-200 text-indigo-900' : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={() => {}}
                  className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                />
                <span className="text-xs font-bold">{AI_FEATURE_LABELS[key] || key}</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                enabled ? 'bg-indigo-200 text-indigo-800' : 'bg-slate-200 text-slate-600'
              }`}>
                {enabled ? 'Active' : 'Disabled'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Prompt Templates */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 text-base">Prompt Templates</h3>
        <div className="space-y-3">
          {config.promptTemplates?.map((pt, idx) => (
            <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <h4 className="font-bold text-slate-800 text-xs">{pt.title}</h4>
              <p className="text-xs font-mono text-slate-600">{pt.prompt}</p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Request & Error Logs */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b font-bold text-slate-800 text-sm">
          AI Request & Error Telemetry Logs
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
              <th className="py-3 px-6">Timestamp</th>
              <th className="py-3 px-6">Feature</th>
              <th className="py-3 px-6">Tokens Used</th>
              <th className="py-3 px-6">Cost (USD)</th>
              <th className="py-3 px-6">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs font-mono">
            {logs.length === 0 ? (
              <tr><td colSpan="5" className="py-6 text-center text-slate-400 font-sans">No AI request logs recorded.</td></tr>
            ) : (
              logs.map((log) => (
                <tr key={log._id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-6 text-slate-500">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="py-3 px-6 font-bold text-slate-800 font-sans">{log.featureName}</td>
                  <td className="py-3 px-6">{log.tokensUsed}</td>
                  <td className="py-3 px-6">${log.costUsd?.toFixed(4)}</td>
                  <td className="py-3 px-6">
                    <span className={`px-2 py-0.5 rounded font-bold ${log.status === 'Success' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
