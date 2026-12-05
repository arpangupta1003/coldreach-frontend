import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, Lock, Zap, ArrowRight, LogIn } from 'lucide-react';
import api from '../services/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const response = await api.post(endpoint, {
        email,
        password,
        firstName: isRegister ? 'User' : undefined,
        lastName: isRegister ? 'Test' : undefined,
      });

      const { token, userId } = response.data;
      localStorage.setItem('authToken', token);
      localStorage.setItem('userId', userId);

      toast.success(isRegister ? 'Account created!' : 'Logged in!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo & Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center gap-2 mb-6">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <span className="text-4xl font-bold text-white">ColdReach</span>
          </div>
          <p className="text-slate-400 text-lg">Hunter.io-style cold email automation</p>
        </div>

        {/* Login Card */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-8 shadow-2xl border border-slate-700">
          {/* Form Title */}
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            {isRegister ? '📝 Create Account' : '🔐 Sign In'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 transition"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 transition"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 rounded-lg transition transform hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2 mt-8"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  {isRegister ? 'Create Account' : 'Sign In'}
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gradient-to-br from-slate-800 to-slate-700 text-slate-400">
                or
              </span>
            </div>
          </div>

          {/* Toggle Register/Login */}
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="w-full text-center text-sm text-slate-300 hover:text-white transition"
          >
            {isRegister ? (
              <>
                Already have an account?{' '}
                <span className="text-blue-400 hover:text-blue-300 font-semibold flex items-center justify-center gap-1 mt-2">
                  Sign In <ArrowRight className="w-4 h-4" />
                </span>
              </>
            ) : (
              <>
                Don't have an account?{' '}
                <span className="text-blue-400 hover:text-blue-300 font-semibold flex items-center justify-center gap-1 mt-2">
                  Create One <ArrowRight className="w-4 h-4" />
                </span>
              </>
            )}
          </button>
        </div>

        {/* Features */}
        <div className="mt-10 grid grid-cols-3 gap-3 text-center text-sm">
          <div>
            <p className="text-slate-300 font-semibold">🎯 Targeted</p>
            <p className="text-slate-500 text-xs mt-1">HR-focused outreach</p>
          </div>
          <div>
            <p className="text-slate-300 font-semibold">⚡ Fast</p>
            <p className="text-slate-500 text-xs mt-1">Multi-step sequences</p>
          </div>
          <div>
            <p className="text-slate-300 font-semibold">📊 Smart</p>
            <p className="text-slate-500 text-xs mt-1">Advanced tracking</p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500 mt-8">
          Secure • No Credit Card Required • Free Forever Plan Available
        </p>
      </div>
    </div>
  );
}
