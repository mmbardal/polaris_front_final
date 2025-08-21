// src/components/ChartsView.tsx
import { useState, useEffect, useMemo } from 'react';
import { getLogsTable } from '../services/api';
import type { NetworkLog } from '../types';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';

// Component to display a loading spinner or a message
const ChartWrapper = ({ title, loading, children }: { title: string, loading: boolean, children: React.ReactNode }) => (
  <div className="bg-white p-4 rounded-lg shadow-md min-h-[400px]">
    <h3 className="text-lg font-semibold text-gray-700 mb-4">{title}</h3>
    {loading ? <div className="flex items-center justify-center h-full"><p>Loading Chart Data...</p></div> : children}
  </div>
);

function ChartsView() {
  const [logs, setLogs] = useState<NetworkLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true);
      setError('');
      try {
        // Fetch the latest 500 logs for charting purposes
        const response = await getLogsTable({ limit: 500, offset: 0 });
        // Reverse the array to show time chronologically
        setLogs(response.data.result.reverse());
      } catch (err) {
        setError('Failed to fetch data for charts.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchChartData();
  }, []);

  // Memoize processed data to avoid re-calculation on every render
  const processedData = useMemo(() => {
    // 1. Data for LTE Signal Strength
    const lteTimeSeriesData = logs.map(log => ({
      time: new Date(log.timestamp).toLocaleTimeString(),
      RSRP: log.rsrp,
      RSRQ: log.rsrq,
    }));

    // 2. Data for 3G Signal Strength
    const wcdmaTimeSeriesData = logs.map(log => ({
        time: new Date(log.timestamp).toLocaleTimeString(),
        RSCP: log.rscp,
        'Ec/No': log.ecno,
    }));
    
    // 3. Data for GSM Signal Strength (NEW)
    const gsmTimeSeriesData = logs.map(log => ({
        time: new Date(log.timestamp).toLocaleTimeString(),
        RxLev: log.rxlev,
    }));

    // 4. Data for Network Type Distribution
    const networkCounts = logs.reduce((acc, log) => {
      const type = log.network_type || 'Unknown';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const networkPieData = Object.entries(networkCounts).map(([name, value]) => ({ name, value }));
    const PIE_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

    // 5. Data for RSRP Quality Distribution
    const getRsrpQuality = (rsrp: number | null) => {
      if (rsrp === null) return 'Unknown';
      if (rsrp >= -80) return 'Excellent';
      if (rsrp >= -90) return 'Good';
      if (rsrp >= -100) return 'Fair';
      return 'Poor';
    };
    const rsrpBuckets = logs.reduce((acc, log) => {
      const quality = getRsrpQuality(log.rsrp);
      acc[quality] = (acc[quality] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const rsrpBarData = [
        { name: 'Excellent', count: rsrpBuckets['Excellent'] || 0, fill: '#22c55e' },
        { name: 'Good', count: rsrpBuckets['Good'] || 0, fill: '#84cc16' },
        { name: 'Fair', count: rsrpBuckets['Fair'] || 0, fill: '#facc15' },
        { name: 'Poor', count: rsrpBuckets['Poor'] || 0, fill: '#ef4444' },
    ];

    // 6. Data for RSRQ Quality Distribution (NEW)
    const getRsrqQuality = (rsrq: number | null) => {
        if (rsrq === null) return 'Unknown';
        if (rsrq >= -10) return 'Excellent';
        if (rsrq >= -15) return 'Good';
        if (rsrq >= -20) return 'Fair';
        return 'Poor';
    };
    const rsrqBuckets = logs.reduce((acc, log) => {
        const quality = getRsrqQuality(log.rsrq);
        acc[quality] = (acc[quality] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    const rsrqBarData = [
        { name: 'Excellent', count: rsrqBuckets['Excellent'] || 0, fill: '#22c55e' },
        { name: 'Good', count: rsrqBuckets['Good'] || 0, fill: '#84cc16' },
        { name: 'Fair', count: rsrqBuckets['Fair'] || 0, fill: '#facc15' },
        { name: 'Poor', count: rsrqBuckets['Poor'] || 0, fill: '#ef4444' },
    ];

    return { lteTimeSeriesData, wcdmaTimeSeriesData, gsmTimeSeriesData, networkPieData, PIE_COLORS, rsrpBarData, rsrqBarData };
  }, [logs]);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4 text-gray-700">Graphical Analysis</h2>
      {error && <p className="text-red-600 bg-red-100 p-3 rounded-md mb-4">{error}</p>}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LTE Line Chart */}
        <div className="lg:col-span-2">
          <ChartWrapper title="LTE Signal Strength Over Time" loading={loading}>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={processedData.lteTimeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="RSRP" stroke="#8884d8" activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="RSRQ" stroke="#82ca9d" />
              </LineChart>
            </ResponsiveContainer>
          </ChartWrapper>
        </div>
        
        {/* 3G/WCDMA Line Chart */}
        <div className="lg:col-span-2">
          <ChartWrapper title="3G (WCDMA) Signal Strength Over Time" loading={loading}>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={processedData.wcdmaTimeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="RSCP" stroke="#ff7300" activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="Ec/No" stroke="#387908" />
              </LineChart>
            </ResponsiveContainer>
          </ChartWrapper>
        </div>
        
        {/* GSM Line Chart (NEW) */}
        <div className="lg:col-span-2">
          <ChartWrapper title="GSM Signal Strength (RxLev) Over Time" loading={loading}>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={processedData.gsmTimeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="RxLev" stroke="#e60049" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartWrapper>
        </div>

        {/* Network Type Pie Chart */}
        <ChartWrapper title="Network Type Distribution" loading={loading}>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie data={processedData.networkPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} label>
                {processedData.networkPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={processedData.PIE_COLORS[index % processedData.PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartWrapper>
        
        {/* RSRQ Bar Chart (NEW) */}
        <ChartWrapper title="RSRQ Signal Quality" loading={loading}>
            <ResponsiveContainer width="100%" height={350}>
                <BarChart data={processedData.rsrqBarData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count">
                        {processedData.rsrqBarData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </ChartWrapper>

        {/* RSRP Bar Chart */}
        <div className="lg:col-span-2">
            <ChartWrapper title="RSRP Signal Quality" loading={loading}>
                <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={processedData.rsrpBarData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="count">
                            {processedData.rsrpBarData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </ChartWrapper>
        </div>
      </div>
    </div>
  );
}

export default ChartsView;
