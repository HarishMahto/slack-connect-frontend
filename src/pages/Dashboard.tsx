import React, { useState, useEffect } from 'react';
import { LogOut, RefreshCw, Home, Users, MessageSquare } from 'lucide-react';
import MessageForm from '../components/MessageForm';
import ScheduleList from '../components/ScheduleList';
import apiService, { TeamInfo } from '../services/api';

interface DashboardProps {
  teamId?: string;
}

const Dashboard: React.FC<DashboardProps> = ({ teamId: initialTeamId }) => {
  const [teamInfo, setTeamInfo] = useState<TeamInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (initialTeamId) {
      loadTeamInfo(initialTeamId);
    } else {
      // Try to get team info from URL params or localStorage
      const urlParams = new URLSearchParams(window.location.search);
      const teamId = urlParams.get('teamId');
      if (teamId) {
        loadTeamInfo(teamId);
      } else {
        setIsLoading(false);
        setError('No team ID provided');
      }
    }
  }, [initialTeamId]);

  const loadTeamInfo = async (teamId: string) => {
    try {
      setIsLoading(true);
      const info = await apiService.getTeamInfo(teamId);
      setTeamInfo(info);
    } catch (err) {
      setError('Failed to load team information');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!teamInfo) return;

    try {
      await apiService.disconnectTeam(teamInfo.teamId);
      // Redirect to home page
      window.location.href = '/';
    } catch (err) {
      setError('Failed to disconnect team');
    }
  };

  const handleRefresh = () => {
    if (teamInfo) {
      loadTeamInfo(teamInfo.teamId);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center animate-fade-in-up">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Loading Workspace</h2>
          <p className="text-gray-600">Setting up your Slack Connect experience...</p>
        </div>
      </div>
    );
  }

  if (error || !teamInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center animate-fade-in-up">
          <div className="card p-12 max-w-md">
            <div className="w-20 h-20 bg-gradient-to-r from-red-400 to-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageSquare className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Connection Error</h2>
            <p className="text-red-600 mb-8 text-lg">{error || 'Team not found'}</p>
            <button
              onClick={() => window.location.href = '/'}
              className="btn-primary w-full"
            >
              <Home className="w-5 h-5 mr-2" />
              Go Back Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">
      {/* Enhanced Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-soft border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4 lg:space-x-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Slack Connect
                </h1>
              </div>

              <div className="hidden md:flex items-center space-x-4 pl-4 lg:pl-6 border-l border-gray-200">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Users className="w-5 h-5" />
                  <span className="font-medium">Connected to:</span>
                  <span className="font-semibold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {teamInfo.teamName}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleRefresh}
                className="p-3 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-300 group"
                title="Refresh"
              >
                <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
              </button>

              <button
                onClick={handleDisconnect}
                className="btn-danger flex items-center space-x-2 px-6 py-3"
              >
                <LogOut className="w-5 h-5" />
                <span>Disconnect</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
          {/* Message Form */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <MessageForm
              teamId={teamInfo.teamId}
              onMessageSent={() => {
                // Optionally refresh scheduled messages
              }}
              onMessageScheduled={() => {
                // Optionally refresh scheduled messages
              }}
            />
          </div>

          {/* Scheduled Messages */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <ScheduleList
              teamId={teamInfo.teamId}
              onMessageCancelled={() => {
                // Optionally refresh the list
              }}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard; 