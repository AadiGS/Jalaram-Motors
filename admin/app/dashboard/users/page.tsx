'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Users as UsersIcon, Key, Power } from 'lucide-react';
import api from '@/lib/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'BUSINESS_USER' | 'BRANCH_USER';
  dealer_id: string | null;
  showroom_ids: string[] | null;
  active: boolean;
  last_login_at: string | null;
  created_at: string;
  dealer_name?: string;
  showroom_names?: string[];
}

interface Dealer {
  id: string;
  name: string;
}

interface Showroom {
  id: string;
  name: string;
  dealer_id: string;
  city: string;
  state: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'BUSINESS_USER' as 'SUPER_ADMIN' | 'BUSINESS_USER' | 'BRANCH_USER',
    dealer_id: '',
    showroom_ids: [] as string[],
  });
  
  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch users first
      const usersRes = await api.get('/users');
      setUsers(usersRes.data.data || []);
      
      // Try to fetch dealers and showrooms, but don't fail if they error
      try {
        const dealersRes = await api.get('/dealers');
        console.log('=== DEALERS API RESPONSE ===');
        console.log('Full response:', dealersRes);
        console.log('Response data:', dealersRes.data);
        console.log('Dealers array:', dealersRes.data.data);
        console.log('Number of dealers:', dealersRes.data.data?.length || 0);
        
        const dealersData = dealersRes.data.data || [];
        setDealers(dealersData);
        console.log('✅ Dealers loaded:', dealersData.length);
      } catch (dealerError: any) {
        console.error('❌ Failed to fetch dealers:', dealerError);
        console.error('Error response:', dealerError.response);
        console.error('Error status:', dealerError.response?.status);
        console.error('Error data:', dealerError.response?.data);
        setDealers([]);
      }
      
      try {
        const showroomsRes = await api.get('/showrooms');
        console.log('=== SHOWROOMS API RESPONSE ===');
        console.log('Full response:', showroomsRes);
        console.log('Response data:', showroomsRes.data);
        console.log('Showrooms array:', showroomsRes.data.data);
        console.log('Number of showrooms:', showroomsRes.data.data?.length || 0);
        
        const showroomsData = showroomsRes.data.data || [];
        setShowrooms(showroomsData);
        console.log('✅ Showrooms loaded:', showroomsData.length);
      } catch (showroomError: any) {
        console.error('❌ Failed to fetch showrooms:', showroomError);
        console.error('Error response:', showroomError.response);
        console.error('Error status:', showroomError.response?.status);
        console.error('Error data:', showroomError.response?.data);
        setShowrooms([]);
      }
      
    } catch (error: any) {
      console.error('Failed to fetch users:', error);
      console.error('Error status:', error.response?.status);
      console.error('Error details:', error.response?.data);
      
      if (error.response?.status === 401) {
        alert('Session expired. Please log in again.');
        // Redirect to login
        window.location.href = '/login';
      } else {
        alert(`Failed to load user data. Error: ${error.response?.status || 'Network error'}. Please check console for details.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const getFilteredShowrooms = () => {
    if (!formData.dealer_id) return [];
    return showrooms.filter(s => s.dealer_id === formData.dealer_id);
  };

  const handleRoleChange = (role: 'SUPER_ADMIN' | 'BUSINESS_USER' | 'BRANCH_USER') => {
    setFormData({
      ...formData,
      role,
      dealer_id: '',
      showroom_ids: [],
    });
  };

  const handleEdit = (user: User) => {
    setEditingUserId(user.id);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      dealer_id: user.dealer_id || '',
      showroom_ids: user.showroom_ids || [],
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        dealer_id: formData.role !== 'SUPER_ADMIN' ? formData.dealer_id : null,
        showroom_ids: formData.role === 'BRANCH_USER' ? formData.showroom_ids : null,
        ...(formData.password && { password: formData.password }),
      };

      if (editingUserId) {
        await api.put(`/users/${editingUserId}`, payload);
      } else {
        if (!formData.password) {
          alert('Password is required for new users');
          return;
        }
        await api.post('/users', payload);
      }
      
      setShowForm(false);
      setEditingUserId(null);
      setFormData({ 
        name: '', 
        email: '', 
        password: '', 
        role: 'BUSINESS_USER',
        dealer_id: '',
        showroom_ids: [],
      });
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to save user');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await api.delete(`/users/${id}`);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      await api.post(`/users/${id}/toggle-status`);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to toggle user status');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    try {
      await api.post(`/users/${selectedUserId}/change-password`, {
        newPassword: passwordData.newPassword,
      });
      setShowPasswordModal(false);
      setSelectedUserId(null);
      setPasswordData({ newPassword: '', confirmPassword: '' });
      alert('Password changed successfully');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to change password');
    }
  };

  const getRoleDisplay = (user: User) => {
    const roleMap = {
      SUPER_ADMIN: 'Super Admin',
      BUSINESS_USER: 'Business User',
      BRANCH_USER: 'Branch User',
    };
    return roleMap[user.role] || user.role;
  };

  const getAccessDisplay = (user: User) => {
    if (user.role === 'SUPER_ADMIN') {
      return 'Full Access';
    }
    if (user.role === 'BUSINESS_USER' && user.dealer_name) {
      return `Dealer: ${user.dealer_name}`;
    }
    if (user.role === 'BRANCH_USER' && user.showroom_names && user.showroom_names.length > 0) {
      return `Showrooms: ${user.showroom_names.join(', ')}`;
    }
    return '-';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
        <p className="mt-2 text-gray-600">
          Manage user accounts and permissions
        </p>
      </div>

      <div className="mb-6">
        <button
          onClick={() => {
            setEditingUserId(null);
            setFormData({ 
              name: '', 
              email: '', 
              password: '', 
              role: 'BUSINESS_USER',
              dealer_id: '',
              showroom_ids: [],
            });
            setShowForm(true);
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add User
        </button>
      </div>

      {/* User Form */}
      {showForm && (
        <div className="mb-6 bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {editingUserId ? 'Edit User' : 'New User'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Password {!editingUserId && '*'}
              </label>
              <input
                type="password"
                required={!editingUserId}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={editingUserId ? 'Leave blank to keep current password' : ''}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Role *</label>
              <select
                required
                value={formData.role}
                onChange={(e) => handleRoleChange(e.target.value as any)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="SUPER_ADMIN">Super Admin - Full Access</option>
                <option value="BUSINESS_USER">Business User - Dealer Products Only</option>
                <option value="BRANCH_USER">Branch User - Showroom Products Only</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">
                {formData.role === 'SUPER_ADMIN' && 'Full access to all features and data'}
                {formData.role === 'BUSINESS_USER' && 'Can manage products for assigned dealer only'}
                {formData.role === 'BRANCH_USER' && 'Can manage products for assigned showroom(s) only'}
              </p>
            </div>

            {/* Dealer Selection (for Business User and Branch User) */}
            {(formData.role === 'BUSINESS_USER' || formData.role === 'BRANCH_USER') && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  {formData.role === 'BRANCH_USER' ? 'Step 1: Assign Dealer *' : 'Assign Dealer *'}
                </label>
                <select
                  required
                  value={formData.dealer_id}
                  onChange={(e) => setFormData({ ...formData, dealer_id: e.target.value, showroom_ids: [] })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select Dealer ({dealers.length} available)</option>
                  {dealers.map((dealer) => (
                    <option key={dealer.id} value={dealer.id}>
                      {dealer.name}
                    </option>
                  ))}
                </select>
                {dealers.length === 0 && (
                  <p className="mt-1 text-xs text-red-600">
                    ⚠️ No dealers available. Please create a dealer first at Dealers & Showrooms page.
                  </p>
                )}
                {dealers.length > 0 && (
                  <p className="mt-1 text-xs text-green-600">
                    ✅ {dealers.length} dealer(s) loaded successfully
                  </p>
                )}
                {formData.role === 'BRANCH_USER' && !formData.dealer_id && (
                  <p className="mt-1 text-xs text-blue-600">
                    Select a dealer first, then choose showroom(s) below
                  </p>
                )}
              </div>
            )}

            {/* Showroom Selection (for Branch User only) */}
            {formData.role === 'BRANCH_USER' && formData.dealer_id && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Step 2: Assign Showroom(s) *</label>
                <div className="mt-2 space-y-2 max-h-40 overflow-y-auto border border-gray-300 rounded-md p-3 bg-blue-50">
                  {getFilteredShowrooms().length === 0 ? (
                    <p className="text-sm text-gray-500">No showrooms available for this dealer</p>
                  ) : (
                    getFilteredShowrooms().map((showroom) => (
                      <label key={showroom.id} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={formData.showroom_ids.includes(showroom.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({
                                ...formData,
                                showroom_ids: [...formData.showroom_ids, showroom.id],
                              });
                            } else {
                              setFormData({
                                ...formData,
                                showroom_ids: formData.showroom_ids.filter(id => id !== showroom.id),
                              });
                            }
                          }}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="text-sm text-gray-700">
                          {showroom.name} ({showroom.city}, {showroom.state})
                        </span>
                      </label>
                    ))
                  )}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Select one or more showrooms this user can manage
                </p>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingUserId(null);
                  setFormData({ 
                    name: '', 
                    email: '', 
                    password: '', 
                    role: 'BUSINESS_USER',
                    dealer_id: '',
                    showroom_ids: [],
                  });
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                {editingUserId ? 'Update User' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Change Password</h3>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">New Password</label>
                <input
                  type="password"
                  required
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
                <input
                  type="password"
                  required
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setSelectedUserId(null);
                    setPasswordData({ newPassword: '', confirmPassword: '' });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                  Change Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {users.length === 0 ? (
          <div className="text-center py-12">
            <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No users</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating a new user.</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Access
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{user.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{user.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      user.role === 'SUPER_ADMIN'
                        ? 'bg-purple-100 text-purple-800'
                        : user.role === 'BUSINESS_USER'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {getRoleDisplay(user)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{getAccessDisplay(user)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleToggleStatus(user.id)}
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full cursor-pointer transition-colors ${
                        user.active
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      }`}
                      title={`Click to ${user.active ? 'deactivate' : 'activate'}`}
                    >
                      {user.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleEdit(user)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Edit user"
                    >
                      <Edit className="h-4 w-4 inline" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedUserId(user.id);
                        setShowPasswordModal(true);
                      }}
                      className="text-green-600 hover:text-green-900"
                      title="Change password"
                    >
                      <Key className="h-4 w-4 inline" />
                    </button>
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="text-red-600 hover:text-red-900"
                      title="Delete user"
                    >
                      <Trash2 className="h-4 w-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
