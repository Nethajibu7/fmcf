
import React, { useState, useRef, useEffect } from 'react';
import { Bell, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  related_user_id: string | null;
  confession_id?: string | null;
  sender_name?: string;
  sender_avatar?: string;
}

interface NotificationDropdownProps {
  unreadCount: number;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ unreadCount }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch notifications with sender details
  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications-detailed', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data: notificationsData, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) {
        console.error('Error fetching notifications:', error);
        return [];
      }

      // Fetch related user data separately
      const notificationsWithSenders = await Promise.all(
        notificationsData.map(async (notification) => {
          if (notification.related_user_id) {
            const { data: userData } = await supabase
              .from('profiles')
              .select('full_name, avatar_url')
              .eq('id', notification.related_user_id)
              .single();

            return {
              ...notification,
              sender_name: userData?.full_name || 'Unknown User',
              sender_avatar: userData?.avatar_url
            };
          }
          return {
            ...notification,
            sender_name: 'Unknown User',
            sender_avatar: null
          };
        })
      );

      return notificationsWithSenders as Notification[];
    },
    enabled: !!user && isOpen,
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleMarkAllAsRead = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (error) throw error;

      toast({
        title: "All notifications marked as read",
        duration: 2000,
      });

      // Refresh notifications and unread count
      queryClient.invalidateQueries({ queryKey: ['notifications-detailed'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications'] });
    } catch (error) {
      console.error('Error marking notifications as read:', error);
      toast({
        title: "Error",
        description: "Failed to mark notifications as read",
        variant: "destructive",
      });
    }
  };

  const handleAcceptConnection = async (notificationId: string, relatedUserId: string) => {
    if (!user) return;

    try {
      // Update connection status to accepted
      const { error: connectionError } = await supabase
        .from('connections')
        .update({ status: 'accepted' })
        .eq('requester_id', relatedUserId)
        .eq('recipient_id', user.id);

      if (connectionError) throw connectionError;

      // Mark notification as read
      const { error: notificationError } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (notificationError) throw notificationError;

      // Create acceptance notification for the sender
      const { error: acceptanceNotificationError } = await supabase
        .from('notifications')
        .insert({
          user_id: relatedUserId,
          type: 'connection_accepted',
          title: 'Connection Accepted',
          message: `${user.user_metadata?.full_name || user.email} accepted your connection request!`,
          related_user_id: user.id
        });

      if (acceptanceNotificationError) throw acceptanceNotificationError;

      toast({
        title: "Connection Accepted! 🎉",
        description: "You're now connected with this user.",
      });

      // Refresh all related queries
      queryClient.invalidateQueries({ queryKey: ['notifications-detailed'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    } catch (error) {
      console.error('Error accepting connection:', error);
      toast({
        title: "Error",
        description: "Failed to accept connection. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeclineConnection = async (notificationId: string, relatedUserId: string) => {
    if (!user) return;

    try {
      // Update connection status to rejected
      const { error: connectionError } = await supabase
        .from('connections')
        .update({ status: 'rejected' })
        .eq('requester_id', relatedUserId)
        .eq('recipient_id', user.id);

      if (connectionError) throw connectionError;

      // Mark notification as read
      const { error: notificationError } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (notificationError) throw notificationError;

      toast({
        title: "Connection Declined",
        description: "The connection request has been declined.",
      });

      // Refresh notifications
      queryClient.invalidateQueries({ queryKey: ['notifications-detailed'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications'] });
    } catch (error) {
      console.error('Error declining connection:', error);
      toast({
        title: "Error",
        description: "Failed to decline connection. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Navigate to specific confession when clicking notification
  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.confession_id) return;

    // Mark notification as read if not already
    if (!notification.is_read) {
      try {
        await supabase
          .from('notifications')
          .update({ is_read: true })
          .eq('id', notification.id);
        
        // Refresh notifications
        queryClient.invalidateQueries({ queryKey: ['notifications-detailed'] });
        queryClient.invalidateQueries({ queryKey: ['unread-notifications'] });
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    }

    // Close dropdown
    setIsOpen(false);

    // Wait a moment for any navigation to complete
    setTimeout(() => {
      // Find the confession element by ID and scroll to it
      const confessionElement = document.querySelector(`[data-confession-id="${notification.confession_id}"]`);
      if (confessionElement) {
        confessionElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
        
        // Add a subtle highlight effect
        confessionElement.classList.add('ring-2', 'ring-blue-300', 'ring-opacity-50');
        setTimeout(() => {
          confessionElement.classList.remove('ring-2', 'ring-blue-300', 'ring-opacity-50');
        }, 3000);
      }
    }, 100);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const unreadNotifications = notifications.filter(n => !n.is_read);
  const readNotifications = notifications.filter(n => n.is_read);

  return (
    <div className="relative bg-white hover:bg-[#F7F5F6] transition-colors rounded-[100px]" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="sm"
        className="relative"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            {unreadNotifications.length > 0 && (
              <Button
                variant="link"
                size="sm"
                onClick={handleMarkAllAsRead}
                className="p-0 h-auto text-blue-600 hover:text-blue-700"
              >
                Mark all as read
              </Button>
            )}
          </div>

          {/* Content */}
          <div className="max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start space-x-3 animate-pulse">
                    <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Bell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No notifications yet</p>
              </div>
            ) : (
              <div>
                {/* Unread Notifications */}
                {unreadNotifications.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                      <span className="text-sm font-medium text-gray-700">Unread</span>
                    </div>
                    {unreadNotifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 border-b border-gray-100 bg-blue-50 hover:bg-blue-100 transition-colors ${
                          notification.type === 'comment' || notification.type === 'mention' ? 'cursor-pointer' : ''
                        }`}
                        onClick={() => {
                          if (notification.type === 'comment' || notification.type === 'mention') {
                            handleNotificationClick(notification);
                          }
                        }}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="relative">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={notification.sender_avatar || undefined} />
                              <AvatarFallback className="bg-blue-500 text-white text-sm">
                                {getInitials(notification.sender_name || 'U')}
                              </AvatarFallback>
                            </Avatar>
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full"></div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-900">
                              <span className="font-medium">{notification.sender_name}</span>{' '}
                              {notification.message.replace(notification.sender_name + ' ', '')}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                            </p>
                            {notification.type === 'connection_request' && (
                              <div className="flex space-x-2 mt-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleAcceptConnection(notification.id, notification.related_user_id!)}
                                  className="bg-blue-600 hover:bg-blue-700 text-xs px-3 py-1"
                                >
                                  Accept
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDeclineConnection(notification.id, notification.related_user_id!)}
                                  className="text-xs px-3 py-1"
                                >
                                  Decline
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Recent Notifications */}
                {readNotifications.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                      <span className="text-sm font-medium text-gray-700">Recent</span>
                    </div>
                    {readNotifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                          notification.type === 'comment' || notification.type === 'mention' ? 'cursor-pointer' : ''
                        }`}
                        onClick={() => {
                          if (notification.type === 'comment' || notification.type === 'mention') {
                            handleNotificationClick(notification);
                          }
                        }}
                      >
                        <div className="flex items-start space-x-3">
                          <Avatar className="w-10 h-10">
                            <AvatarImage src={notification.sender_avatar || undefined} />
                            <AvatarFallback className="bg-gray-500 text-white text-sm">
                              {getInitials(notification.sender_name || 'U')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-700">
                              <span className="font-medium">{notification.sender_name}</span>{' '}
                              {notification.message.replace(notification.sender_name + ' ', '')}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
