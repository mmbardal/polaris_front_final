// src/components/Dashboard.tsx
import { useState } from 'react';
import { getDashboardStats } from '../services/api';
// Import the correct type for the unwrapped data payload
import type { DashboardStatsData } from '../types';

// A reusable card component for displaying a single statistic
const StatCard = ({ title, value }: { title: string; value: string | number }) => (
  <div className="bg-white p-6 rounded-lg shadow-md text-center">
    <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">{title}</h3>
    <p className="text-3xl font-bold mt-2 text-gray-800">{value}</p>
  </div>
);

function Dashboard() {
  // The state now holds the nested 'result' object
  const [stats, setStats] = useState<DashboardStatsData['result'] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Function to fetch stats from the API
  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      // Construct the payload, converting dates to timestamps
      const payload = {
        ...(startDate && { startDate: new Date(startDate).getTime() }),
        ...(endDate && { endDate: new Date(endDate).getTime() }),
      };
      // The interceptor returns { result: { ... } }, so we access the nested object
      const response = await getDashboardStats(payload);
      setStats(response.data.result);
    } catch (err) {
      setError('Failed to fetch dashboard stats. Make sure the server is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4 text-gray-700">Dashboard Statistics</h2>
      
      {/* Filter Section */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-600 mb-1">Start Date</label>
          <input 
            type="date" 
            value={startDate} 
            onChange={e => setStartDate(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-600 mb-1">End Date</label>
          <input 
            type="date" 
            value={endDate} 
            onChange={e => setEndDate(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button 
          onClick={fetchStats}
          disabled={loading}
          className="self-end px-6 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
        >
          {loading ? 'Loading...' : 'Apply Filter'}
        </button>
      </div>

      {error && <p className="text-red-600 bg-red-100 p-3 rounded-md mb-4">{error}</p>}
      
      {/* Stats Display */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Logs" value={stats?.totalLogs?.toLocaleString() ?? 'N/A'} />
        {/* Handle cases where average values are returned as strings */}
        <StatCard title="Average RSRP" value={stats?.averageRsrp ? parseFloat(String(stats.averageRsrp)).toFixed(2) : 'N/A'} />
        <StatCard title="Average RSRQ" value={stats?.averageRsrq ? parseFloat(String(stats.averageRsrq)).toFixed(2) : 'N/A'} />
      </div>
    </div>
  );
}

export default Dashboard;
