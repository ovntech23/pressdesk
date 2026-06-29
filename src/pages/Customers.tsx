import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Pill } from '../components/UI/Pill';

export const Customers: React.FC = () => {
  const { state, fmtMoney } = useApp();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(() => {
    return state.customers[0]?.id || null;
  });

  const selectedCustomer = state.customers.find(c => c.id === selectedCustomerId);
  
  const customerJobs = selectedCustomer 
    ? state.jobs.filter(j => j.customer === selectedCustomer.name) 
    : [];

  const customerInvoices = selectedCustomer 
    ? state.invoices.filter(i => i.customer === selectedCustomer.name) 
    : [];

  return (
    <main className="p-7">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer List */}
        <div className="panel p-5 lg:col-span-2">
          <div className="mb-4">
            <h2 className="font-display font-extrabold text-lg">Customer Directory</h2>
            <p className="text-xs text-slate-500">Click on any customer to inspect detailed profile metrics.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Tag</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Last Order</th>
                </tr>
              </thead>
              <tbody>
                {state.customers.map(c => {
                  const isSelected = c.id === selectedCustomerId;
                  return (
                    <tr
                      key={c.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedCustomerId(c.id)}
                      className={isSelected ? 'bg-slate-100 hover:bg-slate-100' : ''}
                    >
                      <td>
                        <span className="font-medium">{c.name}</span>
                        <br />
                        <span className="text-xs text-slate-400">{c.contact}</span>
                      </td>
                      <td>
                        <Pill status={c.tag} />
                      </td>
                      <td className="font-mono">{c.orders}</td>
                      <td className="font-mono">{fmtMoney(c.spent)}</td>
                      <td className="font-mono text-xs">{c.lastOrder}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Customer Profile Detail */}
        <div className="panel p-5">
          <div id="customer-detail-body">
            {selectedCustomer ? (
              <div>
                <div className="font-display font-extrabold text-base">{selectedCustomer.name}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {selectedCustomer.contact} · {selectedCustomer.phone}
                </div>
                <div className="text-xs text-slate-500">{selectedCustomer.email}</div>
                
                <div className="mt-3 flex gap-4 text-sm">
                  <div>
                    <div className="stat-num" style={{ fontSize: '1.1rem' }}>
                      {selectedCustomer.orders}
                    </div>
                    <div className="text-xs text-slate-400">Total Orders</div>
                  </div>
                  <div>
                    <div className="stat-num" style={{ fontSize: '1.1rem' }}>
                      {fmtMoney(selectedCustomer.spent)}
                    </div>
                    <div className="text-xs text-slate-400">Lifetime Spend</div>
                  </div>
                </div>

                {/* Order History */}
                <div className="eyebrow mt-5">Order History</div>
                <div className="mt-2 space-y-2 max-h-48 overflow-y-auto pr-1">
                  {customerJobs.map(j => (
                    <div className="text-xs border-b border-line pb-2" key={j.id}>
                      <div className="flex justify-between">
                        <span className="font-mono text-slate-500">{j.id}</span>
                        <Pill status={j.status} />
                      </div>
                      <div className="font-medium mt-1">{j.title}</div>
                    </div>
                  ))}
                  {customerJobs.length === 0 && (
                    <div className="text-xs text-slate-400 italic">No jobs on record yet.</div>
                  )}
                </div>

                {/* Payment History */}
                <div className="eyebrow mt-5">Payment History</div>
                <div className="mt-2 space-y-2 max-h-48 overflow-y-auto pr-1">
                  {customerInvoices.map(i => (
                    <div className="text-xs flex justify-between border-b border-line pb-2" key={i.id}>
                      <span className="font-mono text-slate-500">{i.id}</span>
                      <span>{fmtMoney(i.paid)} / {fmtMoney(i.amount)}</span>
                    </div>
                  ))}
                  {customerInvoices.length === 0 && (
                    <div className="text-xs text-slate-400 italic">No invoices on record yet.</div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-slate-400 italic text-sm">
                Select a customer from the directory to review their detailed profile.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default Customers;
