import React from 'react';
import { useApp } from '../context/AppContext';
import { Pill } from '../components/UI/Pill';
import { Regmark, DynamicIcon } from '../components/Layout';
import { Line } from 'react-chartjs-2';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const Dashboard: React.FC = () => {
  const { state, isDelayed } = useApp();

  const active = state.jobs.filter(j => !["New", "Delivered"].includes(j.status)).length;
  const pending = state.jobs.filter(j => j.status === "New").length;
  const completed = state.jobs.filter(j => j.status === "Delivered").length;
  const delayed = state.jobs.filter(isDelayed).length;

  const stats = [
    { label: "Active Jobs", value: active, icon: "play-circle", tone: "text-pressblue" },
    { label: "Pending Jobs", value: pending, icon: "inbox", tone: "text-slate-500" },
    { label: "Completed (30d)", value: completed, icon: "check-circle-2", tone: "text-teal-600" },
    { label: "Delayed Jobs", value: delayed, icon: "alert-triangle", tone: "text-rose-600" },
  ];

  // Sales Chart Data configuration
  const chartData = {
    labels: state.salesHistory.map(s => s.month),
    datasets: [{
      label: "Sales (ZMW)",
      data: state.salesHistory.map(s => s.sales),
      borderColor: "#2D3A8C",
      backgroundColor: "rgba(45,58,140,0.08)",
      fill: true,
      tension: 0.35,
      pointRadius: 3,
      pointBackgroundColor: "#2D3A8C",
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        ticks: {
          callback: (value: any) => "K" + value / 1000 + "k",
          font: { family: "Inter", size: 11 }
        },
        grid: { color: "#EDEEEA" }
      },
      x: {
        ticks: { font: { family: "Inter", size: 11 } },
        grid: { display: false }
      }
    }
  };

  const statusDot: Record<string, string> = {
    Running: "bg-teal-500",
    Idle: "bg-slate-300",
    Fault: "bg-rose-500",
    Maintenance: "bg-amber-500"
  };

  // Jobs needing attention (delayed or high priority and not delivered)
  const attentionJobs = state.jobs
    .filter(j => isDelayed(j) || (j.priority === "High" && j.status !== "Delivered"))
    .slice(0, 5);

  // Materials stock overview (sorted by lowest stock ratio)
  const lowStockSorted = [...state.materials]
    .sort((a, b) => (a.stock / a.reorder) - (b.stock / b.reorder))
    .slice(0, 5);

  return (
    <main className="p-7 space-y-7">
      {/* Stat row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, idx) => (
          <div className="stat-card" key={idx}>
            <DynamicIcon name={s.icon} className={s.tone} style={{ width: 18, height: 18 }} />
            <div className="stat-num mt-2">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Sales Overview */}
        <div className="panel p-5 lg:col-span-2">
          <div className="eyebrow">
            <Regmark className="regmark" style={{ width: 12, height: 12 }} />
            Sales Overview · Last 6 Months
          </div>
          <div className="mt-3" style={{ height: 230 }}>
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        {/* Machine Status */}
        <div className="panel p-5">
          <div className="eyebrow">
            <Regmark className="regmark" style={{ width: 12, height: 12 }} />
            Machine Status
          </div>
          <div className="mt-3 space-y-3">
            {state.machines.map(m => (
              <div className="flex items-center justify-between text-sm" key={m.id}>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${statusDot[m.status] || 'bg-slate-300'}`}></span>
                  <span className="font-medium">{m.name}</span>
                </div>
                <Pill status={m.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Jobs Needing Attention */}
        <div className="panel p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="eyebrow">
              <Regmark className="regmark" style={{ width: 12, height: 12 }} />
              Jobs Needing Attention
            </div>
            <Link to="/jobs" className="text-xs font-semibold text-pressblue">View all jobs →</Link>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Deadline</th>
                </tr>
              </thead>
              <tbody>
                {attentionJobs.map(j => (
                  <tr key={j.id}>
                    <td>
                      <span className="font-mono text-xs text-slate-500">{j.id}</span>
                      <br />
                      <span className="font-medium">{j.title}</span>
                    </td>
                    <td>{j.customer}</td>
                    <td>
                      <Pill status={isDelayed(j) ? "Delayed" : j.status} />
                    </td>
                    <td className="font-mono text-xs">{j.deadline}</td>
                  </tr>
                ))}
                {attentionJobs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-xs text-slate-400 italic text-center py-4">No jobs needing attention</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Material Stock Overview */}
        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <div className="eyebrow">
              <Regmark className="regmark" style={{ width: 12, height: 12 }} />
              Material Stock
            </div>
            <Link to="/inventory" className="text-xs font-semibold text-pressblue">View all →</Link>
          </div>
          <div className="mt-3 space-y-3">
            {lowStockSorted.map(m => {
              const ratio = Math.min(100, (m.stock / (m.reorder * 1.6)) * 100);
              const low = m.stock <= m.reorder;
              const color = low ? "#D6455C" : "#2B9C82";
              return (
                <div key={m.id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-ink">{m.name}</span>
                    <span className={`font-mono ${low ? 'text-rose-600 font-semibold' : 'text-slate-500'}`}>
                      {m.stock} {m.unit}
                    </span>
                  </div>
                  <div className="stock-bar">
                    <div style={{ width: `${ratio}%`, background: color }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
