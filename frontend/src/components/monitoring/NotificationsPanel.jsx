import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Bell, Plus, CheckCircle, Mail, MessageSquare, Trash2, X, Send, Search, Eye, CheckCheck } from 'lucide-react';

const NOTIFICATION_TYPES = [
  'Organization Created',
  'Organization Status Change',
  'Admin Invitation Pending',
  'Unauthorized Access Alert',
  'Integration Failure',
  'Automation Failure',
  'Backup Failure',
  'AI Usage Threshold Exceeded',
  'Support Ticket Escalation',
  'Scheduled Maintenance',
  'Platform Announcement',
];

export default function NotificationsPanel() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [channelFilter, setChannelFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);

  const [formData, setFormData] = useState({
    type: 'Platform Announcement',
    title: '',
    message: '',
    audience: 'All Organizations & Admins',
    channel: 'All Channels',
    status: 'Sent',
    scheduledAt: '',
    targetEmail: '',
  });
  const [error, setError] = useState('');

  const fetchNotifications = async () => {
    try {
      const res = await API.get(`/notifications?search=${search}&type=${typeFilter}&channel=${channelFilter}&status=${statusFilter}&page=${page}&limit=10`);
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
      setTotalPages(res.data.pagination.pages);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [search, typeFilter, channelFilter, statusFilter, page]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/notifications', formData);
      setIsAddOpen(false);
      setFormData({ type: 'Platform Announcement', title: '', message: '', audience: 'All Organizations & Admins', channel: 'All Channels', status: 'Sent', scheduledAt: '', targetEmail: '' });
      fetchNotifications();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to dispatch notification');
    }
  };

  const handleToggleRead = async (id) => {
    try {
      await API.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      alert('Failed to update read status');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await API.patch('/notifications/mark-all-read');
      fetchNotifications();
    } catch (err) {
      alert('Failed to mark all as read');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete notification record?')) {
      try {
        await API.delete(`/notifications/${id}`);
        fetchNotifications();
      } catch (err) {
        alert('Failed to delete notification');
      }
    }
  };

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h2 className="text-2xl font-bold text-slate-900">Notification & Announcement Management</h2>
            <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full">
              {unreadCount} Unread Alerts
            </span>
          </div>
          <p className="text-sm text-slate-500">Manage platform alerts, system events, and broadcast announcements.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleMarkAllAsRead}
            className="inline-flex items-center space-x-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-all"
          >
            <CheckCheck className="w-4 h-4 text-indigo-600" />
            <span>Mark All as Read</span>
          </button>
          <button
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-indigo-600/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Broadcast Announcement</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search notifications..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Notification Types</option>
          {NOTIFICATION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>

        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Channels</option>
          <option value="In-app">In-app</option>
          <option value="Email">Email</option>
          <option value="WhatsApp">WhatsApp</option>
          <option value="All Channels">All Channels</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Delivery Statuses</option>
          <option value="Sent">Sent</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Blocked">Blocked</option>
          <option value="Failed">Failed</option>
        </select>
      </div>

      {/* Notification List */}
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center text-slate-400 border border-slate-200">No notifications found matching criteria.</div>
        ) : (
          notifications.map((n) => (
            <div key={n._id} className={`p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
              n.isRead ? 'bg-white border-slate-200' : 'bg-indigo-50/40 border-indigo-200 shadow-sm'
            }`}>
              <div className="flex items-start space-x-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  n.channel === 'Email' ? 'bg-amber-50 text-amber-600' :
                  n.channel === 'WhatsApp' ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'
                }`}>
                  {n.channel === 'Email' ? <Mail className="w-5 h-5" /> :
                   n.channel === 'WhatsApp' ? <MessageSquare className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <h3 className="font-bold text-slate-900 text-base">{n.title}</h3>
                    <span className="px-2.5 py-0.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-md">{n.type}</span>
                    <span className="px-2.5 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-md">{n.channel}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      n.status === 'Sent' ? 'bg-emerald-100 text-emerald-700' :
                      n.status === 'Scheduled' ? 'bg-indigo-100 text-indigo-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {n.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-1">{n.message}</p>
                  {n.blockingReason && <p className="text-[10px] text-rose-600 font-semibold">{n.blockingReason}</p>}
                  <p className="text-[10px] text-slate-400 font-mono">Audience: {n.audience} | {new Date(n.createdAt).toLocaleString()}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setSelectedNotif(n)}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                  title="View Details"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleToggleRead(n._id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold ${n.isRead ? 'bg-slate-100 text-slate-600' : 'bg-indigo-600 text-white'}`}
                  title={n.isRead ? 'Mark Unread' : 'Mark Read'}
                >
                  {n.isRead ? 'Read' : 'Unread'}
                </button>
                <button
                  onClick={() => handleDelete(n._id)}
                  className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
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

      {/* Broadcast Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-lg">Broadcast Platform Notification</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {error && <div className="bg-rose-50 text-rose-700 p-3 rounded-xl text-sm border border-rose-200">{error}</div>}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Notification Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  {NOTIFICATION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Critical Security Patch"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Message *</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Notification message body..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Audience</label>
                  <input
                    type="text"
                    value={formData.audience}
                    onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Channel</label>
                  <select
                    value={formData.channel}
                    onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  >
                    <option value="In-app">In-app</option>
                    <option value="Email">Email (Brevo SMTP)</option>
                    <option value="WhatsApp">WhatsApp (Blocked)</option>
                    <option value="All Channels">All Channels</option>
                  </select>
                </div>
              </div>

              {formData.channel !== 'In-app' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Target Email (For Brevo SMTP Delivery)</label>
                  <input
                    type="email"
                    placeholder="admin@org.com"
                    value={formData.targetEmail}
                    onChange={(e) => setFormData({ ...formData, targetEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Delivery Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  >
                    <option value="Sent">Send Immediately</option>
                    <option value="Scheduled">Schedule for Later</option>
                  </select>
                </div>
                {formData.status === 'Scheduled' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Scheduled Time</label>
                    <input
                      type="datetime-local"
                      value={formData.scheduledAt}
                      onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                )}
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t">
                <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-xl shadow">Dispatch Announcement</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notification Details Modal */}
      {selectedNotif && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base">{selectedNotif.title}</h3>
              <button onClick={() => setSelectedNotif(null)} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2 text-xs">
              <p><strong>Type:</strong> <span className="px-2 py-0.5 bg-slate-100 rounded">{selectedNotif.type}</span></p>
              <p><strong>Channel:</strong> <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded">{selectedNotif.channel}</span></p>
              <p><strong>Audience:</strong> {selectedNotif.audience}</p>
              <p><strong>Status:</strong> {selectedNotif.status}</p>
              <p><strong>Timestamp:</strong> {new Date(selectedNotif.createdAt).toLocaleString()}</p>
              <div className="pt-2">
                <strong>Message:</strong>
                <p className="mt-1 p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">{selectedNotif.message}</p>
              </div>
              {selectedNotif.blockingReason && (
                <p className="text-rose-600 font-semibold pt-1"><strong>Blocking Reason:</strong> {selectedNotif.blockingReason}</p>
              )}
            </div>
            <div className="pt-2 flex justify-end">
              <button onClick={() => setSelectedNotif(null)} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
