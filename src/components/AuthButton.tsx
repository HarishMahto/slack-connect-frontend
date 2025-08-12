import React from 'react';
import { Slack, Sparkles, Shield, Zap, Send, Clock } from 'lucide-react';
import apiService from '../services/api';

interface AuthButtonProps {
  onConnect?: () => void;
}

const AuthButton: React.FC<AuthButtonProps> = ({ onConnect }) => {
  const handleConnect = () => {
    apiService.initiateOAuth();
    onConnect?.();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse-slow"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-8">
        <div className="glass rounded-3xl shadow-strong p-12 max-w-2xl w-full text-center animate-fade-in-up">
          {/* Logo and branding */}
          <div className="mb-8">
            <div className="relative mx-auto w-24 h-24 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-3xl flex items-center justify-center mb-6 shadow-strong">
              <Slack className="w-12 h-12 text-white" />
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent mb-4">
              Slack Connect
            </h1>
            <p className="text-xl text-gray-200 leading-relaxed max-w-md mx-auto">
              Seamlessly connect your Slack workspace and unlock powerful messaging capabilities
            </p>
          </div>

          {/* Connect button */}
          <button
            onClick={handleConnect}
            className="btn-primary text-lg px-8 py-4 mb-8 group relative overflow-hidden"
          >
            <span className="relative z-10 flex items-center justify-center gap-3">
              <Slack className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
              Connect to Slack
              <Zap className="w-5 h-5 group-hover:animate-pulse" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>

          {/* Features grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="text-center p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Send className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-white mb-2">Send Messages</h3>
              <p className="text-sm text-gray-300">Instant messaging to any channel</p>
            </div>
            
            <div className="text-center p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-white mb-2">Schedule Posts</h3>
              <p className="text-sm text-gray-300">Plan messages for perfect timing</p>
            </div>
            
            <div className="text-center p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-400 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-white mb-2">Secure Access</h3>
              <p className="text-sm text-gray-300">Enterprise-grade security</p>
            </div>
          </div>

          {/* Permissions info */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Required Permissions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
              <div className="flex items-center gap-3 text-gray-200">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-sm">Send messages to channels</span>
              </div>
              <div className="flex items-center gap-3 text-gray-200">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-sm">View channel information</span>
              </div>
              <div className="flex items-center gap-3 text-gray-200">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-sm">Access your workspace</span>
              </div>
              <div className="flex items-center gap-3 text-gray-200">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-sm">Schedule future messages</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthButton; 