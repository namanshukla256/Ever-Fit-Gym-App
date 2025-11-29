import { useState, useEffect } from 'react';
import { Card } from '../components/common';
import { workoutsAPI } from '../services/api';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const CHART_COLORS = [
  'rgba(59, 130, 246, 0.8)',   // Blue
  'rgba(16, 185, 129, 0.8)',   // Green
  'rgba(245, 158, 11, 0.8)',   // Yellow
  'rgba(239, 68, 68, 0.8)',    // Red
  'rgba(139, 92, 246, 0.8)',   // Purple
  'rgba(236, 72, 153, 0.8)',   // Pink
  'rgba(20, 184, 166, 0.8)',   // Teal
  'rgba(249, 115, 22, 0.8)',   // Orange
];

const CHART_BORDERS = [
  'rgba(59, 130, 246, 1)',
  'rgba(16, 185, 129, 1)',
  'rgba(245, 158, 11, 1)',
  'rgba(239, 68, 68, 1)',
  'rgba(139, 92, 246, 1)',
  'rgba(236, 72, 153, 1)',
  'rgba(20, 184, 166, 1)',
  'rgba(249, 115, 22, 1)',
];

export function Charts() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      const res = await workoutsAPI.getStats();
      setStats(res.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!stats || Object.keys(stats.workouts_by_type || {}).length === 0) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Charts 📊</h1>
        <Card>
          <p className="text-gray-500 text-center py-12">
            No workout data available yet. Start logging workouts to see charts!
          </p>
        </Card>
      </div>
    );
  }

  const workoutTypes = Object.keys(stats.workouts_by_type);
  const workoutCounts = Object.values(stats.workouts_by_type);

  const pieData = {
    labels: workoutTypes.map(type => type.charAt(0).toUpperCase() + type.slice(1)),
    datasets: [
      {
        label: 'Workouts',
        data: workoutCounts,
        backgroundColor: CHART_COLORS.slice(0, workoutTypes.length),
        borderColor: CHART_BORDERS.slice(0, workoutTypes.length),
        borderWidth: 2,
      },
    ],
  };

  const barData = {
    labels: workoutTypes.map(type => type.charAt(0).toUpperCase() + type.slice(1)),
    datasets: [
      {
        label: 'Number of Workouts',
        data: workoutCounts,
        backgroundColor: CHART_COLORS.slice(0, workoutTypes.length),
        borderColor: CHART_BORDERS.slice(0, workoutTypes.length),
        borderWidth: 1,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
      },
      title: {
        display: true,
        text: 'Workout Distribution',
        font: { size: 16 },
      },
    },
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Workouts by Type',
        font: { size: 16 },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Charts 📊</h1>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">{stats.total_workouts}</p>
            <p className="text-gray-500">Total Workouts</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">{stats.total_duration} min</p>
            <p className="text-gray-500">Total Duration</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-orange-600">{stats.total_calories}</p>
            <p className="text-gray-500">Calories Burned</p>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Workout Type Distribution">
          <div className="flex justify-center items-center" style={{ height: '300px' }}>
            <Pie data={pieData} options={pieOptions} />
          </div>
        </Card>

        <Card title="Workouts by Category">
          <div className="flex justify-center items-center" style={{ height: '300px' }}>
            <Bar data={barData} options={barOptions} />
          </div>
        </Card>
      </div>

      {/* Breakdown Table */}
      <Card title="Detailed Breakdown" className="mt-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-2 font-semibold text-gray-600">Workout Type</th>
                <th className="text-center py-3 px-2 font-semibold text-gray-600">Count</th>
                <th className="text-center py-3 px-2 font-semibold text-gray-600">Percentage</th>
              </tr>
            </thead>
            <tbody>
              {workoutTypes.map((type, index) => (
                <tr key={type} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: CHART_COLORS[index] }}
                      ></span>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </div>
                  </td>
                  <td className="py-3 px-2 text-center font-medium">
                    {stats.workouts_by_type[type]}
                  </td>
                  <td className="py-3 px-2 text-center text-gray-600">
                    {((stats.workouts_by_type[type] / stats.total_workouts) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
