// src/components/MapView.tsx
import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { getMapData } from '../services/api';
import type { NetworkLog, GetMapDataPayload } from '../types';

// Define a default position for the map to center on initially
const DEFAULT_POSITION: [number, number] = [35.6892, 51.3890]; // Centered on Tehran

// --- Performance Calculation and Coloring ---
const getPerformance = (log: NetworkLog): { level: string; color: string } => {
  const signal = log.rsrp ?? log.rscp ?? log.rxlev;
  if (signal === null) return { level: 'Unknown', color: '#808080' }; // Grey

  if (signal >= -90) return { level: 'Excellent', color: '#28a745' }; // Green
  if (signal >= -100) return { level: 'Good', color: '#ffc107' };   // Yellow
  if (signal >= -110) return { level: 'Fair', color: '#fd7e14' };    // Orange
  return { level: 'Poor', color: '#dc3545' };      // Red
};

function MapView() {
  const [mapData, setMapData] = useState<NetworkLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // State for filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [networkType, setNetworkType] = useState<GetMapDataPayload['networkType']>('LTE');

  const fetchMapData = async () => {
    setLoading(true);
    setError('');
    try {
      const payload: GetMapDataPayload = {
        ...(startDate && { startDate: new Date(startDate).getTime() }),
        ...(endDate && { endDate: new Date(endDate).getTime() }),
        ...(networkType && { networkType }),
      };
      const response = await getMapData(payload);
      setMapData(response.data);
    } catch (err) {
      setError('Failed to fetch map data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  // Fetch data on initial component load
  useEffect(() => {
    fetchMapData();
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4 text-gray-700">Map View</h2>

      {/* Filter Section (Light Theme) */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[180px]">
          <label className="block text-sm font-medium text-gray-600 mb-1">Start Date</label>
          <input 
            type="date" 
            value={startDate} 
            onChange={e => setStartDate(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md"
          />
        </div>
        <div className="flex-1 min-w-[180px]">
          <label className="block text-sm font-medium text-gray-600 mb-1">End Date</label>
          <input 
            type="date" 
            value={endDate} 
            onChange={e => setEndDate(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md"
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-600 mb-1">Network Type</label>
          <select
            value={networkType}
            onChange={e => setNetworkType(e.target.value as GetMapDataPayload['networkType'])}
            className="w-full p-2 border border-gray-300 rounded-md"
          >
            <option value="LTE">LTE</option>
            <option value="WCDMA">WCDMA</option>
            <option value="GSM">GSM</option>
          </select>
        </div>
        <button 
          onClick={fetchMapData}
          disabled={loading}
          className="self-end px-6 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:bg-blue-300"
        >
          {loading ? 'Loading...' : 'Load Map Data'}
        </button>
      </div>

      {error && <p className="text-red-600 bg-red-100 p-3 rounded-md mb-4">{error}</p>}

      {/* Map Container */}
      <div className="h-[600px] w-full bg-white rounded-lg shadow-md overflow-hidden">
        <MapContainer center={DEFAULT_POSITION} zoom={12} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
          {/* Dark Theme TileLayer */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          {mapData.map(log => {
            if (!log.latitude || !log.longitude) return null;
            
            const performance = getPerformance(log);

            return (
              <CircleMarker
                key={log.id}
                center={[log.latitude, log.longitude]}
                radius={6}
                pathOptions={{ color: performance.color, fillColor: performance.color, fillOpacity: 0.8 }}
              >
                <Popup>
                  {/* Popup with dark background to be readable on the dark map */}
                  <div className="text-white" style={{ lineHeight: 1.6 }}>
                    <strong>Time:</strong> {new Date(log.timestamp).toLocaleString()}<br />
                    <strong style={{ color: performance.color }}>Performance: {performance.level}</strong><br />
                    <hr className="my-1 border-gray-600" />
                    {Object.entries(log).map(([key, value]) => {
                      if (value !== null && !['id', 'device_id', 'latitude', 'longitude', 'timestamp'].includes(key)) {
                        return <div key={key}><strong className="capitalize text-gray-400">{key.replace('_', ' ')}:</strong> {value}</div>;
                      }
                      return null;
                    })}
                  </div>
                </Popup>
              </CircleMarker>
            )
          })}
        </MapContainer>
      </div>
    </div>
  );
}

export default MapView;