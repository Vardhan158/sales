import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { ShieldCheck, Search, Download, ShieldAlert, FileSpreadsheet, Eye, X, CheckCircle2, AlertTriangle } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [orgFilter, setOrgFilter] = useState('All');
  const [userFilter, setUserFilter] = useState('All');
  const [moduleFilter, setModuleFilter] = useState('All');
  const [actionFilter, setActionFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedLog, setSelectedLog] = useState(null);
  const [integrityResult, setIntegrityResult] = useState(null);
  const [verifying, setVerifying] = useState(false);

  const fetchLogs = async () => {
    try {
      const res = await API.get(`/audit-logs?search=${search}&organization=${orgFilter}&user=${userFilter}&module=${moduleFilter}&action=${actionFilter}&severity=${severityFilter}&startDate=${startDate}&endDate=${endDate}&page=${page}&limit=15`);
      setLogs(res.data.logs);
      setTotalPages(res.data.pagination.pages);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [search, orgFilter, userFilter, moduleFilter, actionFilter, severityFilter, startDate, endDate, page]);

  const handleVerifyIntegrity = async () => {
    setVerifying(true);
    setIntegrityResult(null);
    try {
      const res = await API.get('/audit-logs/verify-integrity');
      setIntegrityResult(res.data);
      fetchLogs();
    } catch (err) {
      alert('Integrity check failed');
    } finally {
      setVerifying(false);
    }
  };

  const handleExportXLSX = async () => {
    if (logs.length === 0) return;
    try {
      await API.post('/audit-logs/export');
    } catch (err) {
      console.error('Audit export logging failed:', err);
    }

    const worksheet = XLSX.utils.json_to_sheet(logs);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "AuditLogs");
    XLSX.writeFile(workbook, "kgs_crm_audit_logs.xlsx");
    fetchLogs();
  };

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Tamper-Evident Audit Logs</h2>
          <p className="text-sm text-slate-500">Append-only audit trail with SHA-256 cryptographic hash-chain verification and sensitive data redaction.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleVerifyIntegrity}
            disabled={verifying}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs shadow-lg shadow-indigo-600/35 transition-all"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{verifying ? 'Verifying Chain...' : 'Verify Hash Chain Integrity'}</span>
          </button>
          <button
            onClick={handleExportXLSX}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs shadow transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {integrityResult && (
        <div className={`p-4 rounded-xl flex items-center space-x-3 text-xs font-bold ${integrityResult.isValid ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
          {integrityResult.isValid ? <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" /> : <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />}
          <span>{integrityResult.message}</span>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="relative md:col-span-2">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search action, target, event ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
          />
        </div>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Severities</option>
          <option value="Info">Info</option>
          <option value="Warning">Warning</option>
          <option value="Critical">Critical</option>
        </select>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Modules</option>
          <option value="Security">Security</option>
          <option value="System Core">System Core</option>
          <option value="Organizations">Organizations</option>
          <option value="Users">Users</option>
        </select>

        <div>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
            title="Start Date"
          />
        </div>

        <div>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
            title="End Date"
          />
        </div>

        <button
          onClick={() => { setSearch(''); setSeverityFilter('All'); setModuleFilter('All'); setStartDate(''); setEndDate(''); }}
          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
        >
          Reset
        </button>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-4 px-6">Event ID</th>
              <th className="py-4 px-6">Actor</th>
              <th className="py-4 px-6">Action & Module</th>
              <th className="py-4 px-6">Severity</th>
              <th className="py-4 px-6">Result</th>
              <th className="py-4 px-6">Timestamp</th>
              <th className="py-4 px-6 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {logs.length === 0 ? (
              <tr><td colSpan="7" className="py-8 text-center text-slate-400">No audit logs found matching criteria.</td></tr>
            ) : (
              logs.map((log) => (
                <tr key={log._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 font-mono text-xs font-bold text-indigo-600">{log.eventId}</td>
                  <td className="py-4 px-6 font-bold text-slate-900">{log.performedBy}</td>
                  <td className="py-4 px-6">
                    <div className="font-semibold text-slate-800 text-xs">{log.action}</div>
                    <div className="text-[11px] text-slate-400">{log.module} • {log.target}</div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      log.severity === 'Critical' ? 'bg-rose-100 text-rose-700' :
                      log.severity === 'Warning' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {log.severity}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${log.result === 'Success' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {log.result}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-xs text-slate-500 font-mono">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => setSelectedLog(log)}
                      className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                      title="View Payload Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <button
            onClick={() => setPage(p => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-xs font-semibold text-slate-600">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Event Details Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base">Audit Event Details: {selectedLog.eventId}</h3>
              <button onClick={() => setSelectedLog(null)} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2 text-xs">
              <p><strong>Request ID:</strong> <span className="font-mono">{selectedLog.requestId}</span></p>
              <p><strong>Actor:</strong> {selectedLog.performedBy}</p>
              <p><strong>Organization:</strong> {selectedLog.organization}</p>
              <p><strong>Module:</strong> {selectedLog.module}</p>
              <p><strong>Action:</strong> {selectedLog.action}</p>
              <p><strong>Target:</strong> {selectedLog.target}</p>
              <p><strong>Result:</strong> {selectedLog.result}</p>
              <p><strong>IP Address:</strong> <span className="font-mono">{selectedLog.ipAddress}</span></p>
              <p><strong>Timestamp:</strong> {new Date(selectedLog.createdAt).toLocaleString()}</p>
              <div className="pt-2">
                <strong>Details:</strong>
                <p className="mt-1 p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">{selectedLog.details}</p>
              </div>
              <div className="pt-2">
                <strong>Cryptographic Hash (SHA-256):</strong>
                <p className="mt-1 p-2 bg-slate-950 text-indigo-300 rounded-xl font-mono text-[10px] break-all">{selectedLog.hash}</p>
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <button onClick={() => setSelectedLog(null)} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
