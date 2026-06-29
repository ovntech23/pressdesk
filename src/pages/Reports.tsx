import React from 'react';
import { useApp } from '../context/AppContext';
import { Pill } from '../components/UI/Pill';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export const Reports: React.FC = () => {
  const { state, fmtMoney } = useApp();

  // Profit Bar Chart Data Configuration
  const profitChartData = {
    labels: state.salesHistory.map(s => s.month),
    datasets: [
      {
        label: "Revenue",
        data: state.salesHistory.map(s => s.sales),
        backgroundColor: "#2D3A8C"
      },
      {
        label: "Est. Profit",
        data: state.salesHistory.map(s => Math.round(s.sales * 0.38)),
        backgroundColor: "#2B9C82"
      }
    ]
  };

  const profitChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: { font: { family: "Inter", size: 11 } }
      }
    },
    scales: {
      y: {
        ticks: { callback: (v: any) => "K" + v / 1000 + "k" },
        grid: { color: "#EDEEEA" }
      },
      x: { grid: { display: false } }
    }
  };

  // Material Doughnut Chart Calculation
  const materialCategories: Record<string, number> = {};
  state.materialTx
    .filter(t => t.type === "out")
    .forEach(t => {
      const mat = state.materials.find(m => m.id === t.materialId);
      if (mat) {
        materialCategories[mat.category] = (materialCategories[mat.category] || 0) + t.qty;
      }
    });

  const materialChartData = {
    labels: Object.keys(materialCategories),
    datasets: [
      {
        data: Object.values(materialCategories),
        backgroundColor: ["#2D3A8C", "#E2962F", "#2B9C82", "#D6455C", "#9CA3AF", "#7C86D6"]
      }
    ]
  };

  const materialChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right" as const,
        labels: { font: { family: "Inter", size: 11 }, boxWidth: 12 }
      }
    }
  };

  // Top Customers
  const topCustomers = [...state.customers]
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);

  return (
    <main className="p-7 space-y-7">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Sales & Profitability */}
        <div className="panel p-5">
          <div className="mb-4">
            <h3 className="font-display font-extrabold text-sm uppercase tracking-wider text-slate-500">
              Sales & Profitability Overview (Est. 38% Margin)
            </h3>
          </div>
          <div style={{ height: 240 }}>
            <Bar data={profitChartData} options={profitChartOptions} />
          </div>
        </div>

        {/* Material Consumption */}
        <div className="panel p-5">
          <div className="mb-4">
            <h3 className="font-display font-extrabold text-sm uppercase tracking-wider text-slate-500">
              Material Consumption by Category
            </h3>
          </div>
          <div style={{ height: 240 }}>
            <Doughnut data={materialChartData} options={materialChartOptions} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Customers */}
        <div className="panel p-5">
          <div className="mb-4">
            <h3 className="font-display font-extrabold text-sm uppercase tracking-wider text-slate-500">
              Top Customer Accounts by Spend
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Orders</th>
                  <th>Total Spend</th>
                </tr>
              </thead>
              <tbody>
                {topCustomers.map(c => (
                  <tr key={c.id}>
                    <td className="font-medium">{c.name}</td>
                    <td className="font-mono">{c.orders}</td>
                    <td className="font-mono">{fmtMoney(c.spent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Machine Performance summary */}
        <div className="panel p-5">
          <div className="mb-4">
            <h3 className="font-display font-extrabold text-sm uppercase tracking-wider text-slate-500">
              Active Fleet Service Analytics
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Machine</th>
                  <th>Lifetime Hours</th>
                  <th>Status</th>
                  <th>Next Service</th>
                </tr>
              </thead>
              <tbody>
                {state.machines.map(m => (
                  <tr key={m.id}>
                    <td className="font-medium">{m.name}</td>
                    <td className="font-mono">{m.hours.toLocaleString()}</td>
                    <td>
                      <Pill status={m.status} />
                    </td>
                    <td className="font-mono text-xs">{m.nextMaint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Staff summary list */}
      <div className="panel p-5">
        <div className="mb-4">
          <h3 className="font-display font-extrabold text-sm uppercase tracking-wider text-slate-500">
            Staff Output & Productivity Index
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Staff</th>
                <th>Role</th>
                <th>Handled</th>
                <th>Completed</th>
                <th>Errors</th>
                <th>Completion Rate</th>
              </tr>
            </thead>
            <tbody>
              {state.staff.map(s => {
                const completionRate = s.jobsHandled > 0 
                  ? Math.round((s.jobsCompleted / s.jobsHandled) * 100) 
                  : 0;
                return (
                  <tr key={s.id}>
                    <td className="font-medium">{s.name}</td>
                    <td className="text-xs text-slate-500">{s.role}</td>
                    <td className="font-mono">{s.jobsHandled}</td>
                    <td className="font-mono">{s.jobsCompleted}</td>
                    <td className="font-mono">{s.errors}</td>
                    <td className="font-mono">{completionRate}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
};

export default Reports;
