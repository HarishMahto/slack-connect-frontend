import React, { useState, useEffect } from 'react';
import { Send, Clock, Calendar, Hash, MessageCircle, Zap } from 'lucide-react';
import { SlackChannel } from '../services/api';
import apiService from '../services/api';

interface MessageFormProps {
  teamId: string;
  onMessageSent?: () => void;
  onMessageScheduled?: () => void;
}

const MessageForm: React.FC<MessageFormProps> = ({
  teamId,
  onMessageSent,
  onMessageScheduled,
}) => {
  const [channels, setChannels] = useState<SlackChannel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isScheduling, setIsScheduling] = useState<boolean>(false);
  const [scheduledDate, setScheduledDate] = useState<string>('');
  const [scheduledTime, setScheduledTime] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadChannels();
  }, [teamId]);

  const loadChannels = async () => {
    try {
      const channelsData = await apiService.getChannels(teamId);
      setChannels(channelsData);
      if (channelsData.length > 0) {
        setSelectedChannel(channelsData[0].id);
      }
    } catch (err) {
      setError('Failed to load channels');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedChannel || !message.trim()) {
      setError('Please select a channel and enter a message');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      if (isScheduling) {
        if (!scheduledDate || !scheduledTime) {
          setError('Please select both date and time for scheduling');
          return;
        }

        const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
        if (scheduledDateTime <= new Date()) {
          setError('Scheduled time must be in the future');
          return;
        }

        const selectedChannelData = channels.find(c => c.id === selectedChannel);
        await apiService.scheduleMessage(
          teamId,
          selectedChannel,
          selectedChannelData?.name || 'Unknown Channel',
          message.trim(),
          scheduledDateTime
        );

        setMessage('');
        setScheduledDate('');
        setScheduledTime('');
        setIsScheduling(false);
        onMessageScheduled?.();
      } else {
        await apiService.sendMessage(teamId, selectedChannel, message.trim());
        setMessage('');
        onMessageSent?.();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send message');
    } finally {
      setIsLoading(false);
    }
  };

  const getMinDateTime = () => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    return {
      date: tomorrow.toISOString().split('T')[0],
      time: '09:00'
    };
  };

  const minDateTime = getMinDateTime();

  return (
    <div className="card overflow-hidden">
      {/* Card Header */}
      <div className="card-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              {isScheduling ? (
                <Clock className="w-5 h-5 text-white" />
              ) : (
                <Send className="w-5 h-5 text-white" />
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {isScheduling ? 'Schedule Message' : 'Send Message'}
              </h2>
              <p className="text-gray-600">
                {isScheduling ? 'Plan your message for the perfect time' : 'Send instant messages to your channels'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${isScheduling ? 'bg-purple-500' : 'bg-green-500'}`}></div>
            <span className="text-sm font-medium text-gray-600">
              {isScheduling ? 'Scheduling Mode' : 'Instant Mode'}
            </span>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Channel Selection */}
          <div className="form-group">
            <label className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
              <Hash className="w-4 h-4" />
              <span>Select Channel</span>
            </label>
            <div className="relative">
              <select
                value={selectedChannel}
                onChange={(e) => setSelectedChannel(e.target.value)}
                className="form-select pl-12 appearance-none"
                required
              >
                <option value="">Choose a channel...</option>
                {channels.map((channel) => (
                  <option key={channel.id} value={channel.id}>
                    {channel.isIm ? '💬 ' : '#'} {channel.name}
                  </option>
                ))}
              </select>
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                <Hash className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Message Input */}
          <div className="form-group">
            <label className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
              <MessageCircle className="w-4 h-4" />
              <span>Message</span>
            </label>
            <div className="relative">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                className="form-textarea pl-12"
                placeholder="Type your message here... Let your team know what's on your mind!"
                required
              />
              <div className="absolute left-4 top-4 text-gray-400">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                {message.length}/1000
              </div>
            </div>
          </div>

          {/* Scheduling Options */}
          {isScheduling && (
            <div className="form-group">
              <label className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
                <Calendar className="w-4 h-4" />
                <span>Schedule Details</span>
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    min={minDateTime.date}
                    className="form-input pl-12"
                    required
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                    <Calendar className="w-4 h-4" />
                  </div>
                </div>
                <div className="relative">
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="form-input pl-12"
                    required
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border-2 border-red-200 text-red-700 px-6 py-4 rounded-xl flex items-center space-x-3">
              <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">!</span>
              </div>
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="btn-group pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary flex-1 flex items-center justify-center gap-3 text-lg py-4 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <>
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Processing...
                </>
              ) : isScheduling ? (
                <>
                  <Clock className="w-6 h-6" />
                  Schedule Message
                </>
              ) : (
                <>
                  <Send className="w-6 h-6" />
                  Send Now
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsScheduling(!isScheduling)}
              className="btn-secondary flex items-center justify-center gap-3 text-lg py-4 px-8"
            >
              <Calendar className="w-6 h-6" />
              {isScheduling ? 'Send Now' : 'Schedule'}
            </button>
          </div>

          {/* Quick Actions */}
          <div className="pt-4 border-t border-gray-100">
            <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-yellow-500" />
                <span>Instant delivery</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-blue-500" />
                <span>Smart scheduling</span>
              </div>
              <div className="flex items-center space-x-2">
                <MessageCircle className="w-4 h-4 text-green-500" />
                <span>Channel management</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MessageForm; 