'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

interface EmiSettings {
  id: number;
  is_enabled: boolean;
}

interface EmiBankConfig {
  id: number;
  bank_id: number;
  months: number;
  interest_rate: number;
  one_time_charge: number;
  charge_type: 'flat' | 'percentage';
  is_active: boolean;
}

interface EmiBank {
  id: number;
  name: string;
  logo_url?: string;
  is_active: boolean;
  sort_order: number;
  configs: EmiBankConfig[];
}

export default function EmiSettingsPage() {
  const [settings, setSettings] = useState<EmiSettings | null>(null);
  const [banks, setBanks] = useState<EmiBank[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedBanks, setExpandedBanks] = useState<Set<number>>(new Set());
  
  // Modal states
  const [showBankModal, setShowBankModal] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [editingBank, setEditingBank] = useState<EmiBank | null>(null);
  const [editingConfig, setEditingConfig] = useState<EmiBankConfig | null>(null);
  const [selectedBankId, setSelectedBankId] = useState<number | null>(null);
  
  // Form states
  const [bankForm, setBankForm] = useState({ name: '', logo_url: '', is_active: true, sort_order: 0 });
  const [configForm, setConfigForm] = useState({
    months: 12,
    interest_rate: 10,
    one_time_charge: 0,
    charge_type: 'flat' as 'flat' | 'percentage',
    is_active: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const [settingsRes, banksRes] = await Promise.all([
        axios.get(`${API_URL}/emi/settings`, { headers }),
        axios.get(`${API_URL}/emi/banks?admin=true`, { headers })
      ]);
      
      setSettings(settingsRes.data);
      setBanks(banksRes.data);
    } catch (error) {
      console.error('Error fetching EMI data:', error);
      alert('Failed to load EMI settings');
    } finally {
      setLoading(false);
    }
  };

  const toggleEmiEnabled = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await axios.put(
        `${API_URL}/emi/settings`,
        { is_enabled: !settings?.is_enabled },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSettings(response.data);
    } catch (error) {
      console.error('Error updating EMI settings:', error);
      alert('Failed to update EMI settings');
    }
  };

  const handleSaveBank = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const headers = { Authorization: `Bearer ${token}` };
      
      if (editingBank) {
        await axios.put(`${API_URL}/emi/banks/${editingBank.id}`, bankForm, { headers });
      } else {
        await axios.post(`${API_URL}/emi/banks`, bankForm, { headers });
      }
      
      await fetchData();
      setShowBankModal(false);
      setBankForm({ name: '', logo_url: '', is_active: true, sort_order: 0 });
      setEditingBank(null);
    } catch (error) {
      console.error('Error saving bank:', error);
      alert('Failed to save bank');
    }
  };

  const handleDeleteBank = async (id: number) => {
    if (!confirm('Are you sure you want to delete this bank? All configurations will be deleted.')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('auth_token');
      await axios.delete(`${API_URL}/emi/banks/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchData();
    } catch (error) {
      console.error('Error deleting bank:', error);
      alert('Failed to delete bank');
    }
  };

  const handleSaveConfig = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const headers = { Authorization: `Bearer ${token}` };
      
      if (editingConfig) {
        await axios.put(`${API_URL}/emi/configs/${editingConfig.id}`, configForm, { headers });
      } else if (selectedBankId) {
        await axios.post(`${API_URL}/emi/banks/${selectedBankId}/configs`, configForm, { headers });
      }
      
      await fetchData();
      setShowConfigModal(false);
      setConfigForm({ months: 12, interest_rate: 10, one_time_charge: 0, charge_type: 'flat', is_active: true });
      setEditingConfig(null);
      setSelectedBankId(null);
    } catch (error: any) {
      console.error('Error saving configuration:', error);
      alert(error.response?.data?.error || 'Failed to save configuration');
    }
  };

  const handleDeleteConfig = async (id: number) => {
    if (!confirm('Are you sure you want to delete this configuration?')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('auth_token');
      await axios.delete(`${API_URL}/emi/configs/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchData();
    } catch (error) {
      console.error('Error deleting configuration:', error);
      alert('Failed to delete configuration');
    }
  };

  const openBankModal = (bank?: EmiBank) => {
    if (bank) {
      setEditingBank(bank);
      setBankForm({
        name: bank.name,
        logo_url: bank.logo_url || '',
        is_active: bank.is_active,
        sort_order: bank.sort_order
      });
    } else {
      setEditingBank(null);
      setBankForm({ name: '', logo_url: '', is_active: true, sort_order: 0 });
    }
    setShowBankModal(true);
  };

  const openConfigModal = (bankId: number, config?: EmiBankConfig) => {
    if (config) {
      setEditingConfig(config);
      setConfigForm({
        months: config.months,
        interest_rate: config.interest_rate,
        one_time_charge: config.one_time_charge,
        charge_type: config.charge_type || 'flat',
        is_active: config.is_active
      });
      setSelectedBankId(null);
    } else {
      setEditingConfig(null);
      setSelectedBankId(bankId);
      setConfigForm({ months: 12, interest_rate: 10, one_time_charge: 0, charge_type: 'flat', is_active: true });
    }
    setShowConfigModal(true);
  };

  const toggleBankExpand = (bankId: number) => {
    setExpandedBanks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(bankId)) {
        newSet.delete(bankId);
      } else {
        newSet.add(bankId);
      }
      return newSet;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading EMI settings...</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">EMI Settings</h1>
      
      {/* Enable/Disable EMI */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold mb-2">EMI Calculator</h2>
            <p className="text-gray-600">Enable or disable the EMI calculator feature on the frontend</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings?.is_enabled || false}
              onChange={toggleEmiEnabled}
              className="sr-only peer"
            />
            <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </div>

      {/* Banks Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Banks & Configurations</h2>
          <button
            onClick={() => openBankModal()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
          >
            <Plus size={20} />
            Add Bank
          </button>
        </div>

        {banks.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No banks configured yet</p>
        ) : (
          <div className="space-y-4">
            {banks.map(bank => (
              <div key={bank.id} className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => toggleBankExpand(bank.id)}
                      className="text-gray-600 hover:text-gray-800"
                    >
                      {expandedBanks.has(bank.id) ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                    <div>
                      <h3 className="font-semibold text-lg">{bank.name}</h3>
                      <div className="flex gap-2 text-sm">
                        <span className={`px-2 py-1 rounded ${bank.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {bank.is_active ? 'Active' : 'Inactive'}
                        </span>
                        <span className="text-gray-600">
                          {bank.configs.length} configuration{bank.configs.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openConfigModal(bank.id)}
                      className="bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 flex items-center gap-1"
                    >
                      <Plus size={16} />
                      Add Config
                    </button>
                    <button
                      onClick={() => openBankModal(bank)}
                      className="text-blue-600 hover:text-blue-800 p-2"
                    >
                      <Edit2 size={20} />
                    </button>
                    <button
                      onClick={() => handleDeleteBank(bank.id)}
                      className="text-red-600 hover:text-red-800 p-2"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                {expandedBanks.has(bank.id) && (
                  <div className="p-4 bg-white">
                    {bank.configs.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No configurations yet</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Months</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Interest Rate (%)</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">One-time Charge</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {bank.configs.map(config => (
                              <tr key={config.id}>
                                <td className="px-4 py-3">{config.months}</td>
                                <td className="px-4 py-3">{config.interest_rate}%</td>
                                <td className="px-4 py-3">
                                  {config.charge_type === 'percentage' 
                                    ? `${config.one_time_charge}%` 
                                    : `₹${config.one_time_charge.toLocaleString()}`}
                                </td>
                                <td className="px-4 py-3">
                                  <span className={`px-2 py-1 text-xs rounded ${config.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {config.is_active ? 'Active' : 'Inactive'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <button
                                    onClick={() => openConfigModal(bank.id, config)}
                                    className="text-blue-600 hover:text-blue-800 mr-3"
                                  >
                                    <Edit2 size={16} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteConfig(config.id)}
                                    className="text-red-600 hover:text-red-800"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bank Modal */}
      {showBankModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">
              {editingBank ? 'Edit Bank' : 'Add New Bank'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                <input
                  type="text"
                  value={bankForm.name}
                  onChange={(e) => setBankForm({ ...bankForm, name: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="e.g., HDFC Bank"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bank Logo URL (Optional)</label>
                <input
                  type="text"
                  value={bankForm.logo_url}
                  onChange={(e) => setBankForm({ ...bankForm, logo_url: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="https://example.com/logo.png"
                />
                <p className="text-xs text-gray-500 mt-1">Enter a URL to a bank logo image</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
                <input
                  type="number"
                  value={bankForm.sort_order}
                  onChange={(e) => setBankForm({ ...bankForm, sort_order: parseInt(e.target.value) })}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="bankActive"
                  checked={bankForm.is_active}
                  onChange={(e) => setBankForm({ ...bankForm, is_active: e.target.checked })}
                  className="rounded"
                />
                <label htmlFor="bankActive" className="text-sm font-medium text-gray-700">Active</label>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSaveBank}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setShowBankModal(false);
                  setEditingBank(null);
                  setBankForm({ name: '', logo_url: '', is_active: true, sort_order: 0 });
                }}
                className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Config Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">
              {editingConfig ? 'Edit Configuration' : 'Add New Configuration'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Number of Months</label>
                <input
                  type="number"
                  value={configForm.months}
                  onChange={(e) => setConfigForm({ ...configForm, months: parseInt(e.target.value) })}
                  className="w-full border rounded-lg px-3 py-2"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Interest Rate (% per annum)</label>
                <input
                  type="number"
                  step="0.01"
                  value={configForm.interest_rate}
                  onChange={(e) => setConfigForm({ ...configForm, interest_rate: parseFloat(e.target.value) })}
                  className="w-full border rounded-lg px-3 py-2"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Charge Type</label>
                <select
                  value={configForm.charge_type}
                  onChange={(e) => setConfigForm({ ...configForm, charge_type: e.target.value as 'flat' | 'percentage' })}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="flat">Flat Amount (₹)</option>
                  <option value="percentage">Percentage (%)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  One-time Charge {configForm.charge_type === 'flat' ? '(₹)' : '(%)'}
                </label>
                <input
                  type="number"
                  value={configForm.one_time_charge}
                  onChange={(e) => setConfigForm({ ...configForm, one_time_charge: parseFloat(e.target.value) })}
                  className="w-full border rounded-lg px-3 py-2"
                  min="0"
                  step={configForm.charge_type === 'percentage' ? '0.01' : '1'}
                  max={configForm.charge_type === 'percentage' ? '100' : undefined}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="configActive"
                  checked={configForm.is_active}
                  onChange={(e) => setConfigForm({ ...configForm, is_active: e.target.checked })}
                  className="rounded"
                />
                <label htmlFor="configActive" className="text-sm font-medium text-gray-700">Active</label>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSaveConfig}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setShowConfigModal(false);
                  setEditingConfig(null);
                  setSelectedBankId(null);
                  setConfigForm({ months: 12, interest_rate: 10, one_time_charge: 0, charge_type: 'flat', is_active: true });
                }}
                className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
