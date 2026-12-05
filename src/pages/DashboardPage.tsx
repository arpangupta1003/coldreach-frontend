import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { Mail, Users, Building2, Zap, TrendingUp, ArrowRight, LogOut, FileText } from 'lucide-react';

interface Contact {
  id: string;
  email: string;
  firstName: string;
  contactType: string;
}

interface Company {
  id: string;
  name: string;
  contactCount?: number;
}

export default function DashboardPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'contacts' | 'companies'>('contacts');
  const [userRole, setUserRole] = useState<'USER' | 'ADMIN'>('USER');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        navigate('/');
        return;
      }

      // Fetch user profile to get role
      try {
        const profileRes = await api.get('/profile');
        setUserRole(profileRes.data.role || 'USER');
      } catch (error) {
        // If profile fetch fails, default to USER role
        setUserRole('USER');
      }

      // Fetch contacts
      const contactsRes = await api.get('/contacts?limit=100');
      setContacts(contactsRes.data.contacts || []);

      // Fetch companies
      const companiesRes = await api.get('/companies?limit=100');
      setCompanies(companiesRes.data.companies || []);
    } catch (error: any) {
      toast.error('Failed to load data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-white flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                <Mail className="w-6 h-6 text-white" />
              </div>
              ColdReach
            </h1>
            <p className="text-slate-400 text-sm mt-1">Hunter.io-style cold email automation</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/profile')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-semibold flex items-center gap-2"
            >
              <Users className="w-4 h-4" />
              Profile
            </button>
            {userRole === 'ADMIN' && (
              <button
                onClick={() => navigate('/admin')}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition font-semibold flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Admin
              </button>
            )}
            <button
              onClick={handleLogout}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition font-semibold flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition transform hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Contacts</p>
                <p className="text-3xl font-bold text-white mt-2">{contacts.length}</p>
              </div>
              <Users className="w-10 h-10 text-blue-500 opacity-20" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition transform hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Companies</p>
                <p className="text-3xl font-bold text-white mt-2">{companies.length}</p>
              </div>
              <Building2 className="w-10 h-10 text-purple-500 opacity-20" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition transform hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Avg Contacts/Company</p>
                <p className="text-3xl font-bold text-white mt-2">
                  {companies.length > 0 ? Math.round(contacts.length / companies.length) : 0}
                </p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-500 opacity-20" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition transform hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Ready to Outreach</p>
                <p className="text-3xl font-bold text-green-400 mt-2">✓</p>
              </div>
              <Zap className="w-10 h-10 text-orange-500 opacity-20" />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/templates')}
            className="group bg-gradient-to-br from-purple-900 to-purple-800 hover:from-purple-800 hover:to-purple-700 rounded-xl p-6 border border-purple-700 hover:border-purple-600 transition transform hover:scale-105 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="text-left">
                <p className="text-purple-200 font-semibold text-lg">Email Templates</p>
                <p className="text-purple-300 text-sm mt-1">Create & manage email templates</p>
              </div>
              <FileText className="w-8 h-8 text-purple-400 group-hover:translate-x-1 transition" />
            </div>
          </button>

          <button
            onClick={() => navigate('/scheduler')}
            className="group bg-gradient-to-br from-green-900 to-green-800 hover:from-green-800 hover:to-green-700 rounded-xl p-6 border border-green-700 hover:border-green-600 transition transform hover:scale-105 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="text-left">
                <p className="text-green-200 font-semibold text-lg">Single Email Campaign</p>
                <p className="text-green-300 text-sm mt-1">Send one-off email sequences</p>
              </div>
              <Mail className="w-8 h-8 text-green-400 group-hover:translate-x-1 transition" />
            </div>
          </button>

          <button
            onClick={() => navigate('/campaigns')}
            className="group bg-gradient-to-br from-blue-900 to-blue-800 hover:from-blue-800 hover:to-blue-700 rounded-xl p-6 border border-blue-700 hover:border-blue-600 transition transform hover:scale-105 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="text-left">
                <p className="text-blue-200 font-semibold text-lg">Multi-Step Campaigns</p>
                <p className="text-blue-300 text-sm mt-1">Hunter.io-style automation</p>
              </div>
              <Zap className="w-8 h-8 text-blue-400 group-hover:translate-x-1 transition" />
            </div>
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl border border-slate-700 overflow-hidden shadow-xl">
          <div className="border-b border-slate-600">
            <div className="flex">
              <button
                onClick={() => setActiveTab('contacts')}
                className={`flex-1 px-6 py-4 font-semibold transition ${
                  activeTab === 'contacts'
                    ? 'text-blue-400 border-b-2 border-blue-500 bg-slate-900 bg-opacity-50'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                <Users className="w-4 h-4 inline mr-2" />
                Contacts ({contacts.length})
              </button>
              <button
                onClick={() => setActiveTab('companies')}
                className={`flex-1 px-6 py-4 font-semibold transition ${
                  activeTab === 'companies'
                    ? 'text-blue-400 border-b-2 border-blue-500 bg-slate-900 bg-opacity-50'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                <Building2 className="w-4 h-4 inline mr-2" />
                Companies ({companies.length})
              </button>
            </div>
          </div>

          <div className="p-8">
            {activeTab === 'contacts' && (
              <div>
                {contacts.length === 0 ? (
                  <div className="text-center py-16">
                    <Users className="w-16 h-16 text-slate-600 mx-auto mb-4 opacity-50" />
                    <p className="text-slate-400 text-lg">No contacts yet</p>
                    <p className="text-slate-500 text-sm mt-2">Upload your first batch of HR contacts to get started</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-600">
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Email</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Name</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Type</th>
                        </tr>
                      </thead>
                      <tbody>
                        {contacts.slice(0, 20).map((contact, idx) => (
                          <tr
                            key={contact.id}
                            className={`hover:bg-slate-900 hover:bg-opacity-50 transition ${
                              idx !== contacts.length - 1 ? 'border-b border-slate-700' : ''
                            }`}
                          >
                            <td className="px-6 py-4 text-sm text-blue-300 font-medium">{contact.email}</td>
                            <td className="px-6 py-4 text-sm text-white">{contact.firstName}</td>
                            <td className="px-6 py-4 text-sm text-slate-400">{contact.contactType}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {contacts.length > 20 && (
                      <p className="text-sm text-slate-400 mt-6 text-center">
                        Showing 20 of {contacts.length} contacts
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'companies' && (
              <div>
                {companies.length === 0 ? (
                  <div className="text-center py-16">
                    <Building2 className="w-16 h-16 text-slate-600 mx-auto mb-4 opacity-50" />
                    <p className="text-slate-400 text-lg">No companies yet</p>
                    <p className="text-slate-500 text-sm mt-2">Companies will appear here once you upload contacts</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {companies.slice(0, 30).map((company) => (
                      <div
                        key={company.id}
                        className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-lg p-5 hover:border-slate-600 hover:shadow-lg transition transform hover:scale-105"
                      >
                        <h3 className="font-semibold text-white text-lg truncate">{company.name}</h3>
                        <div className="flex items-center gap-2 mt-3 text-slate-400">
                          <Users className="w-4 h-4" />
                          <p className="text-sm">{company.contactCount || 0} contacts</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
