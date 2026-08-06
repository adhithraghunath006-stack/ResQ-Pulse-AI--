'use client'; // 🔥 Next.js App Router mandatory client-side switch

import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface IncidentChartsProps {
  incidents: any[];
}

export default function IncidentCharts({ incidents = [] }: IncidentChartsProps) {
  // 1. Live Data Processing
  const highCount = incidents.filter(i => i.priority === 'HIGH').length;
  const medCount = incidents.filter(i => i.priority === 'MEDIUM').length;
  const lowCount = incidents.filter(i => i.priority === 'LOW').length;

  const categories: { [key: string]: number } = {};
  incidents.forEach(i => {
    const cls = i.damage_classification || 'Other';
    const shortCls = cls.length > 20 ? cls.substring(0, 17) + '...' : cls;
    categories[shortCls] = (categories[shortCls] || 0) + 1;
  });

  const pieData = {
    labels: ['HIGH Priority', 'MEDIUM Priority', 'LOW Priority'],
    datasets: [
      {
        data: [highCount, medCount, lowCount],
        backgroundColor: ['rgba(239, 68, 68, 0.8)', 'rgba(245, 158, 11, 0.8)', 'rgba(16, 185, 129, 0.8)'],
        borderColor: ['#ef4444', '#f59e0b', '#10b981'],
        borderWidth: 1,
      },
    ],
  };

  const barData = {
    labels: Object.keys(categories),
    datasets: [
      {
        label: 'Incident Volume',
        data: Object.values(categories),
        backgroundColor: 'rgba(6, 182, 212, 0.7)',
        borderColor: '#06b6d4',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#e2e8f0' } }
    },
    scales: {
      x: { grid: { color: '#1e293b' }, ticks: { color: '#cbd5e1' } },
      y: { grid: { color: '#1e293b' }, ticks: { color: '#cbd5e1', stepSize: 1 } }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 my-5">
      {/* Bar Chart */}
      <div className="bg-[#0f172a] border border-[#1e293b] p-5 rounded-lg h-[300px]">
        <h4 className="text-[#06b6d4] mt-0 mb-3 text-sm tracking-wider uppercase font-semibold">INCIDENT CLASSIFICATION MATRIX</h4>
        <div className="h-[230px]">
          <Bar data={barData} options={chartOptions} />
        </div>
      </div>

      {/* Pie Chart */}
      <div className="bg-[#0f172a] border border-[#1e293b] p-5 rounded-lg h-[300px]">
        <h4 className="text-[#06b6d4] mt-0 mb-3 text-sm tracking-wider uppercase font-semibold">SEVERITY DISTRIBUTION MATRIX</h4>
        <div className="h-[230px] flex justify-center">
          <Pie data={pieData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#e2e8f0' } } } }} />
        </div>
      </div>
    </div>
  );
}