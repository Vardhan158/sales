import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { HelpCircle, Plus, Send, MessageSquare, Shield, Clock, CheckCircle2, X, Search, Lock, UserCheck } from 'lucide-react';

const STATUS_LIST = ['Open', 'In Review', 'In Progress', 'Awaiting Response', 'Resolved', 'Closed'];
const CATEGORY_LIST = ['Billing', 'Technical', 'Integration', 'Account', 'Feature Request'];
const PRIORITY_LIST = ['Low', 'Medium', 'High', 'Urgent'];

export default function SupportManagement() {
  const [tickets, setTickets] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [replyMessage, setReplyMessage] = useState('');
  const [internalNoteMessage, setInternalNoteMessage] = useState('');
  const [resolutionInput, setResolutionInput] = useState('');

  const [formData, setFormData] = useState({
    organizationId: '',
    subject: '',
    category: 'Technical',
    description: '',
    priority: 'Medium',
  });

  const fetchData = async () => {
    try {
      const [ticketRes, orgRes] = await Promise.all([
        API.get(`/system/support-tickets?search=${search}&status=${statusFilter}&category=${categoryFilter}&priority=${priorityFilter}&page=${page}&limit=10`),
        API.get('/organizations')
      ]);
      setTickets(ticketRes.data.tickets);
      setTotalPages(ticketRes.data.pagination.pages);
      setOrganizations(orgRes.data.organizations);
      if (orgRes.data.organizations.length > 0 && !formData.organizationId) {
        setFormData(prev => ({ ...prev, organizationId: orgRes.data.organizations[0]._id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, statusFilter, categoryFilter, priorityFilter, page]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await API.post('/system/support-tickets', formData);
      setIsCreateOpen(false);
      setFormData({ organizationId: organizations[0]?._id || '', subject: '', category: 'Technical', description: '', priority: 'Medium' });
      fetchData();
    } catch (err) {
      alert('Failed to create support ticket');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await API.put(`/system/support-tickets/${id}`, { status });
      setSelectedTicket(res.data);
      fetchData();
    } catch (err) {
      alert('Failed to update ticket status');
    }
  };

  const handleUpdateAssignee = async (id, assignedTo) => {
    try {
      const res = await API.put(`/system/support-tickets/${id}`, { assignedTo });
      setSelectedTicket(res.data);
      fetchData();
    } catch (err) {
      alert('Failed to update assignee');
    }
  };

  const handleSendResponse = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    try {
      const res = await API.post(`/system/support-tickets/${selectedTicket._id}/response`, { message: replyMessage });
      setSelectedTicket(res.data);
      setReplyMessage('');
      fetchData();
    } catch (err) {
      alert('Failed to send response');
    }
  };

  const handleAddInternalNote = async (e) => {
    e.preventDefault();
    if (!internalNoteMessage.trim()) return;
    try {
      const res = await API.post(`/system/support-tickets/${selectedTicket._id}/internal-notes`, { message: internalNoteMessage });
      setSelectedTicket(res.data);
      setInternalNoteMessage('');
      fetchData();
    } catch (err) {
      alert('Failed to add internal note');
    }
  };

  const handleSaveResolution = async () => {
    try {
      const res = await API.put(`/system/support-tickets/${selectedTicket._id}`, {
        resolutionDetails: resolutionInput,
        status: 'Resolved'
      });
      setSelectedTicket(res.data);
      fetchData();
    } catch (err) {
      alert('Failed to save resolution');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Support Management & Ticketing</h2>
          <p className="text-sm text-slate-500">Manage tenant support requests, complete conversation lifecycles, and secure internal notes.</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-indigo-600/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Create Support Ticket</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search tickets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Statuses</option>
          {STATUS_LIST.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Categories</option>
          {CATEGORY_LIST.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Priorities</option>
          {PRIORITY_LIST.map(p => <option key={p} value={p}>{p}</option>)}
        </select>

        <button
          onClick={() => { setSearch(''); setStatusFilter('All'); setCategoryFilter('All'); setPriorityFilter('All'); }}
          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
        >
          Reset Filters
        </button>
      </div>

      {/* Tickets Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-4 px-6">Ticket ID</th>
              <th className="py-4 px-6">Organization</th>
              <th className="py-4 px-6">Subject & Category</th>
              <th className="py-4 px-6">Priority</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6">Assigned To</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tickets.length === 0 ? (
              <tr><td colSpan="7" className="py-8 text-center text-slate-400">No support tickets found.</td></tr>
            ) : (
              tickets.map((t) => (
                <tr key={t._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 font-mono text-xs font-bold text-indigo-600">{t.ticketId}</td>
                  <td className="py-4 px-6 font-semibold text-slate-800">{t.organizationName}</td>
                  <td className="py-4 px-6">
                    <div className="font-bold text-slate-900">{t.subject}</div>
                    <div className="text-xs text-slate-400">{t.category} • Raised by {t.raisedBy}</div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                      t.priority === 'Urgent' ? 'bg-rose-100 text-rose-700' :
                      t.priority === 'High' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {t.priority}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      t.status === 'Resolved' || t.status === 'Closed' ? 'bg-emerald-100 text-emerald-700' :
                      t.status === 'In Progress' ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-xs text-slate-600">{t.assignedTo}</td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => { setSelectedTicket(t); setResolutionInput(t.resolutionDetails || ''); }}
                      className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Ticket Management Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 my-8 flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div>
                <h3 className="font-bold text-lg">Ticket: {selectedTicket.ticketId} - {selectedTicket.subject}</h3>
                <p className="text-xs text-slate-400">Organization: {selectedTicket.organizationName} • Category: {selectedTicket.category}</p>
              </div>
              <button onClick={() => setSelectedTicket(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              {/* Lifecycle status bar & Assignee */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-slate-600 uppercase">Status:</span>
                  <select
                    value={selectedTicket.status}
                    onChange={(e) => handleUpdateStatus(selectedTicket._id, e.target.value)}
                    className="bg-white border border-slate-300 text-slate-800 text-xs font-bold rounded-xl px-3 py-1.5"
                  >
                    {STATUS_LIST.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-slate-600 uppercase">Assignee:</span>
                  <input
                    type="text"
                    value={selectedTicket.assignedTo}
                    onBlur={(e) => handleUpdateAssignee(selectedTicket._id, e.target.value)}
                    onChange={(e) => setSelectedTicket({ ...selectedTicket, assignedTo: e.target.value })}
                    className="bg-white border border-slate-300 text-slate-800 text-xs font-bold rounded-xl px-3 py-1.5 w-36"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-400 uppercase">Initial Description</h4>
                <p className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-sm text-slate-700">{selectedTicket.description}</p>
              </div>

              {/* Conversation History */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase">Conversation History</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                  {selectedTicket.conversationHistory?.map((c, i) => (
                    <div key={i} className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 text-xs space-y-1">
                      <div className="flex items-center justify-between text-indigo-900 font-bold">
                        <span>{c.sender}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{new Date(c.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-slate-700">{c.message}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendResponse} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Type a public response to the organization..."
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl shadow flex items-center space-x-1">
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Reply</span>
                  </button>
                </form>
              </div>

              {/* Internal Notes (Hidden from Organization) */}
              <div className="space-y-3 pt-4 border-t">
                <div className="flex items-center space-x-2">
                  <Lock className="w-4 h-4 text-amber-600" />
                  <h4 className="text-xs font-bold text-amber-800 uppercase">Internal Notes (Hidden from Organization Users)</h4>
                </div>
                <div className="space-y-2 max-h-36 overflow-y-auto pr-2">
                  {selectedTicket.internalNotes?.map((note, i) => (
                    <div key={i} className="p-3 bg-amber-50/50 rounded-xl border border-amber-200 text-xs space-y-1">
                      <div className="flex items-center justify-between text-amber-900 font-bold">
                        <span>{note.author}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{new Date(note.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-slate-700">{note.message}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddInternalNote} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Add secure internal note..."
                    value={internalNoteMessage}
                    onChange={(e) => setInternalNoteMessage(e.target.value)}
                    className="flex-1 px-3.5 py-2 bg-amber-50/30 border border-amber-200 rounded-xl text-xs"
                  />
                  <button type="submit" className="px-4 py-2 bg-amber-600 text-white font-semibold text-xs rounded-xl shadow">Add Note</button>
                </form>
              </div>

              {/* Resolution Details */}
              <div className="space-y-2 pt-4 border-t">
                <h4 className="text-xs font-bold text-slate-400 uppercase">Resolution Details</h4>
                <textarea
                  rows="2"
                  placeholder="Record resolution details..."
                  value={resolutionInput}
                  onChange={(e) => setResolutionInput(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
                <button
                  onClick={handleSaveResolution}
                  className="px-4 py-2 bg-emerald-600 text-white font-semibold text-xs rounded-xl shadow"
                >
                  Save Resolution & Resolve Ticket
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Ticket Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-lg">Create Support Ticket</h3>
              <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Organization</label>
                <select
                  value={formData.organizationId}
                  onChange={(e) => setFormData({ ...formData, organizationId: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  {organizations.map(o => <option key={o._id} value={o._id}>{o.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. API Rate Limit Issue"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  >
                    {CATEGORY_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  >
                    {PRIORITY_LIST.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Description *</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Detailed description of the issue..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t">
                <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-xl shadow">Submit Ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
