import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const IS_DEV_MODE = import.meta.env.VITE_DEV_MODE === 'true' || !import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface SlackChannel {
  id: string;
  name: string;
  isPrivate: boolean;
  isChannel: boolean;
  isGroup: boolean;
  isIm: boolean;
}

export interface ScheduledMessage {
  id?: number;
  teamId: string;
  channelId: string;
  channelName: string;
  message: string;
  scheduledFor: Date;
  sent: boolean;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamInfo {
  teamId: string;
  teamName: string;
  isConnected: boolean;
}

// Mock data for development mode
const mockChannels: SlackChannel[] = [
  { id: '1', name: 'general', isPrivate: false, isChannel: true, isGroup: false, isIm: false },
  { id: '2', name: 'random', isPrivate: false, isChannel: true, isGroup: false, isIm: false },
  { id: '3', name: 'announcements', isPrivate: false, isChannel: true, isGroup: false, isIm: false },
  { id: '4', name: 'team-updates', isPrivate: false, isChannel: true, isGroup: false, isIm: false },
  { id: '5', name: 'john.doe', isPrivate: false, isChannel: false, isGroup: false, isIm: true },
];

const mockScheduledMessages: ScheduledMessage[] = [
  {
    id: 1,
    teamId: 'dev-team',
    channelId: '1',
    channelName: 'general',
    message: 'Good morning team! Here\'s today\'s agenda...',
    scheduledFor: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
    sent: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    teamId: 'dev-team',
    channelId: '2',
    channelName: 'random',
    message: 'Happy Friday everyone! 🎉',
    scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    sent: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 3,
    teamId: 'dev-team',
    channelId: '3',
    channelName: 'announcements',
    message: 'Important update: New feature release tomorrow!',
    scheduledFor: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    sent: true,
    sentAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
];

export const apiService = {
  // Auth endpoints
  initiateOAuth: () => {
    if (IS_DEV_MODE) {
      // Simulate OAuth flow in dev mode
      console.log('Dev mode: Simulating OAuth flow');
      // Redirect to dashboard with mock data
      window.location.href = '/dashboard?teamId=dev-team';
      return;
    }
    window.location.href = `${API_BASE_URL}/auth/slack`;
  },

  getTeamInfo: async (teamId: string): Promise<TeamInfo> => {
    if (IS_DEV_MODE) {
      // Return mock team info
      return {
        teamId: 'dev-team',
        teamName: 'Agentblazer Community (Dev Mode)',
        isConnected: true,
      };
    }
    const response = await api.get(`/auth/team/${teamId}`);
    return response.data;
  },

  disconnectTeam: async (teamId: string): Promise<void> => {
    if (IS_DEV_MODE) {
      console.log('Dev mode: Simulating team disconnect');
      window.location.href = '/';
      return;
    }
    await api.delete(`/auth/team/${teamId}`);
  },

  // Message endpoints
  sendMessage: async (teamId: string, channelId: string, message: string) => {
    if (IS_DEV_MODE) {
      console.log('Dev mode: Simulating message send', { teamId, channelId, message });
      return { success: true, message: 'Message sent successfully (dev mode)' };
    }
    const response = await api.post('/messages/send', {
      teamId,
      channelId,
      message,
    });
    return response.data;
  },

  scheduleMessage: async (
    teamId: string,
    channelId: string,
    channelName: string,
    message: string,
    scheduledFor: Date
  ) => {
    if (IS_DEV_MODE) {
      console.log('Dev mode: Simulating message scheduling', { teamId, channelId, message, scheduledFor });
      // Add to mock messages
      const newMessage: ScheduledMessage = {
        id: Date.now(),
        teamId,
        channelId,
        channelName,
        message,
        scheduledFor,
        sent: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockScheduledMessages.push(newMessage);
      return { success: true, message: 'Message scheduled successfully (dev mode)' };
    }
    const response = await api.post('/messages/schedule', {
      teamId,
      channelId,
      channelName,
      message,
      scheduledFor: scheduledFor.toISOString(),
    });
    return response.data;
  },

  getScheduledMessages: async (teamId: string): Promise<ScheduledMessage[]> => {
    if (IS_DEV_MODE) {
      // Return mock scheduled messages
      return mockScheduledMessages.filter(msg => msg.teamId === teamId);
    }
    const response = await api.get(`/messages/scheduled/${teamId}`);
    return response.data.data.map((msg: any) => ({
      ...msg,
      scheduledFor: new Date(msg.scheduledFor),
      sentAt: msg.sentAt ? new Date(msg.sentAt) : undefined,
      createdAt: new Date(msg.createdAt),
      updatedAt: new Date(msg.updatedAt),
    }));
  },

  cancelScheduledMessage: async (messageId: number): Promise<void> => {
    if (IS_DEV_MODE) {
      console.log('Dev mode: Simulating message cancellation', { messageId });
      const index = mockScheduledMessages.findIndex(msg => msg.id === messageId);
      if (index > -1) {
        mockScheduledMessages.splice(index, 1);
      }
      return;
    }
    await api.delete(`/messages/scheduled/${messageId}`);
  },

  getChannels: async (teamId: string): Promise<SlackChannel[]> => {
    if (IS_DEV_MODE) {
      // Return mock channels
      return mockChannels;
    }
    const response = await api.get(`/messages/channels/${teamId}`);
    return response.data.data;
  },
};

export default apiService; 