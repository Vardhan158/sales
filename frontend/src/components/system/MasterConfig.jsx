import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Settings, Plus, Trash2, CheckCircle, Ban, X, Pencil, AlertTriangle, ArrowUp, ArrowDown } from 'lucide-react';

const CATEGORIES = [
  { key: 'industry', label: 'Industry Master' },
  { key: 'department', label: 'Department Master' },
  { key: 'leadSource', label: 'Lead Sources' },
  { key: 'leadStatus', label: 'Lead Statuses' },
  { key: 'pipelineTemplate', label: 'Pipeline Templates' },
  { key: 'lostReason', label: 'Lost Reasons' },
  { key: 'activityType', label: 'Activity Types' },
  { key: 'taskPriority', label: 'Task Priorities' },
  { key: 'currency', label: 'Currencies' },
  { key: 'paymentMethod', label: 'Payment Methods' },
  { key: 'notificationTemplate', label: 'Notification Templates' },
  { key: 'productCategory', label: 'Product Categories' },
  { key: 'unitOfMeasurement', label: 'Units of Measurement' },
];

const PLACEHOLDER_EXAMPLES = {
  industry: 'e.g. Healthcare & Life Sciences',
  department: 'e.g. Sales',
  leadSource: 'e.g. Partner Referral',
  leadStatus: 'e.g. In Negotiation',
  pipelineTemplate: 'e.g. Enterprise Sales Pipeline',
  lostReason: 'e.g. Budget Constraints',
  activityType: 'e.g. Client Presentation',
  taskPriority: 'e.g. Urgent',
  currency: 'e.g. Euro (EUR)',
  paymentMethod: 'e.g. Net 30 Invoice',
  notificationTemplate: 'e.g. Renewal Reminder Notice',
  productCategory: 'e.g. Professional Services',
  unitOfMeasurement: 'e.g. Piece',
};

