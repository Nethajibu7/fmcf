
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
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
  sender_name?: string;
  sender_avatar?: string;
}

export const NotificationsList: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data: notificationsData, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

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
    enabled: !!user,
  });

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

      // Refetch notifications
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications'] });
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

      // Refetch notifications
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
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

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="flex space-x-2">
                  <div className="h-8 bg-gray-200 rounded w-16"></div>
                  <div className="h-8 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No notifications yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {notifications.map((notification) => (
        <Card key={notification.id} className={`border-0 shadow-sm hover:shadow-md transition-shadow ${!notification.is_read ? 'bg-blue-50' : 'bg-white'}`}>
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <Avatar className="w-12 h-12">
                <AvatarImage src={notification.sender_avatar || undefined} />
                <AvatarFallback className="bg-blue-500 text-white">
                  {getInitials(notification.sender_name || 'U')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2">{notification.title}</h3>
                <p className="text-gray-600 text-sm mb-3">
                  <span className="font-medium">{notification.sender_name}</span>{' '}
                  {notification.message.replace(notification.sender_name + ' ', '')}
                </p>
                
                {notification.type === 'connection_request' && !notification.is_read && (
                  <div className="flex space-x-2">
                    <Button 
                      size="sm"
                      onClick={() => handleAcceptConnection(notification.id, notification.related_user_id!)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Accept
                    </Button>
                    <Button 
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeclineConnection(notification.id, notification.related_user_id!)}
                    >
                      Decline
                    </Button>
                  </div>
                )}
              </div>
              <div className="text-xs text-gray-500">
                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
