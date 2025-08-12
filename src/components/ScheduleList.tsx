import React, { useState, useEffect } from 'react';
import { Clock, X, CheckCircle, AlertCircle, Calendar, Hash, MessageSquare, TrendingUp, RefreshCw } from 'lucide-react';
import { ScheduledMessage } from '../services/api';
import apiService from '../services/api';
import { format, formatDistanceToNow } from 'date-fns';

interface ScheduleListProps {
  teamId: string;
  onMessageCancelled?: () => void;
}

const ScheduleList: React.FC<ScheduleListProps> = ({
  teamId,
  onMessageCancelled,
}) => {
  const [scheduledMessages, setScheduledMessages] = useState<ScheduledMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadScheduledMessages();
  }, [teamId]);

  const loadScheduledMessages = async () => {
    try {
      setIsLoading(true);
      const messages = await apiService.getScheduledMessages(teamId);
      setScheduledMessages(messages);
    } catch (err) {
      setError('Failed to load scheduled messages');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelMessage = async (messageId: number) => {
    try {
      await apiService.cancelScheduledMessage(messageId);
      setScheduledMessages(prev => prev.filter(msg => msg.id !== messageId));
      onMessageCancelled?.();
    } catch (err) {
      setError('Failed to cancel message');
    }
  };

  const getStatusInfo = (message: ScheduledMessage) => {
    if (message.sent) {
      return {
        icon: <CheckCircle className="w-5 h-5" />,
        text: 'Sent',
        color: 'bg-gradient-to-r from-green-500 to-emerald-500',
        bgColor: 'bg-green-50',
        textColor: 'text-green-700',
        borderColor: 'border-green-200'
      };
    }

    const now = new Date();
    const scheduledTime = new Date(message.scheduledFor);
    const timeUntil = scheduledTime.getTime() - now.getTime();

    if (timeUntil < 0) {
      return {
        icon: <AlertCircle className="w-5 h-5" />,
        text: 'Overdue',
        color: 'bg-gradient-to-r from-red-500 to-pink-500',
        bgColor: 'bg-red-50',
        textColor: 'text-red-700',
        borderColor: 'border-red-200'
      };
    }

    if (timeUntil < 5 * 60 * 1000) { // Less than 5 minutes
      return {
        icon: <AlertCircle className="w-5 h-5" />,
        text: 'Sending soon',
        color: 'bg-gradient-to-r from-yellow-500 to-orange-500',
        bgColor: 'bg-yellow-50',
        textColor: 'text-yellow-700',
        borderColor: 'border-yellow-200'
      };
    }

    return {
      icon: <Clock className="w-5 h-5" />,
      text: `Scheduled for ${formatDistanceToNow(scheduledTime)}`,
      color: 'bg-gradient-to-r from-blue-500 to-purple-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200'
    };
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="card-header">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Scheduled Messages</h2>
              <p className="text-gray-600">Loading your scheduled messages...</p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center py-16">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-0 w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="card-header">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-pink-600 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Scheduled Messages</h2>
              <p className="text-gray-600">Something went wrong</p>
            </div>
          </div>
        </div>
        <div className="text-center py-16 px-8">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
          <p className="text-red-600 text-lg mb-6">{error}</p>
          <button
            onClick={loadScheduledMessages}
            className="btn-primary"
          >
            <RefreshCw className="w-5 h-5 mr-2" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (scheduledMessages.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Scheduled Messages</h2>
              <p className="text-gray-600">No messages scheduled yet</p>
            </div>
          </div>
        </div>
        <div className="text-center py-16 px-8">
          <div className="w-24 h-24 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            No Scheduled Messages
          </h3>
          <p className="text-gray-600 text-lg leading-relaxed max-w-md mx-auto">
            You haven't scheduled any messages yet. Use the form above to schedule your first message and stay organized!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Scheduled Messages
              </h2>
              <p className="text-gray-600">
                {scheduledMessages.length} message{scheduledMessages.length !== 1 ? 's' : ''} scheduled
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-medium text-purple-700">
              {scheduledMessages.filter(m => !m.sent).length} pending
            </span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="space-y-compact">
          {scheduledMessages.map((message, index) => {
            const statusInfo = getStatusInfo(message);
            return (
              <div
                key={message.id}
                className={`${statusInfo.bgColor} ${statusInfo.borderColor} border-2 rounded-2xl p-4 hover:shadow-medium transition-all duration-300 group animate-fade-in-up`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-3">
                    {/* Status Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`${statusInfo.color} text-white p-2 rounded-xl`}>
                          {statusInfo.icon}
                        </div>
                        <div>
                          <span className={`text-sm font-semibold ${statusInfo.textColor}`}>
                            {statusInfo.text}
                          </span>
                          {!message.sent && (
                            <div className="text-xs text-gray-500 mt-1">
                              {formatDistanceToNow(new Date(message.scheduledFor))} from now
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {!message.sent && (
                        <button
                          onClick={() => handleCancelMessage(message.id!)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-100 rounded-xl transition-all duration-300 opacity-0 group-hover:opacity-100"
                          title="Cancel message"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      )}
                    </div>

                    {/* Message Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-100 to-blue-200 rounded-lg flex items-center justify-center">
                          <Hash className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <span className="text-sm text-gray-500">Channel</span>
                          <div className="font-semibold text-gray-900">#{message.channelName}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-purple-100 to-purple-200 rounded-lg flex items-center justify-center">
                          <Calendar className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <span className="text-sm text-gray-500">Scheduled for</span>
                          <div className="font-semibold text-gray-900">
                            {format(new Date(message.scheduledFor), 'PPP p')}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Message Content */}
                    <div className="bg-white rounded-xl p-3 border border-gray-100">
                      <div className="flex items-center space-x-2 mb-2">
                        <MessageSquare className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-500">Message</span>
                      </div>
                      <p className="text-gray-900 leading-relaxed">{message.message}</p>
                    </div>

                    {/* Sent Status */}
                    {message.sent && message.sentAt && (
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-green-100 to-green-200 rounded-lg flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </div>
                        <div>
                          <span className="text-sm text-gray-500">Sent at</span>
                          <div className="font-semibold text-green-700">
                            {format(new Date(message.sentAt), 'PPP p')}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ScheduleList; 