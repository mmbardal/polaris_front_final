// src/App.tsx
import { useState } from 'react';
import Dashboard from './components/Dashboard';
import LogsTable from './components/LogsTable';
import MapView from './components/MapView';
import TestConfigs from './components/TestConfigs';
import ChartsView from './components/ChartsView';
import Login from './components/Login';

type View = 'dashboard' | 'logs' | 'map' | 'configs' | 'charts';
type AccessLevel = 'admin' | 'viewer';

// Define which views are available for each role
const viewPermissions: Record<AccessLevel, View[]> = {
  viewer: ['dashboard', 'logs', 'map', 'charts'],
  admin: ['dashboard', 'logs', 'map', 'configs', 'charts'],
};

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('authToken'));
  const [accessLevel, setAccessLevel] = useState<AccessLevel | null>(localStorage.getItem('accessLevel') as AccessLevel | null);
  const [activeView, setActiveView] = useState<View>('dashboard');

  const handleLoginSuccess = (newToken: string, newAccessLevel: AccessLevel) => {
    localStorage.setItem('authToken', newToken);
    localStorage.setItem('accessLevel', newAccessLevel);
    setToken(newToken);
    setAccessLevel(newAccessLevel);
    // Default to the dashboard view after login
    setActiveView('dashboard'); 
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('accessLevel');
    setToken(null);
    setAccessLevel(null);
  };

  if (!token || !accessLevel) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Filter the available views based on the user's role
  const availableViews = viewPermissions[accessLevel];

  const NavButton = ({ view, label }: { view: View; label: string }) => (
    <button
      onClick={() => setActiveView(view)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
        activeView === view
          ? 'bg-blue-600 text-white shadow-md'
          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
      }`}
    >
      {label}
    </button>
  );

  const renderView = () => {
    // Ensure a user cannot access a view they don't have permission for
    if (!availableViews.includes(activeView)) {
        // If the current view is restricted, default to the first available view (dashboard)
        setActiveView(availableViews[0]);
        return null; // Render will re-run with the correct view
    }

    switch (activeView) {
      case 'dashboard': return <Dashboard />;
      case 'logs': return <LogsTable />;
      case 'map': return <MapView />;
      case 'configs': return <TestConfigs />;
      case 'charts': return <ChartsView />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen font-sans">
      <header className="bg-white shadow-md sticky top-0 z-10">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-blue-700 mr-6">Network Dashboard</h1>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Map over the user's available views to create buttons */}
              {availableViews.includes('dashboard') && <NavButton view="dashboard" label="Dashboard Stats" />}
              {availableViews.includes('logs') && <NavButton view="logs" label="Logs Table" />}
              {availableViews.includes('map') && <NavButton view="map" label="Map View" />}
              {availableViews.includes('configs') && <NavButton view="configs" label="Test Configs" />}
              {availableViews.includes('charts') && <NavButton view="charts" label="Charts" />}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            Logout
          </button>
        </nav>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {renderView()}
      </main>
    </div>
  );
}

export default App;