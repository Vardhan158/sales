import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { BarChart3, Download, FileSpreadsheet, Shield, Activity, Users, Building2, Workflow, Link2, Bot, HelpCircle, Search } from 'lucide-react';
import * as XLSX from 'xlsx';

const REPORT_TYPES = [
  { key: 'organization', label: 'Organization Report', icon: Building2 },
  { key: 'user', label: 'User Account Activity', icon: Users },
  { key: 'module', label: 'Module Adoption', icon: BarChart3 },
  { key: 'activity', label: 'Organization Activity', icon: Activity },
  { key: 'automation', label: 'Automation Executions', icon: Workflow },
  { key: 'integration', label: 'Integration Status', icon: Link2 },
  { key: 'ai', label: 'AI Usage & Cost', icon: Bot },
  { key: 'security', label: 'Security & Failed Logins', icon: Shield },
  { key: 'support', label: 'Support Resolution', icon: HelpCircle },
];

export default function ReportsAnalytics() {
  const [activeReport, setActiveReport] = useState('organization');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchReport = async (type) => {
    setLoading(true);
    try {
      const res = await API.get(`/system/reports?reportType=${type}&status=${statusFilter}&search=${search}`);
      setReportData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport(activeReport);
  }, [activeReport, statusFilter, search]);

  const handleExportCSV = async () => {
    if (!reportData || !reportData.data) return;
    try {
      await API.post('/system/reports/export', { reportType: activeReport });
    } catch (err) {
      console.error('Audit export failed:', err);
    }

    const items = Array.isArray(reportData.data) ? reportData.data : [reportData.data];
    const csvContent = "data:text/csv;charset=utf-8,"
      + [Object.keys(items[0] || {}).join(',')]
        .concat(items.map(i => Object.values(i).map(v => typeof v === 'object' ? JSON.stringify(v) : v).join(',')))
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `kgs_crm_${activeReport}_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportXLSX = async () => {
    if (!reportData || !reportData.data) return;
    try {
      await API.post('/system/reports/export', { reportType: activeReport });
    } catch (err) {
      console.error('Audit export failed:', err);
    }

    const items = Array.isArray(reportData.data) ? reportData.data : [reportData.data];
    const worksheet = XLSX.utils.json_to_sheet(items);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "ReportData");
    XLSX.writeFile(workbook, `kgs_crm_${activeReport}_report.xlsx`);
  };

  const summaryVal = reportData?.summary ? Object.values(reportData.summary)[0] || 0 : 0;
  const summarySecondVal = reportData?.summary ? Object.values(reportData.summary)[1] || 0 : 0;

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Reports & Analytics</h2>
          <p className="text-sm text-slate-500">Live database-driven operational reports with dynamic charts and audited Excel exports.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs shadow transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportXLSX}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs shadow-lg shadow-emerald-600/30 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Filter report records..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
          />
        </div>
        <div className="flex items-center space-x-2 w-full md:w-auto">
          <span className="text-xs font-semibold text-slate-500 uppercase">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
            <option value="Trial">Trial</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Report Selector Pills */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {REPORT_TYPES.map((rep) => {
          const Icon = rep.icon;
          return (
            <button
              key={rep.key}
              onClick={() => setActiveReport(rep.key)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all ${
                activeReport === rep.key
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{rep.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dynamic Chart / Summary Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Primary Summary Total</p>
          <h3 className="text-3xl font-extrabold text-indigo-600 mt-1">{summaryVal}</h3>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
            <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${Math.min(summaryVal * 10, 100)}%` }} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Secondary Metric Count</p>
          <h3 className="text-3xl font-extrabold text-emerald-600 mt-1">{summarySecondVal}</h3>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
            <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${Math.min(summarySecondVal * 10, 100)}%` }} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Audit & Compliance</p>
          <p className="text-xs text-slate-600 font-semibold mt-1">All exports are cryptographically audited and restricted to Super Admins.</p>
        </div>
      </div>

      {/* Report Content Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
        <div className="flex items-center justify-between border-b pb-4">
          <h3 className="font-bold text-slate-900 text-base">{reportData?.title || 'Operational Report'}</h3>
          <span className="text-xs font-mono text-slate-400">Live Database Generated</span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-500 font-medium">Generating filtered report telemetry...</div>
        ) : (
          <div className="overflow-x-auto">
            {Array.isArray(reportData?.data) ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                    {reportData.data.length > 0 && Object.keys(reportData.data[0]).filter(k => !k.startsWith('__')).slice(0, 6).map((key) => (
                      <th key={key} className="py-3 px-4">{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-mono">
                  {reportData.data.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      {Object.entries(row).filter(([k]) => !k.startsWith('__')).slice(0, 6).map(([k, val], i) => (
                        <td key={i} className="py-3 px-4 text-slate-700 truncate max-w-xs">
                          {typeof val === 'object' ? JSON.stringify(val) : String(val ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <pre className="bg-slate-900 text-indigo-300 p-4 rounded-xl text-xs font-mono overflow-auto max-h-96">
                {JSON.stringify(reportData?.data, null, 2)}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
