import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Pill } from '../components/UI/Pill';
import { DynamicIcon } from '../components/Layout';

export const Inventory: React.FC = () => {
  const { state, addStock, fmtMoney } = useApp();
  const [activeTab, setActiveTab] = useState<'stock' | 'usage' | 'wastage'>('stock');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [selectedMaterialId, setSelectedMaterialId] = useState('');
  const [qty, setQty] = useState('');
  const [note, setNote] = useState('');

  const lowStockMaterials = state.materials.filter(m => m.stock <= m.reorder);

  const materialName = (id: string) => {
    const m = state.materials.find(x => x.id === id);
    return m ? m.name : id;
  };

  const usageTransactions = state.materialTx.filter(t => t.type === "out");
  const wastageTransactions = state.materialTx.filter(t => t.type === "wastage");

  const openStockModal = () => {
    if (state.materials.length > 0) setSelectedMaterialId(state.materials[0].id);
    setIsModalOpen(true);
  };

  const closeStockModal = () => {
    setIsModalOpen(false);
    setQty('');
    setNote('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qtyVal = parseFloat(qty);
    if (!isNaN(qtyVal)) {
      addStock(selectedMaterialId, qtyVal, note || "Manual stock-in");
    }
    closeStockModal();
  };

  return (
    <main className="p-7 space-y-4">
      {/* Low stock warning banner */}
      {lowStockMaterials.length > 0 && (
        <div className="panel p-4 flex items-center gap-3" style={{ borderColor: '#F3C7CD', background: '#FBE9EB' }}>
          <DynamicIcon name="alert-triangle" style={{ width: 18, height: 18, color: '#A82E40' }} />
          <div className="text-sm" style={{ color: '#A82E40' }}>
            <span className="font-semibold">{lowStockMaterials.length} material{lowStockMaterials.length > 1 ? "s" : ""} at or below reorder level: </span>
            {lowStockMaterials.map(m => m.name).join(", ")}
          </div>
        </div>
      )}

      {/* Title & Action */}
      <div className="flex items-center justify-between">
        <div className="flex gap-4 border-b border-line" style={{ width: '100%' }}>
          <button
            className={`tab-btn ${activeTab === 'stock' ? 'active' : ''}`}
            onClick={() => setActiveTab('stock')}
          >
            Material Stock
          </button>
          <button
            className={`tab-btn ${activeTab === 'usage' ? 'active' : ''}`}
            onClick={() => setActiveTab('usage')}
          >
            Consumption Log
          </button>
          <button
            className={`tab-btn ${activeTab === 'wastage' ? 'active' : ''}`}
            onClick={() => setActiveTab('wastage')}
          >
            Wastage Registry
          </button>
        </div>
        <button className="btn btn-primary whitespace-nowrap ml-4" onClick={openStockModal}>
          <DynamicIcon name="plus" style={{ width: 14, height: 14 }} />
          Stock-In
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'stock' && (
        <div className="panel p-5">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Reorder Level</th>
                  <th>Unit Cost</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {state.materials.map(m => {
                  const low = m.stock <= m.reorder;
                  const ratio = Math.min(100, (m.stock / (m.reorder * 1.6)) * 100);
                  return (
                    <tr key={m.id}>
                      <td className="font-medium">{m.name}</td>
                      <td className="text-xs text-slate-500">{m.category}</td>
                      <td className="font-mono">
                        {m.stock} {m.unit}
                        <div className="stock-bar mt-1" style={{ width: 90 }}>
                          <div style={{ width: `${ratio}%`, background: low ? '#D6455C' : '#2B9C82' }}></div>
                        </div>
                      </td>
                      <td className="font-mono text-xs text-slate-500">{m.reorder} {m.unit}</td>
                      <td className="font-mono text-xs">{fmtMoney(m.cost)}</td>
                      <td>
                        <Pill status={low ? "Low Stock" : "OK"} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'usage' && (
        <div className="panel p-5">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Material</th>
                  <th>Qty Used</th>
                  <th>Job</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {usageTransactions.map(t => (
                  <tr key={t.id}>
                    <td className="font-mono text-xs">{t.date}</td>
                    <td className="font-medium">{materialName(t.materialId)}</td>
                    <td className="font-mono">{t.qty}</td>
                    <td className="font-mono text-xs text-pressblue">{t.jobId || "—"}</td>
                    <td className="text-xs text-slate-500">{t.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-xs text-slate-400 mt-3">
            Usage rows are auto-deducted from stock when a job's materials are logged — no manual stock adjustment needed once the backend is connected.
          </div>
        </div>
      )}

      {activeTab === 'wastage' && (
        <div className="panel p-5">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Material</th>
                  <th>Qty Wasted</th>
                  <th>Job</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {wastageTransactions.map(t => (
                  <tr key={t.id}>
                    <td className="font-mono text-xs">{t.date}</td>
                    <td className="font-medium">{materialName(t.materialId)}</td>
                    <td className="font-mono text-rose-600">{t.qty}</td>
                    <td className="font-mono text-xs text-pressblue">{t.jobId || "—"}</td>
                    <td className="text-xs text-slate-500">{t.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manual Stock-In Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="font-display font-extrabold text-lg">Add Stock (Manual Entry)</div>
              <button onClick={closeStockModal} className="text-slate-500 hover:text-slate-700">
                <DynamicIcon name="x" style={{ width: 18, height: 18 }} />
              </button>
            </div>
            <form className="space-y-3" onSubmit={handleSubmit}>
              <div>
                <label className="text-xs font-semibold text-slate-500">Material</label>
                <select
                  value={selectedMaterialId}
                  onChange={(e) => setSelectedMaterialId(e.target.value)}
                  className="w-full border border-line rounded px-3 py-2 text-sm mt-1"
                  required
                >
                  {state.materials.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.stock} {m.unit} currently)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Quantity to Add</label>
                <input
                  type="number"
                  step="any"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="w-full border border-line rounded px-3 py-2 text-sm mt-1"
                  required
                  placeholder="e.g. 50"
                  min="0.01"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Log Note</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full border border-line rounded px-3 py-2 text-sm mt-1"
                  placeholder="e.g. restock from local vendor"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className="btn btn-ghost" onClick={closeStockModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">Log Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default Inventory;
