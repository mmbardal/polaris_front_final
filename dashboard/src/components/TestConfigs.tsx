// src/components/TestConfigs.tsx
import { useState, useEffect } from 'react';
import { createTestConfig, updateTestConfig, deleteTestConfig, getTestConfigs } from '../services/api';
import type { TestConfig, CreateTestConfigPayload, UpdateTestConfigPayload } from '../types';

function TestConfigs() {
  const [configs, setConfigs] = useState<TestConfig[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // State for the modal form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<TestConfig | null>(null);

  const fetchConfigs = async () => {
    setLoading(true);
    setError('');
    try {
      // Use the real API call
      const response = await getTestConfigs();
      setConfigs(response.data.result);
    } catch (err) {
      setError('Failed to fetch test configurations.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfigs();
  }, []);

  const handleOpenModal = (config: TestConfig | null = null) => {
    setEditingConfig(config);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingConfig(null);
  };

  const handleDelete = async (configId: number) => {
    // Using a simple confirm dialog as per the original code structure
    if (window.confirm('Are you sure you want to delete this configuration?')) {
      try {
        await deleteTestConfig({ configId });
        // Refetch configs to update the list
        fetchConfigs();
      } catch (err) {
        alert('Failed to delete configuration.');
        console.error(err);
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold text-gray-700">Test Configurations</h2>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700"
        >
          Create New Config
        </button>
      </div>

      {error && <p className="text-red-600 bg-red-100 p-3 rounded-md mb-4">{error}</p>}

      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Target</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Interval (s)</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading && <tr><td colSpan={5} className="text-center p-6 text-gray-500">Loading...</td></tr>}
            {!loading && configs.map((config) => (
              <tr key={config.id}>
                <td className="px-6 py-4 whitespace-nowrap">{config.test_type}</td>
                <td className="px-6 py-4 whitespace-nowrap break-all">{config.target}</td>
                <td className="px-6 py-4 whitespace-nowrap">{config.interval_seconds}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    config.is_enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {config.is_enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button onClick={() => handleOpenModal(config)} className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                  <button onClick={() => handleDelete(config.id)} className="text-red-600 hover:text-red-900">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <ConfigForm
          config={editingConfig}
          onClose={handleCloseModal}
          onSave={fetchConfigs}
        />
      )}
    </div>
  );
}

// Sub-component for the Create/Edit Form
const ConfigForm = ({ config, onClose, onSave }: { config: TestConfig | null, onClose: () => void, onSave: () => void }) => {
  const [formData, setFormData] = useState({
    testType: config?.test_type || 'PING',
    target: config?.target || '',
    intervalSeconds: config?.interval_seconds || 60,
    isEnabled: config ? Boolean(config.is_enabled) : true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (config) {
        // Update existing config
        const payload: UpdateTestConfigPayload = { 
          configId: config.id, 
          ...formData 
        };
        await updateTestConfig(payload);
      } else {
        // Create new config
        const payload: CreateTestConfigPayload = { 
          ...formData, 
          intervalSeconds: Number(formData.intervalSeconds) 
        };
        await createTestConfig(payload);
      }
      onSave(); // Refresh the list
      onClose(); // Close the modal
    } catch (err) {
      alert(`Failed to save configuration.`);
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-20">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        <h3 className="text-xl font-semibold mb-4">{config ? 'Edit' : 'Create'} Test Configuration</h3>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Test Type</label>
              <select value={formData.testType} onChange={e => setFormData({...formData, testType: e.target.value as CreateTestConfigPayload['testType']})} className="w-full p-2 border rounded mt-1">
                <option>PING</option>
                <option>HTTP_DOWNLOAD</option>
                <option>HTTP_UPLOAD</option>
                <option>DNS</option>
                <option>SMS</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">Target</label>
              <input type="text" value={formData.target} onChange={e => setFormData({...formData, target: e.target.value})} className="w-full p-2 border rounded mt-1" required />
            </div>
            <div>
              <label className="block text-sm font-medium">Interval (seconds)</label>
              <input type="number" value={formData.intervalSeconds} onChange={e => setFormData({...formData, intervalSeconds: Number(e.target.value)})} className="w-full p-2 border rounded mt-1" required />
            </div>
            <div className="flex items-center">
              <input type="checkbox" checked={formData.isEnabled} onChange={e => setFormData({...formData, isEnabled: e.target.checked})} className="h-4 w-4 rounded" />
              <label className="ml-2 text-sm">Is Enabled?</label>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TestConfigs;