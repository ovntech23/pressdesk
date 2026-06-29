import React from 'react';
import { useApp } from '../context/AppContext';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const Staff: React.FC = () => {
  const { state } = useApp();

  // Bar Chart Data
  const chartData = {
    labels: state.staff.map(s => s.name.split(" ")[0]),
    datasets: [
      {
        label: "Handled",
        data: state.staff.map(s => s.jobsHandled),
        backgroundColor: "#D9DCEF"
      },
      {
        label: "Completed",
        data: state.staff.map(s => s.jobsCompleted),
        backgroundColor: "#2D3A8C"
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: { font: { family: "Inter", size: 11 } }
      }
    },
    scales: {
      y: { grid: { color: "#EDEEEA" } },
      x: { grid: { display: false }, ticks: { font: { size: 10 } } }
    }
  };

  return (
    <main className="p-7 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Staff Table */}
        <div className="panel p-5 lg:col-span-2">
          <div className="mb-4">
            <h2 className="font-display font-extrabold text-lg">Staff Performance Roster</h2>
            <p className="text-xs text-slate-500">Overview of works handled, completion rate indices, and output error tracking.</p>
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
                  const rate = s.jobsHandled > 0 ? Math.round((s.jobsCompleted / s.jobsHandled) * 100) : 0;
                  const barColor = rate >= 90 ? '#2B9C82' : rate >= 75 ? '#E2962F' : '#D6455C';
                  
                  return (
                    <tr key={s.id}>
                      <td className="font-medium">{s.name}</td>
                      <td className="text-xs text-slate-500">{s.role}</td>
                      <td className="font-mono">{s.jobsHandled}</td>
                      <td className="font-mono">{s.jobsCompleted}</td>
                      <td className={`font-mono ${s.errors > 1 ? 'text-rose-600 font-semibold' : ''}`}>
                        {s.errors}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="stock-bar" style={{ width: 80 }}>
                            <div style={{ width: `${rate}%`, background: barColor }}></div>
                          </div>
                          <span className="text-xs font-mono">{rate}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Staff workload chart */}
        <div className="panel p-5">
          <div className="mb-4">
            <h3 className="font-display font-extrabold text-sm uppercase tracking-wider text-slate-500">
              Workload Allocation
            </h3>
          </div>
          <div style={{ height: 260 }}>
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>
      </div>
    </main>
  );
};

export default Staff;
