import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Package, Plus, Search, Filter, Edit3, Eye, Trash2, X, AlertTriangle, CheckCircle2, DollarSign, Layers } from 'lucide-react';

export default function ProductsServices() {
  const [items, setItems] = useState([]);
  const [metrics, setMetrics] = useState({ total: 0, activeProducts: 0, activeServices: 0, inactive: 0 });
  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const [formData, setFormData] = useState({
    itemType: 'Product',
    name: '',
    category: '',
    description: '',
    unitOfMeasurement: '',
    unitSellingPrice: '',
    isActive: true,
  });

  const [createError, setCreateError] = useState('');
  const [editError, setEditError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [prodRes, catRes, unitRes] = await Promise.all([
        API.get(`/org-products?search=${search}&itemType=${typeFilter}&category=${categoryFilter}&status=${statusFilter}&page=${page}&limit=10`),
        API.get('/master-config?category=productCategory'),
        API.get('/master-config?category=unitOfMeasurement')
      ]);
      setItems(prodRes.data.items || []);
      setMetrics(prodRes.data.metrics || { total: 0, activeProducts: 0, activeServices: 0, inactive: 0 });
      setTotalPages(prodRes.data.pagination?.pages || 1);

      const activeCats = (catRes.data || []).filter(c => c.isActive !== false);
      const activeUnits = (unitRes.data || []).filter(u => u.isActive !== false);

      setCategories(activeCats);
      setUnits(activeUnits);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, typeFilter, categoryFilter, statusFilter, page]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    if (!formData.category) {
      setCreateError('Please select a valid product category.');
      return;
    }
    if (!formData.unitOfMeasurement) {
      setCreateError('Please select a valid unit of measurement.');
      return;
    }
    try {
      await API.post('/org-products', formData);
      setIsCreateOpen(false);
      setFormData({
        itemType: 'Product',
        name: '',
        category: '',
        description: '',
        unitOfMeasurement: '',
        unitSellingPrice: '',
        isActive: true,
      });
      fetchData();
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create product or service');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setEditError('');
    if (!editItem.category) {
      setEditError('Please select a valid product category.');
      return;
    }
    if (!editItem.unitOfMeasurement) {
      setEditError('Please select a valid unit of measurement.');
      return;
    }
    try {
      await API.put(`/org-products/${editItem._id}`, editItem);
      setEditItem(null);
      fetchData();
    } catch (err) {
      setEditError(err.response?.data?.message || 'Failed to update catalog item');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Deactivate catalog item "${name}"?`)) {
      try {
        await API.delete(`/org-products/${id}`);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to deactivate item');
      }
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading products & services catalog...</div>;
  }

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Products & Services Catalog</h2>
          <p className="text-sm text-slate-400">Manage physical products and professional services for quotations and invoices.</p>
        </div>
        <button
          onClick={() => { setCreateError(''); setIsCreateOpen(true); }}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs shadow"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product / Service</span>
        </button>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Total Catalog Items</p>
          <h3 className="text-2xl font-extrabold text-white">{metrics.total}</h3>
        </div>
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Active Products</p>
          <h3 className="text-2xl font-extrabold text-emerald-400">{metrics.activeProducts}</h3>
        </div>
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Active Services</p>
          <h3 className="text-2xl font-extrabold text-indigo-400">{metrics.activeServices}</h3>
        </div>
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Inactive Items</p>
          <h3 className="text-2xl font-extrabold text-rose-400">{metrics.inactive}</h3>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search name, code, description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Types (Product/Service)</option>
          <option value="Product">Physical Product</option>
          <option value="Service">Professional Service</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Categories</option>
          {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Catalog Table */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/60 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase">
              <th className="py-4 px-6">Code & Type</th>
              <th className="py-4 px-6">Item Name & Category</th>
              <th className="py-4 px-6">Unit Price</th>
              <th className="py-4 px-6">Unit of Measurement</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-sm">
            {items.length === 0 ? (
              <tr><td colSpan="6" className="py-8 text-center text-slate-500">No products or services found matching criteria.</td></tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-4 px-6">
                    <div className="font-mono text-xs font-bold text-indigo-400">{item.code}</div>
                    <span className={`inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded ${
                      item.itemType === 'Product' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-indigo-500/10 text-indigo-400'
                    }`}>
                      {item.itemType}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-bold text-white">{item.name}</div>
                    <div className="text-xs text-slate-400">{item.category}</div>
                  </td>
                  <td className="py-4 px-6 font-mono text-xs font-bold text-emerald-400">
                    ₹{item.unitSellingPrice?.toLocaleString()} {item.currency}
                  </td>
                  <td className="py-4 px-6 text-slate-300 text-xs font-mono">{item.unitOfMeasurement}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${item.isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                      {item.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    <button
                      onClick={() => setSelectedItem(item)}
                      className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => { setEditError(''); setEditItem(item); }}
                      className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
                      title="Edit Item"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item._id, item.name)}
                      className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl"
                      title="Deactivate Item"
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

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm">
          <button
            onClick={() => setPage(p => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-xs font-semibold text-slate-400">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Create Product/Service Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Add Product or Professional Service</h3>
              <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            {createError && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-xl text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Item Type *</label>
                  <select
                    value={formData.itemType}
                    onChange={(e) => setFormData({ ...formData, itemType: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  >
                    <option value="Product">Physical Product</option>
                    <option value="Service">Professional Service</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Category *</label>
                  {categories.length === 0 ? (
                    <div className="text-xs text-amber-400 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/30">
                      No active product categories configured in Master Configuration.
                    </div>
                  ) : (
                    <select
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                    >
                      <option value="">Select category...</option>
                      {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                    </select>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Item Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Enterprise CRM License / Implementation Service"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Unit Selling Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="0.00"
                    value={formData.unitSellingPrice}
                    onChange={(e) => setFormData({ ...formData, unitSellingPrice: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Unit of Measurement *</label>
                  {units.length === 0 ? (
                    <div className="text-xs text-amber-400 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/30">
                      No active units of measurement configured in Master Configuration.
                    </div>
                  ) : (
                    <select
                      required
                      value={formData.unitOfMeasurement}
                      onChange={(e) => setFormData({ ...formData, unitOfMeasurement: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                    >
                      <option value="">Select unit...</option>
                      {units.map(u => <option key={u._id} value={u.name}>{u.name} ({u.code})</option>)}
                    </select>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Description</label>
                <textarea
                  rows="2"
                  placeholder="Item specifications and deliverables..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-800">
                <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl shadow">Save Catalog Item</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product/Service Modal */}
      {editItem && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Edit Catalog Item: {editItem.name}</h3>
              <button onClick={() => setEditItem(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            {editError && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-xl text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Item Code (Read-Only)</label>
                <input
                  type="text"
                  readOnly
                  value={editItem.code || ''}
                  className="w-full px-3.5 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-indigo-400 text-sm font-mono cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Item Name *</label>
                  <input
                    type="text"
                    required
                    value={editItem.name}
                    onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Category *</label>
                  <select
                    required
                    value={editItem.category}
                    onChange={(e) => setEditItem({ ...editItem, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  >
                    <option value="">Select category...</option>
                    {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Unit Selling Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={editItem.unitSellingPrice}
                    onChange={(e) => setEditItem({ ...editItem, unitSellingPrice: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Unit of Measurement *</label>
                  <select
                    required
                    value={editItem.unitOfMeasurement}
                    onChange={(e) => setEditItem({ ...editItem, unitOfMeasurement: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                  >
                    <option value="">Select unit...</option>
                    {units.map(u => <option key={u._id} value={u.name}>{u.name} ({u.code})</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Description</label>
                <textarea
                  rows="2"
                  value={editItem.description || ''}
                  onChange={(e) => setEditItem({ ...editItem, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm"
                />
              </div>

              <div>
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={editItem.isActive}
                    onChange={(e) => setEditItem({ ...editItem, isActive: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-xs font-bold text-slate-200">Catalog Item Active Status</span>
                </label>
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-800">
                <button type="button" onClick={() => setEditItem(null)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl shadow">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Catalog Item Details</h3>
              <button onClick={() => setSelectedItem(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2 text-xs">
              <p><strong>Item Code:</strong> <span className="font-mono text-indigo-400">{selectedItem.code}</span></p>
              <p><strong>Type:</strong> {selectedItem.itemType}</p>
              <p><strong>Name:</strong> {selectedItem.name}</p>
              <p><strong>Category:</strong> {selectedItem.category}</p>
              <p><strong>Unit Price:</strong> ₹{selectedItem.unitSellingPrice?.toLocaleString()} {selectedItem.currency}</p>
              <p><strong>Unit of Measurement:</strong> {selectedItem.unitOfMeasurement}</p>
              <p><strong>Description:</strong> {selectedItem.description || 'N/A'}</p>
              <p><strong>Status:</strong> {selectedItem.isActive ? 'Active' : 'Inactive'}</p>
            </div>
            <div className="pt-2 flex justify-end">
              <button onClick={() => setSelectedItem(null)} className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
