import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Pill } from '../components/UI/Pill';

export const Quotations: React.FC = () => {
  const { state, convertToJob, fmtMoney } = useApp();
  const [activeTab, setActiveTab] = useState<'quotes' | 'invoices'>('quotes');

  const handleConvert = (qId: string) => {
    convertToJob(qId);
    // Find matching job number (e.g. next increment)
    const nextNum = 2030 + state.jobs.length + 1;
    alert(`${qId} converted to job JOB-${nextNum}. Find it on the Job Production board.`);
  };

  return (
    <main className="p-7">
      <div className="flex gap-4 border-b border-line mb-5">
        <button
          className={`tab-btn ${activeTab === 'quotes' ? 'active' : ''}`}
          onClick={() => setActiveTab('quotes')}
        >
          Quotations
        </button>
        <button
          className={`tab-btn ${activeTab === 'invoices' ? 'active' : ''}`}
          onClick={() => setActiveTab('invoices')}
        >
          Invoices & Payments
        </button>
      </div>

      {/* Tab: Quotes */}
      {activeTab === 'quotes' && (
        <div className="panel p-5">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Quote ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {state.quotations.map(q => (
                  <tr key={q.id}>
                    <td className="font-mono text-xs">{q.id}</td>
                    <td className="font-medium">{q.customer}</td>
                    <td className="text-xs text-slate-500">{q.items}</td>
                    <td className="font-mono">{fmtMoney(q.total)}</td>
                    <td>
                      <Pill status={q.status} />
                    </td>
                    <td className="font-mono text-xs">{q.date}</td>
                    <td className="text-right">
                      {q.status === "Approved" && (
                        <button
                          className="btn btn-ghost"
                          style={{ padding: '.3rem .6rem', fontSize: '.7rem' }}
                          onClick={() => handleConvert(q.id)}
                        >
                          Convert to Job
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Invoices */}
      {activeTab === 'invoices' && (
        <div className="panel p-5">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Job</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Paid</th>
                  <th>Balance</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {state.invoices.map(i => {
                  const balance = i.amount - i.paid;
                  const pillClass = balance <= 0 ? "pill-teal" : i.paid > 0 ? "pill-amber" : "pill-coral";
                  const statusLabel = balance <= 0 ? "Paid" : i.paid > 0 ? "Partial" : "Unpaid";
                  return (
                    <tr key={i.id}>
                      <td className="font-mono text-xs">{i.id}</td>
                      <td className="font-mono text-xs">{i.jobId}</td>
                      <td className="font-medium">{i.customer}</td>
                      <td className="font-mono">{fmtMoney(i.amount)}</td>
                      <td className="font-mono">{fmtMoney(i.paid)}</td>
                      <td className={`font-mono ${balance > 0 ? 'text-rose-600 font-semibold' : ''}`}>
                        {fmtMoney(balance)}
                      </td>
                      <td>
                        <span className={`pill ${pillClass}`}>{statusLabel}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};

export default Quotations;
