import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Users,
  Building2,
  BarChart3,
  Trash2,
  Edit2,
  Shield,
  CheckCircle,
  AlertCircle,
  Search,
  ChevronDown,
} from 'lucide-react';
import api from '../services/api';

interface User {
  _id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: 'USER' | 'ADMIN';
  isActive: boolean;
  createdAt: string;
}

interface Company {
  id: string;
  name: string;
  website?: string;
  owner_email?: string;
  owner_name?: string;
  contact_count?: number;
  industry?: string;
  created_at?: string;
}

interface AdminStats {
  totalUsers: number;
  totalCompanies: number;
  activeUsers: number;
  totalEmailsSent: number;
  totalCampaigns: number;
}

export default function AdminPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'companies'>('stats');
  const [loading, setLoading] = useState(true);

  // Stats
  const [stats, setStats] = useState<AdminStats | null>(null);

  // Users
  const [users, setUsers] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userLoading, setUserLoading] = useState(false);

  // Companies
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companySearch, setCompanySearch] = useState('');
  const [companyLoading, setCompanyLoading] = useState(false);

  // Edit modal
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);

  useEffect(() => {
    checkAdminAccess();
  }, []);

  useEffect(() => {
    if (activeTab === 'stats') {
      fetchStats();
    } else if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'companies') {
      fetchCompanies();
    }
  }, [activeTab]);

  const checkAdminAccess = async () => {
    try {
      const response = await api.get('/admin/stats');
      // If we can fetch stats, user is admin
      setLoading(false);
    } catch (error: any) {
      if (error.response?.status === 403) {
        toast.error('Admin access required');
        navigate('/dashboard');
      }
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/stats');
      setStats(response.data);
    } catch (error: any) {
      toast.error('Failed to load stats');
    }
  };

  const fetchUsers = async () => {
    try {
      setUserLoading(true);
      const response = await api.get('/admin/users?limit=100');
      setUsers(response.data.users || []);
    } catch (error: any) {
      toast.error('Failed to load users');
    } finally {
      setUserLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      setCompanyLoading(true);
      const response = await api.get('/admin/companies?limit=100');
      setCompanies(response.data.companies || []);
    } catch (error: any) {
      toast.error('Failed to load companies');
    } finally {
      setCompanyLoading(false);
    }
  };

  const handleUpdateUserRole = async (userId: string, newRole: 'USER' | 'ADMIN') => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
      toast.success('User role updated');
      setEditingUser(null);
    } catch (error: any) {
      toast.error('Failed to update user role');
    }
  };

  const handleDeactivateUser = async (userId: string) => {
    try {
      await api.put(`/admin/users/${userId}/deactivate`);
      setUsers(users.map(u => u._id === userId ? { ...u, isActive: false } : u));
      toast.success('User deactivated');
    } catch (error: any) {
      toast.error('Failed to deactivate user');
    }
  };

  const handleActivateUser = async (userId: string) => {
    try {
      await api.put(`/admin/users/${userId}/activate`);
      setUsers(users.map(u => u._id === userId ? { ...u, isActive: true } : u));
      toast.success('User activated');
    } catch (error: any) {
      toast.error('Failed to activate user');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers(users.filter(u => u._id !== userId));
      toast.success('User deleted');
    } catch (error: any) {
      toast.error('Failed to delete user');
    }
  };

  const handleDeleteCompany = async (companyId: string) => {
    if (!window.confirm('Are you sure you want to delete this company? All contacts will be deleted too.')) {
      return;
    }

    try {
      await api.delete(`/admin/companies/${companyId}`);
      setCompanies(companies.filter(c => c.id !== companyId));
      toast.success('Company deleted');
    } catch (error: any) {
      toast.error('Failed to delete company');
    }
  };

  const filteredUsers = users.filter(u =>
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    (u.firstName || '').toLowerCase().includes(userSearch.toLowerCase()) ||
    (u.lastName || '').toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredCompanies = companies.filter(c =>
    (c.name || '').toLowerCase().includes(companySearch.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-slate-700 rounded-lg transition"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-5 h-5 text-slate-400 hover:text-white" />
            </button>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <div className="p-2 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg">
                <Shield className="w-5 h-5 text-white" />
              </div>
              Admin Panel
            </h1>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            {(['stats', 'users', 'companies'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium transition capitalize ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-slate-400 hover:text-slate-300'
                }`}
              >
                {tab === 'stats' && '📊 Statistics'}
                {tab === 'users' && '👥 Users'}
                {tab === 'companies' && '🏢 Companies'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Tab */}
        {activeTab === 'stats' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {stats && (
              <>
                <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-400 text-sm font-medium">Total Users</p>
                      <p className="text-3xl font-bold text-white mt-2">{stats.totalUsers}</p>
                    </div>
                    <Users className="w-10 h-10 text-blue-500 opacity-20" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-400 text-sm font-medium">Active Users</p>
                      <p className="text-3xl font-bold text-white mt-2">{stats.activeUsers}</p>
                    </div>
                    <CheckCircle className="w-10 h-10 text-green-500 opacity-20" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-400 text-sm font-medium">Companies</p>
                      <p className="text-3xl font-bold text-white mt-2">{stats.totalCompanies}</p>
                    </div>
                    <Building2 className="w-10 h-10 text-purple-500 opacity-20" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-400 text-sm font-medium">Campaigns</p>
                      <p className="text-3xl font-bold text-white mt-2">{stats.totalCampaigns}</p>
                    </div>
                    <BarChart3 className="w-10 h-10 text-orange-500 opacity-20" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-400 text-sm font-medium">Emails Sent</p>
                      <p className="text-3xl font-bold text-white mt-2">{stats.totalEmailsSent}</p>
                    </div>
                    <BarChart3 className="w-10 h-10 text-green-500 opacity-20" />
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div>
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {userLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-8 text-slate-400">No users found</div>
            ) : (
              <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl border border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-900 border-b border-slate-600">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Email</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Name</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Role</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Status</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr key={user._id} className="border-b border-slate-600 hover:bg-slate-800 transition">
                          <td className="px-6 py-4 text-sm text-white">{user.email}</td>
                          <td className="px-6 py-4 text-sm text-slate-300">
                            {user.firstName} {user.lastName}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <select
                              value={user.role}
                              onChange={(e) =>
                                handleUpdateUserRole(user._id, e.target.value as 'USER' | 'ADMIN')
                              }
                              className="px-3 py-1 bg-slate-900 border border-slate-600 rounded text-white text-xs cursor-pointer"
                            >
                              <option value="USER">User</option>
                              <option value="ADMIN">Admin</option>
                            </select>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            {user.isActive ? (
                              <span className="inline-flex items-center gap-1 text-green-400">
                                <CheckCircle className="w-4 h-4" />
                                Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-red-400">
                                <AlertCircle className="w-4 h-4" />
                                Inactive
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm flex gap-2">
                            {user.isActive ? (
                              <button
                                onClick={() => handleDeactivateUser(user._id)}
                                className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-xs transition"
                              >
                                Deactivate
                              </button>
                            ) : (
                              <button
                                onClick={() => handleActivateUser(user._id)}
                                className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-xs transition"
                              >
                                Activate
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteUser(user._id)}
                              className="p-1 text-red-400 hover:bg-red-900 hover:bg-opacity-30 rounded transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Companies Tab */}
        {activeTab === 'companies' && (
          <div>
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search companies..."
                  value={companySearch}
                  onChange={(e) => setCompanySearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {companyLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : filteredCompanies.length === 0 ? (
              <div className="text-center py-8 text-slate-400">No companies found</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCompanies.map((company) => (
                  <div
                    key={company.id}
                    className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{company.name}</h3>
                        <p className="text-sm text-slate-400 mt-1">{company.owner_email}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDeleteCompany(company.id)}
                          className="p-2 text-red-400 hover:bg-red-900 hover:bg-opacity-30 rounded transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm text-slate-300">
                      {company.owner_name && (
                        <p>
                          <span className="text-slate-500">Owner:</span> {company.owner_name}
                        </p>
                      )}
                      {company.industry && (
                        <p>
                          <span className="text-slate-500">Industry:</span> {company.industry}
                        </p>
                      )}
                      <p>
                        <span className="text-slate-500">Contacts:</span> {company.contact_count || 0}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
