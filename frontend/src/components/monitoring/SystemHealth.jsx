import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Activity, Server, Database, Cpu, HardDrive, Mail, Bot, RefreshCw, CheckCircle2, AlertTriangle, XCircle, Clock } from 'lucide-react';

export default function SystemHealth() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchHealth = async () => {
    try {
      const res = await API.get('/system/health');
      setHealth(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    let interval;
    if (autoRefresh) {
      interval = setInterval(fetchHealth, 10000); // refresh every 10s
    }
    return () => clearInterval(interval);
  }, [autoRefresh]);

  if (loading || !health) {
    return <div className="p-8 text-center text-slate-500 font-medium">Running live system health telemetry probes...</div>;
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Healthy':
        return <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full inline-flex items-center space-x-1"><CheckCircle2 className="w-3.5 h-3.5" /><span>Healthy</span></span>;
      case 'Degraded':
        return <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full inline-flex items-center space-x-1"><AlertTriangle className="w-3.5 h-3.5" /><span>Degraded</span></span>;
      case 'Unhealthy':
        return <span className="px-3 py-1 bg-rose-100 text-rose-700 text-xs font-bold rounded-full inline-flex items-center space-x-1"><XCircle className="w-3.5 h-3.5" /><span>Unhealthy</span></span>;
      default:
        return <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full">Not Configured</span>;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h2 className="text-2xl font-bold text-slate-900">System Health & Telemetry</h2>
            {getStatusBadge(health.overallStatus)}
          </div>
          <p className="text-sm text-slate-500">Real-time infrastructure probes, latency tracking, and service heartbeat monitoring.</p>
        </div>
        <div className="flex items-center space-x-3">
          <label className="flex items-center space-x-2 text-xs font-semibold text-slate-600 bg-white px-3 py-2 rounded-xl border border-slate-200">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded"
            />
            <span>Auto-refresh (10s)</span>
          </label>
          <button
            onClick={fetchHealth}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs shadow transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Run Live Probe</span>
          </button>
        </div>
      </div>

      {/* Core Telemetry Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">System Uptime</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{Math.floor(health.uptimeSeconds / 60)} mins</h3>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">Active background workers</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">API Response Time</p>
          <h3 className="text-2xl font-extrabold text-indigo-600 mt-1">{health.apiResponseTimeMs} ms</h3>
          <span className="text-[10px] text-slate-500 mt-1 block">Measured latency</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Error Rate</p>
          <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">{health.errorRatePercent}%</h3>
          <span className="text-[10px] text-slate-500 mt-1 block">HTTP 5xx rate</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Database Latency</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{health.dbLatencyMs} ms</h3>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">MongoDB Atlas ping</span>
        </div>
      </div>

      {/* System Resources & Services Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Resource Telemetry */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-base border-b pb-2 flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-indigo-600" />
            <span>Server Resources & Workers</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-semibold text-slate-600">CPU Usage</span>
              <span className="font-bold text-slate-900">{health.cpuUsagePercent}%</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-semibold text-slate-600">Memory Usage</span>
              <span className="font-bold text-slate-900">{health.memoryUsagePercent}%</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-semibold text-slate-600">Worker Heartbeat</span>
              <span className="font-mono text-slate-700">{new Date(health.workerHeartbeat).toLocaleTimeString()}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-semibold text-slate-600">Pending / Failed Jobs</span>
              <span className="font-bold text-slate-900">{health.pendingJobs} / {health.failedJobs}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="font-semibold text-slate-600">Storage Usage</span>
              <span className="font-bold text-slate-900">{health.storageUsageMb} MB</span>
            </div>
          </div>
        </div>

        {/* Sub-Services Status */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-base border-b pb-2 flex items-center space-x-2">
            <Server className="w-5 h-5 text-indigo-600" />
            <span>Integrated Services Probes</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-semibold text-slate-600">MongoDB Atlas Cluster</span>
              {getStatusBadge(health.dbStatus)}
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-semibold text-slate-600">Brevo SMTP Relay</span>
              {getStatusBadge(health.brevoSmtpStatus)}
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-semibold text-slate-600">AI Intelligence Provider</span>
              {getStatusBadge(health.aiProviderStatus)}
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-semibold text-slate-600">Document File Storage (AWS S3)</span>
              {getStatusBadge(health.fileStorageStatus)}
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="font-semibold text-slate-600">Last Successful Backup</span>
              <span className="font-mono text-slate-700">{new Date(health.lastSuccessfulBackup).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="text-right text-[11px] font-mono text-slate-400">
        Last live telemetry probe check: {new Date(health.lastCheckedAt).toLocaleString()}
      </div>
    </div>
  );
}