export default function MasterConfig() {
  const [activeCategory, setActiveCategory] = useState('industry');
  const [items, setItems] = useState([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  // Warning Modal State
  const [warningModal, setWarningModal] = useState({ isOpen: false, title: '', message: '', isConfirm: false, onConfirm: null });

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [stages, setStages] = useState([
    { name: 'Prospecting', probability: 10, stageType: 'Open', order: 1 },
    { name: 'Closed Won', probability: 100, stageType: 'Won', order: 2 },
    { name: 'Closed Lost', probability: 0, stageType: 'Lost', order: 3 },
  ]);
  const [error, setError] = useState('');

  const fetchItems = async () => {
    try {
      const res = await API.get(`/master-config?category=${activeCategory}`);
      setItems(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [activeCategory]);

  const resetForm = () => {
    setName('');
    setCode('');
    setDescription('');
    setStages([
      { name: 'Prospecting', probability: 10, stageType: 'Open', order: 1 },
      { name: 'Closed Won', probability: 100, stageType: 'Won', order: 2 },
      { name: 'Closed Lost', probability: 0, stageType: 'Lost', order: 3 },
    ]);
    setError('');
  };

  const handleAddStage = () => {
    setStages([...stages, { name: '', probability: 50, stageType: 'Open', order: stages.length + 1 }]);
  };

  const handleStageChange = (index, field, value) => {
    const updated = [...stages];
    updated[index][field] = value;
    setStages(updated);
  };

  const handleRemoveStage = (index) => {
    setStages(stages.filter((_, i) => i !== index));
  };

  const handleMoveStage = (index, direction) => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= stages.length) return;
    const updated = [...stages];
    const temp = updated[index];
    updated[index] = updated[newIndex];
    updated[newIndex] = temp;
    updated.forEach((s, idx) => s.order = idx + 1);
    setStages(updated);
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        category: activeCategory,
        name,
        code: code || name.substring(0, 4).toUpperCase(),
        description,
        stages: activeCategory === 'pipelineTemplate' ? stages : undefined,
      };
      await API.post('/master-config', payload);
      setIsAddOpen(false);
      resetForm();
      fetchItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create master record');
    }
  };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setName(item.name);
    setCode(item.code);
    setDescription(item.description || '');
    setStages(item.stages && item.stages.length > 0 ? item.stages : [
      { name: 'Prospecting', probability: 10, stageType: 'Open', order: 1 },
      { name: 'Closed Won', probability: 100, stageType: 'Won', order: 2 },
      { name: 'Closed Lost', probability: 0, stageType: 'Lost', order: 3 },
    ]);
    setError('');
    setIsEditOpen(true);
  };

  const handleUpdateItem = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        name,
        code,
        description,
        stages: activeCategory === 'pipelineTemplate' ? stages : undefined,
      };
      await API.put(`/master-config/${editItem._id}`, payload);
      setIsEditOpen(false);
      setEditItem(null);
      resetForm();
      fetchItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update master record');
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      await API.put(`/master-config/${item._id}`, { isActive: !item.isActive });
      fetchItems();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDeleteItem = async (item) => {
    if (item.isGlobalDefault) {
      setWarningModal({
        isOpen: true,
        title: 'Protected Master Record',
        message: `"${item.name}" is a protected global default master record and cannot be deleted. You may deactivate it instead.`,
        isConfirm: false,
        onConfirm: () => setWarningModal({ isOpen: false }),
      });
      return;
    }

    setWarningModal({
      isOpen: true,
      title: 'Confirm Deletion',
      message: `Are you sure you want to delete master record "${item.name}"?`,
      isConfirm: true,
      onConfirm: async () => {
        try {
          await API.delete(`/master-config/${item._id}`);
          setWarningModal({ isOpen: false });
          fetchItems();
        } catch (err) {
          setWarningModal({
            isOpen: true,
            title: 'Deletion Blocked',
            message: err.response?.data?.message || 'Cannot delete referenced master record.',
            isConfirm: false,
            onConfirm: () => setWarningModal({ isOpen: false }),
          });
        }
      }
    });
  };

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Master Configuration</h2>
          <p className="text-sm text-slate-500">Manage global master configurations, templates, dropdowns, and units of measurement.</p>
        </div>
        <button
          onClick={() => { resetForm(); setIsAddOpen(true); }}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition-all text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Master Item</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeCategory === cat.key
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Master Items Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-4 px-6">Name</th>
              <th className="py-4 px-6">Code / Key</th>
              <th className="py-4 px-6">Description / Details</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {items.length === 0 ? (
              <tr><td colSpan="5" className="py-8 text-center text-slate-400">No master configuration records found.</td></tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 font-bold text-slate-900 flex items-center space-x-2">
                    <span>{item.name}</span>
                    {item.isGlobalDefault && (
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-semibold">Global Default</span>
                    )}
                  </td>
                  <td className="py-4 px-6 font-mono text-xs text-indigo-600 font-semibold">{item.code}</td>
                  <td className="py-4 px-6 text-slate-600 text-xs">
                    {item.description || (item.stages ? `${item.stages.length} Pipeline Stages` : 'N/A')}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${item.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {item.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                      title="Edit Item"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleToggleStatus(item)}
                      className={`p-2 rounded-xl ${item.isActive ? 'bg-amber-50 hover:bg-amber-100 text-amber-700' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'}`}
                      title={item.isActive ? 'Deactivate' : 'Activate'}
                    >
                      {item.isActive ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item)}
                      className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl"
                      title="Delete Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Master Item Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-lg">Add Master Item ({activeCategory})</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleAddItem} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {error && <div className="bg-rose-50 text-rose-700 p-3 rounded-xl text-xs font-semibold border border-rose-200">{error}</div>}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Name *</label>
                <input
                  type="text"
                  required
                  placeholder={PLACEHOLDER_EXAMPLES[activeCategory] || 'Enter name...'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Code / Key (Auto if blank)</label>
                <input
                  type="text"
                  placeholder="e.g. CODE"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>

              {activeCategory !== 'pipelineTemplate' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Description</label>
                  <textarea
                    rows="2"
                    placeholder="Optional description..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              )}

              {activeCategory === 'pipelineTemplate' && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-700 uppercase">Pipeline Stages</label>
                    <button type="button" onClick={handleAddStage} className="text-xs text-indigo-600 font-bold hover:underline">+ Add Stage</button>
                  </div>
                  {stages.map((stage, idx) => (
                    <div key={idx} className="flex items-center space-x-2 bg-slate-50 p-2.5 rounded-xl border">
                      <input
                        type="text"
                        placeholder="Stage Name"
                        value={stage.name}
                        onChange={(e) => handleStageChange(idx, 'name', e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white border rounded-lg text-xs"
                      />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="Prob %"
                        value={stage.probability}
                        onChange={(e) => handleStageChange(idx, 'probability', parseInt(e.target.value) || 0)}
                        className="w-20 px-3 py-1.5 bg-white border rounded-lg text-xs font-mono"
                      />
                      <select
                        value={stage.stageType}
                        onChange={(e) => handleStageChange(idx, 'stageType', e.target.value)}
                        className="w-28 px-2 py-1.5 bg-white border rounded-lg text-xs"
                      >
                        <option value="Open">Open</option>
                        <option value="Won">Won</option>
                        <option value="Lost">Lost</option>
                      </select>
                      <button type="button" onClick={() => handleRemoveStage(idx)} className="text-rose-500 hover:text-rose-700 p-1"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 flex justify-end space-x-3 border-t">
                <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-xl shadow">Save Master Item</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Master Item Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-lg">Edit Master Item</h3>
              <button onClick={() => setIsEditOpen(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleUpdateItem} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {error && <div className="bg-rose-50 text-rose-700 p-3 rounded-xl text-xs font-semibold border border-rose-200">{error}</div>}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Code / Key *</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>

              {activeCategory !== 'pipelineTemplate' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Description</label>
                  <textarea
                    rows="2"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              )}

              {activeCategory === 'pipelineTemplate' && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-700 uppercase">Pipeline Stages</label>
                    <button type="button" onClick={handleAddStage} className="text-xs text-indigo-600 font-bold hover:underline">+ Add Stage</button>
                  </div>
                  {stages.map((stage, idx) => (
                    <div key={idx} className="flex items-center space-x-2 bg-slate-50 p-2.5 rounded-xl border">
                      <input
                        type="text"
                        placeholder="Stage Name"
                        value={stage.name}
                        onChange={(e) => handleStageChange(idx, 'name', e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-white border rounded-lg text-xs"
                      />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="Prob %"
                        value={stage.probability}
                        onChange={(e) => handleStageChange(idx, 'probability', parseInt(e.target.value) || 0)}
                        className="w-20 px-3 py-1.5 bg-white border rounded-lg text-xs font-mono"
                      />
                      <select
                        value={stage.stageType}
                        onChange={(e) => handleStageChange(idx, 'stageType', e.target.value)}
                        className="w-28 px-2 py-1.5 bg-white border rounded-lg text-xs"
                      >
                        <option value="Open">Open</option>
                        <option value="Won">Won</option>
                        <option value="Lost">Lost</option>
                      </select>
                      <button type="button" onClick={() => handleRemoveStage(idx)} className="text-rose-500 hover:text-rose-700 p-1"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 flex justify-end space-x-3 border-t">
                <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 text-sm text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-xl shadow">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Warning / Confirmation Modal */}
      {warningModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4 border border-slate-200 text-center">
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">{warningModal.title}</h3>
            <p className="text-xs text-slate-600">{warningModal.message}</p>
            <div className="pt-2 flex justify-center space-x-3">
              {warningModal.isConfirm && (
                <button onClick={() => setWarningModal({ isOpen: false })} className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl">Cancel</button>
              )}
              <button onClick={warningModal.onConfirm} className="px-5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl shadow">OK</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
