import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, Plus, Pause, Play, Eye, TrendingUp, BarChart3, Users, Zap, CheckCircle, AlertCircle, Clock } from 'lucide-react';

interface Campaign {
  id: string;
  name: string;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ARCHIVED';
  description?: string;
  total_recipients: number;
  sent_count: number;
  open_count: number;
  reply_count: number;
  bounce_count: number;
  created_at: string;
  started_at?: string;
}

interface CampaignMetrics {
  sent: number;
  opens: number;
  clicks: number;
  replies: number;
  bounces: number;
  success: number;
}

interface CampaignDetail extends Campaign {
  steps: any[];
  metrics: CampaignMetrics;
  rates: {
    open_rate: string;
    click_rate: string;
    reply_rate: string;
  };
}

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5001/api';

export default function CampaignsPage() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignDetail | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'draft' | 'completed'>('all');

  useEffect(() => {
    if (!localStorage.getItem('authToken')) {
      navigate('/');
      return;
    }
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/campaigns`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
      });

      if (!response.ok) throw new Error('Failed to load campaigns');

      const data = await response.json();
      setCampaigns(data.campaigns || []);
    } catch (error: any) {
      toast.error('Failed to load campaigns');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadCampaignDetails = async (campaignId: string) => {
    try {
      const response = await fetch(`${API_BASE}/campaigns/${campaignId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
      });

      if (!response.ok) throw new Error('Failed to load campaign details');

      const data = await response.json();
      setSelectedCampaign(data);
      setShowDetails(true);
    } catch (error: any) {
      toast.error('Failed to load campaign details');
      console.error(error);
    }
  };

  const handleLaunchCampaign = async (campaignId: string) => {
    try {
      const response = await fetch(`${API_BASE}/campaigns/${campaignId}/launch`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
      });

      if (!response.ok) throw new Error('Failed to launch campaign');

      toast.success('Campaign launched!');
      loadCampaigns();
    } catch (error: any) {
      toast.error('Failed to launch campaign');
      console.error(error);
    }
  };

  const handlePauseCampaign = async (campaignId: string) => {
    try {
      const response = await fetch(`${API_BASE}/campaigns/${campaignId}/pause`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
      });

      if (!response.ok) throw new Error('Failed to pause campaign');

      toast.success('Campaign paused');
      loadCampaigns();
    } catch (error: any) {
      toast.error('Failed to pause campaign');
      console.error(error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800';
      case 'PAUSED':
        return 'bg-yellow-100 text-yellow-800';
      case 'DRAFT':
        return 'bg-gray-100 text-gray-800';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredCampaigns = campaigns.filter(c => {
    if (filter === 'all') return true;
    return c.status.toLowerCase() === filter.toUpperCase();
  });

  const stats = {
    total: campaigns.length,
    active: campaigns.filter(c => c.status === 'ACTIVE').length,
    totalSent: campaigns.reduce((sum, c) => sum + c.sent_count, 0),
    avgOpenRate: campaigns.length > 0 
      ? (campaigns.reduce((sum, c) => sum + (c.sent_count > 0 ? c.open_count / c.sent_count : 0), 0) / campaigns.length * 100).toFixed(1)
      : 0,
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <Zap className="w-5 h-5 text-green-600" />;
      case 'PAUSED':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'DRAFT':
        return <AlertCircle className="w-5 h-5 text-slate-600" />;
      case 'COMPLETED':
        return <CheckCircle className="w-5 h-5 text-blue-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-5xl font-bold text-white mb-3 flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                  <Mail className="w-8 h-8 text-white" />
                </div>
                Email Campaigns
              </h1>
              <p className="text-slate-400 text-lg">Build and manage Hunter.io-style outreach sequences</p>
            </div>
            <button
              onClick={() => navigate('/campaign-builder')}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl font-semibold transition transform hover:scale-105 shadow-lg"
            >
              <Plus className="w-5 h-5" />
              New Campaign
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm font-medium">Total Campaigns</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.total}</p>
                </div>
                <BarChart3 className="w-10 h-10 text-blue-500 opacity-20" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm font-medium">Active Campaigns</p>
                  <p className="text-3xl font-bold text-green-400 mt-2">{stats.active}</p>
                </div>
                <Zap className="w-10 h-10 text-green-500 opacity-20" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm font-medium">Total Sent</p>
                  <p className="text-3xl font-bold text-purple-400 mt-2">{stats.totalSent.toLocaleString()}</p>
                </div>
                <Mail className="w-10 h-10 text-purple-500 opacity-20" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm font-medium">Avg Open Rate</p>
                  <p className="text-3xl font-bold text-orange-400 mt-2">{stats.avgOpenRate}%</p>
                </div>
                <TrendingUp className="w-10 h-10 text-orange-500 opacity-20" />
              </div>
            </div>
          </div>
        </div>

        {/* Campaign Details Modal */}
        {showDetails && selectedCampaign && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-700 shadow-2xl">
              <div className="p-8">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-white mb-2">{selectedCampaign.name}</h2>
                    <p className="text-slate-400">{selectedCampaign.description || 'No description'}</p>
                  </div>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="text-slate-400 hover:text-white text-3xl transition"
                  >
                    ×
                  </button>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                  <div className="bg-gradient-to-br from-blue-900 to-blue-800 p-5 rounded-xl border border-blue-700">
                    <p className="text-blue-200 text-sm font-medium">Sent</p>
                    <p className="text-3xl font-bold text-blue-300 mt-2">{selectedCampaign.metrics.sent}</p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-900 to-purple-800 p-5 rounded-xl border border-purple-700">
                    <p className="text-purple-200 text-sm font-medium">Opens</p>
                    <p className="text-2xl font-bold text-purple-300 mt-1">
                      {selectedCampaign.metrics.opens}
                    </p>
                    <p className="text-purple-400 text-xs mt-1">{selectedCampaign.rates.open_rate}%</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-900 to-green-800 p-5 rounded-xl border border-green-700">
                    <p className="text-green-200 text-sm font-medium">Replies</p>
                    <p className="text-2xl font-bold text-green-300 mt-1">
                      {selectedCampaign.metrics.replies}
                    </p>
                    <p className="text-green-400 text-xs mt-1">{selectedCampaign.rates.reply_rate}%</p>
                  </div>
                  <div className="bg-gradient-to-br from-red-900 to-red-800 p-5 rounded-xl border border-red-700">
                    <p className="text-red-200 text-sm font-medium">Bounces</p>
                    <p className="text-3xl font-bold text-red-300 mt-2">{selectedCampaign.metrics.bounces}</p>
                  </div>
                  <div className="bg-gradient-to-br from-yellow-900 to-yellow-800 p-5 rounded-xl border border-yellow-700">
                    <p className="text-yellow-200 text-sm font-medium">Clicks</p>
                    <p className="text-3xl font-bold text-yellow-300 mt-2">{selectedCampaign.metrics.clicks}</p>
                  </div>
                  <div className="bg-gradient-to-br from-indigo-900 to-indigo-800 p-5 rounded-xl border border-indigo-700">
                    <p className="text-indigo-200 text-sm font-medium">Success</p>
                    <p className="text-3xl font-bold text-indigo-300 mt-2">{selectedCampaign.metrics.success}</p>
                  </div>
                </div>

                {/* Campaign Steps */}
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-white mb-4">Email Sequence</h3>
                  <div className="space-y-2">
                    {selectedCampaign.steps.map((step, idx) => (
                      <div key={idx} className="bg-slate-700 p-4 rounded-lg border border-slate-600 hover:border-slate-500 transition">
                        <p className="font-semibold text-white">Step {step.step_number}: {step.subject}</p>
                        <p className="text-sm text-slate-400 mt-1">📅 Delay: {step.delay_days} days</p>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setShowDetails(false)}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-3 rounded-lg font-semibold transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex gap-3 mb-8 flex-wrap">
          {(['all', 'active', 'draft', 'completed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-6 py-2 rounded-lg font-semibold transition transform hover:scale-105 ${
                filter === f
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)} ({filteredCampaigns.length})
            </button>
          ))}
        </div>

        {/* Campaigns List */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-slate-400">Loading campaigns...</p>
            </div>
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-16 text-center border border-slate-700">
            <Mail className="w-20 h-20 text-slate-500 mx-auto mb-6 opacity-50" />
            <h3 className="text-2xl font-bold text-white mb-3">No campaigns yet</h3>
            <p className="text-slate-400 mb-8 text-lg">Create your first Hunter.io-style campaign to get started</p>
            <button
              onClick={() => navigate('/campaign-builder')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-semibold transition transform hover:scale-105"
            >
              Create Campaign
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCampaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition transform hover:scale-[1.02] shadow-lg group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getStatusIcon(campaign.status)}
                      <h3 className="text-xl font-bold text-white group-hover:text-blue-300 transition">{campaign.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        campaign.status === 'ACTIVE' ? 'bg-green-900 text-green-300 border border-green-700' :
                        campaign.status === 'PAUSED' ? 'bg-yellow-900 text-yellow-300 border border-yellow-700' :
                        campaign.status === 'DRAFT' ? 'bg-slate-900 text-slate-300 border border-slate-700' :
                        'bg-blue-900 text-blue-300 border border-blue-700'
                      }`}>
                        {campaign.status}
                      </span>
                    </div>
                    <p className="text-slate-400 text-sm">{campaign.description || 'No description'}</p>
                  </div>
                </div>

                {/* Campaign Stats */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
                  <div className="bg-slate-900 p-3 rounded-lg">
                    <p className="text-slate-500 text-xs font-medium">Recipients</p>
                    <p className="text-lg font-bold text-white">{campaign.total_recipients}</p>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-lg">
                    <p className="text-slate-500 text-xs font-medium">Sent</p>
                    <p className="text-lg font-bold text-blue-400">{campaign.sent_count}</p>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-lg">
                    <p className="text-slate-500 text-xs font-medium">Opens</p>
                    <p className="text-lg font-bold text-purple-400">{campaign.open_count}</p>
                    {campaign.sent_count > 0 && (
                      <p className="text-xs text-slate-400 mt-1">{((campaign.open_count / campaign.sent_count) * 100).toFixed(1)}%</p>
                    )}
                  </div>
                  <div className="bg-slate-900 p-3 rounded-lg">
                    <p className="text-slate-500 text-xs font-medium">Replies</p>
                    <p className="text-lg font-bold text-green-400">{campaign.reply_count}</p>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-lg">
                    <p className="text-slate-500 text-xs font-medium">Bounces</p>
                    <p className="text-lg font-bold text-red-400">{campaign.bounce_count}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 items-center justify-between">
                  <div className="flex gap-3">
                    <button
                      onClick={() => loadCampaignDetails(campaign.id)}
                      className="p-2 text-blue-400 hover:bg-slate-900 rounded-lg transition font-semibold flex items-center gap-2"
                      title="View details"
                    >
                      <Eye className="w-5 h-5" />
                      <span className="text-sm">Details</span>
                    </button>
                    {campaign.status === 'DRAFT' || campaign.status === 'PAUSED' ? (
                      <button
                        onClick={() => handleLaunchCampaign(campaign.id)}
                        className="p-2 text-green-400 hover:bg-slate-900 rounded-lg transition font-semibold flex items-center gap-2"
                        title="Launch campaign"
                      >
                        <Play className="w-5 h-5" />
                        <span className="text-sm">Launch</span>
                      </button>
                    ) : campaign.status === 'ACTIVE' ? (
                      <button
                        onClick={() => handlePauseCampaign(campaign.id)}
                        className="p-2 text-yellow-400 hover:bg-slate-900 rounded-lg transition font-semibold flex items-center gap-2"
                        title="Pause campaign"
                      >
                        <Pause className="w-5 h-5" />
                        <span className="text-sm">Pause</span>
                      </button>
                    ) : null}
                  </div>
                  <span className="text-xs text-slate-500">
                    {new Date(campaign.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
