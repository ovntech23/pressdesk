import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Pill } from '../components/UI/Pill';
import { DynamicIcon } from '../components/Layout';

const STATUS_BORDER: Record<string, string> = {
  Running: "#2B9C82",
  Idle: "#9CA3AF",
  Fault: "#D6455C",
  Maintenance: "#E2962F"
};

const TYPE_ICON: Record<string, string> = {
  "Large Format Printer": "printer",
  "Heat Press": "flame",
  "Contour Cutter": "scissors"
};

const LOG_ICON: Record<string, string> = {
  fault: "alert-triangle",
  maintenance: "wrench",
  downtime: "clock"
};

const LOG_COLOR: Record<string, string> = {
  fault: "#D6455C",
  maintenance: "#2D3A8C",
  downtime: "#E2962F"
};

export const Machines: React.FC = () => {
  const { state, reportFault } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMachineId, setSelectedMachineId] = useState('');
  const [note, setNote] = useState('');

  const machineName = (id: string) => {
    const m = state.machines.find(x => x.id === id);
    return m ? m.name : id;
  };

  const sortedLogs = [...state.machineLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const openFaultModal = () => {
    if (state.machines.length > 0) setSelectedMachineId(state.machines[0].id);
    setIsModalOpen(true);
  };

  const closeFaultModal = () => {
    setIsModalOpen(false);
    setNote('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMachineId && note) {
      reportFault(selectedMachineId, note);
    }
    closeFaultModal();
  };

  return (
    <main className="p-7 space-y-6">
      {/* Title & Action Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-display font-extrabold text-lg">Machine Roster</h2>
        <button className="btn btn-danger" onClick={openFaultModal}>
          <DynamicIcon name="alert-triangle" style={{ width: 14, height: 14 }} />
          Report Machine Fault
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Machine Status Cards Grid */}
        <div className="lg:col-span-2 space-y-3" id="machine-cards">
          {state.machines.map(m => (
            <div
              className="panel p-4 flex items-center justify-between"
              style={{ borderLeft: `4px solid ${STATUS_BORDER[m.status] || '#9CA3AF'}` }}
              key={m.id}
            >
              <div className="flex items-center gap-3">
                <div style={{ width: 38, height: 38, borderRadius: '.4rem', background: '#F1F2EE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <DynamicIcon name={TYPE_ICON[m.type] || 'cog'} style={{ width: 18, height: 18, color: '#2D3A8C' }} />
                </div>
                <div>
                  <div className="font-medium text-sm">{m.name}</div>
                  <div className="text-xs text-slate-500">{m.type} · {m.hours.toLocaleString()} hrs lifetime</div>
                </div>
              </div>
              <div className="text-right">
                <Pill status={m.status} />
                <div className="text-xs text-slate-400 mt-1">
                  Next service: <span className="font-mono">{m.nextMaint}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Machine Logs Panel */}
        <div className="panel p-5">
          <div className="mb-4">
            <h3 className="font-display font-extrabold text-sm uppercase tracking-wider text-slate-500">
              Operations & Fault Log
            </h3>
          </div>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-1" id="machine-log">
            {sortedLogs.map(l => (
              <div className="flex gap-3 text-xs border-b border-line pb-2" key={l.id}>
                <DynamicIcon
                  name={LOG_ICON[l.type] || 'alert-triangle'}
                  style={{ width: 14, height: 14, color: LOG_COLOR[l.type] || '#757B82', marginTop: 2, flexShrink: 0 }}
                />
                <div>
                  <div className="font-medium text-ink">
                    {machineName(l.machineId)}{' '}
                    <span className="text-slate-400 font-mono">· {l.date}</span>
                  </div>
                  <div className="text-slate-500 mt-0.5">{l.note}</div>
                </div>
              </div>
            ))}
            {sortedLogs.length === 0 && (
              <div className="text-center py-6 text-slate-400 italic">No logs recorded.</div>
            )}
          </div>
        </div>
      </div>

      {/* Report Fault Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="font-display font-extrabold text-lg">Report Machine Fault</div>
              <button onClick={closeFaultModal} className="text-slate-500 hover:text-slate-700">
                <DynamicIcon name="x" style={{ width: 18, height: 18 }} />
              </button>
            </div>
            <form className="space-y-3" onSubmit={handleSubmit}>
              <div>
                <label className="text-xs font-semibold text-slate-500">Machine</label>
                <select
                  value={selectedMachineId}
                  onChange={(e) => setSelectedMachineId(e.target.value)}
                  className="w-full border border-line rounded px-3 py-2 text-sm mt-1"
                  required
                >
                  {state.machines.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.status})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Fault Details / Diagnostic Note</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full border border-line rounded px-3 py-2 text-sm mt-1"
                  rows={3}
                  required
                  placeholder="Describe blade carriage errors, nozzle blockages, or failure symptoms..."
                ></textarea>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className="btn btn-ghost" onClick={closeFaultModal}>Cancel</button>
                <button type="submit" className="btn btn-danger">Log Fault</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default Machines;
