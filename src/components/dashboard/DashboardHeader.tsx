
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { NotificationDropdown } from '@/components/notifications/NotificationDropdown';
import { MessageNotificationDropdown } from '@/components/messaging/MessageNotificationDropdown';
import { ChatWindow } from '@/components/messaging/ChatWindow';

interface DashboardHeaderProps {
  userName?: string;
}

interface ActiveChat {
  userId: string;
  userName: string;
  userAvatar?: string;
  isMinimized: boolean;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ userName }) => {
  const { user } = useAuth();
  const [fullName, setFullName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [activeChats, setActiveChats] = useState<ActiveChat[]>([]);

  // Fetch unread notifications count
  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-notifications', user?.id],
    queryFn: async () => {
      if (!user) return 0;
      
      const { data, error } = await supabase
        .from('notifications')
        .select('id', { count: 'exact' })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (error) {
        console.error('Error fetching notifications:', error);
        return 0;
      }

      return data?.length || 0;
    },
    enabled: !!user,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  useEffect(() => {
    const fetchUserName = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        // First try to get the name from onboarding_data table
        const { data: onboardingData, error: onboardingError } = await supabase
          .from('onboarding_data')
          .select('full_name')
          .eq('user_id', user.id)
          .single();

        if (onboardingError && onboardingError.code !== 'PGRST116') {
          console.error('Error fetching onboarding data:', onboardingError);
        }

        if (onboardingData?.full_name) {
          setFullName(onboardingData.full_name);
        } else {
          // Fallback to profiles table or user metadata
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', user.id)
            .single();

          if (profileError && profileError.code !== 'PGRST116') {
            console.error('Error fetching profile data:', profileError);
          }

          if (profileData?.full_name) {
            setFullName(profileData.full_name);
          } else if (user.user_metadata?.full_name) {
            setFullName(user.user_metadata.full_name);
          } else if (user.user_metadata?.name) {
            setFullName(user.user_metadata.name);
          }
        }
      } catch (error) {
        console.error('Error fetching user name:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserName();
  }, [user]);

  // Set up real-time subscription for new notifications
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        () => {
          // Refetch notifications count when new notification arrives
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleOpenChat = (userId: string, userName: string, userAvatar?: string) => {
    const existingChat = activeChats.find(chat => chat.userId === userId);
    
    if (existingChat) {
      // If chat exists but is minimized, restore it
      if (existingChat.isMinimized) {
        setActiveChats(prev => 
          prev.map(chat => 
            chat.userId === userId 
              ? { ...chat, isMinimized: false }
              : chat
          )
        );
      }
    } else {
      // Create new chat
      setActiveChats(prev => [...prev, {
        userId,
        userName,
        userAvatar,
        isMinimized: false
      }]);
    }
  };

  const handleCloseChat = (userId: string) => {
    setActiveChats(prev => prev.filter(chat => chat.userId !== userId));
  };

  const handleMinimizeChat = (userId: string) => {
    setActiveChats(prev => 
      prev.map(chat => 
        chat.userId === userId 
          ? { ...chat, isMinimized: true }
          : chat
      )
    );
  };

  // Use prop userName first, then fetched fullName, then fallback
  const displayName = userName || fullName || 'Hey there!';

  return (
    <>
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Search */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search venture/connections"
                className="pl-10 pr-4 py-2 w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Welcome Message */}
          <div className="flex-1 text-center">
            <h2 className="text-xl font-semibold text-gray-900">
              Hello, {loading ? '...' : displayName}! 👋
            </h2>
            <p className="text-sm text-gray-600">
              Welcome back and let's create something amazing today
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            <MessageNotificationDropdown onOpenChat={handleOpenChat} />
            <NotificationDropdown unreadCount={unreadCount} />
          </div>
        </div>
      </header>

      {/* Chat Windows */}
      {activeChats.map((chat, index) => (
        <div
          key={chat.userId}
          style={{ right: `${24 + (index * 320)}px` }}
          className={chat.isMinimized ? 'hidden' : ''}
        >
          <ChatWindow
            recipientId={chat.userId}
            recipientName={chat.userName}
            recipientAvatar={chat.userAvatar}
            isOpen={!chat.isMinimized}
            onClose={() => handleCloseChat(chat.userId)}
            onMinimize={() => handleMinimizeChat(chat.userId)}
          />
        </div>
      ))}
    </>
  );
};
