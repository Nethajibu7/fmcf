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
  const [searchQuery, setSearchQuery] = useState('');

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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle search functionality here
    console.log('Search query:', searchQuery);
  };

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
          <form onSubmit={handleSearchSubmit} className="bg-white border-blue-50 border flex items-stretch gap-7 text-base text-gray-600 font-normal px-[30px] py-[18px] rounded-[100px] border-solid max-md:px-5">
            <img
              src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/e77a0f9f5b6d5d6b13beeb6d298cc903a2025dca?placeholderIfAbsent=true"
              className="aspect-[1] object-contain w-[22px] stroke-[2px] stroke-[#6634F2] shrink-0"
              alt=""
              aria-hidden="true"
            />
            <label htmlFor="search-input" className="sr-only">Search venture/connections</label>
            <input
              id="search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search venture/connections"
              className="border-blue-50 border basis-auto grow shrink border-solid bg-transparent outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              aria-label="Search ventures and connections"
            />
          </form>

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
