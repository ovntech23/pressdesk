import React from 'react';
import { useApp } from '../context/AppContext';
import { Pill } from '../components/UI/Pill';

export const Dispatch: React.FC = () => {
  const { state, confirmDispatch } = useApp();

  const getStatusLabel = (status: string) => {
    if (status === "Delivered") return "Delivered";
    if (status === "Ready") return "Ready for Pickup";
    return "New";
  };

  return (
    <main className="p-7">
      <div className="panel p-5">
        <div className="mb-4">
          <h2 className="font-display font-extrabold text-lg">Dispatch Control Registry</h2>
          <p className="text-xs text-slate-500">Track final order handovers, pickups, and confirmed client receipts.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Job ID</th>
                <th>Customer</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {state.dispatch.map(d => (
                <tr key={d.id}>
                  <td className="font-mono text-xs">{d.jobId}</td>
                  <td className="font-medium">{d.customer}</td>
                  <td className="text-xs text-slate-500">{d.method}</td>
                  <td>
                    <Pill status={getStatusLabel(d.status)} />
                  </td>
                  <td className="font-mono text-xs">{d.date}</td>
                  <td>
                    {d.status !== "Delivered" ? (
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '.3rem .6rem', fontSize: '.7rem' }}
                        onClick={() => confirmDispatch(d.id)}
                      >
                        Confirm Delivered
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">Receipt Confirmed</span>
                    )}
                  </td>
                </tr>
              ))}
              {state.dispatch.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-slate-400 italic">No dispatch orders pending.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
};

export default Dispatch;
