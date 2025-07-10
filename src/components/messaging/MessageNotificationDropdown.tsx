
import React from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Mail } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';

interface RecentMessage {
  id: string;
  sender_id: string;
  message: string;
  timestamp: string;
  is_read: boolean;
  sender_name: string;
  sender_avatar?: string;
}

interface MessageNotificationDropdownProps {
  onOpenChat: (userId: string, userName: string, userAvatar?: string) => void;
}

export const MessageNotificationDropdown: React.FC<MessageNotificationDropdownProps> = ({
  onOpenChat
}) => {
  const { user } = useAuth();

  // Fetch recent messages
  const { data: recentMessages = [] } = useQuery({
    queryKey: ['recent-messages', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      // Get recent messages received by the user
      const { data: messagesData, error } = await supabase
        .from('messages')
        .select('*')
        .eq('receiver_id', user.id)
        .order('timestamp', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching recent messages:', error);
        return [];
      }

      // Get sender profiles
      const senderIds = [...new Set(messagesData.map(msg => msg.sender_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .in('id', senderIds);

      const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

      const messagesWithSenders = messagesData.map(message => ({
        ...message,
        sender_name: profileMap.get(message.sender_id)?.full_name || 'Unknown User',
        sender_avatar: profileMap.get(message.sender_id)?.avatar_url
      }));

      // Group by sender and get the latest message from each
      const groupedMessages = new Map();
      messagesWithSenders.forEach(message => {
        if (!groupedMessages.has(message.sender_id) || 
            new Date(message.timestamp) > new Date(groupedMessages.get(message.sender_id).timestamp)) {
          groupedMessages.set(message.sender_id, message);
        }
      });

      return Array.from(groupedMessages.values()) as RecentMessage[];
    },
    enabled: !!user,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Count unread messages
  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-messages', user?.id],
    queryFn: async () => {
      if (!user) return 0;
      
      const { data, error } = await supabase
        .from('messages')
        .select('id', { count: 'exact' })
        .eq('receiver_id', user.id)
        .eq('is_read', false);

      if (error) {
        console.error('Error fetching unread messages:', error);
        return 0;
      }

      return data?.length || 0;
    },
    enabled: !!user,
    refetchInterval: 10000, // Refetch every 10 seconds
  });

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const truncateMessage = (message: string, maxLength: number = 40) => {
    return message.length > maxLength 
      ? message.substring(0, maxLength) + '...' 
      : message;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="relative bg-white hover:bg-[#F7F5F6] transition-colors rounded-[100px]">
          <Mail className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
        <div className="p-3 border-b">
          <h3 className="font-semibold text-gray-900">Messages</h3>
        </div>
        {recentMessages.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            <Mail className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">No messages yet</p>
          </div>
        ) : (
          recentMessages.map((message) => (
            <DropdownMenuItem
              key={message.id}
              className="p-0 focus:bg-gray-50"
              onSelect={() => onOpenChat(message.sender_id, message.sender_name, message.sender_avatar)}
            >
              <div className="flex items-start space-x-3 p-3 w-full hover:bg-gray-50 cursor-pointer">
                <Avatar className="w-10 h-10 flex-shrink-0">
                  <AvatarImage src={message.sender_avatar} />
                  <AvatarFallback className="bg-blue-500 text-white text-sm">
                    {getInitials(message.sender_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm text-gray-900 truncate">
                      {message.sender_name}
                    </p>
                    <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                      {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                  <p className={`text-sm mt-1 truncate ${
                    !message.is_read ? 'font-medium text-gray-900' : 'text-gray-600'
                  }`}>
                    {truncateMessage(message.message)}
                  </p>
                  {!message.is_read && (
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-1"></div>
                  )}
                </div>
              </div>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
