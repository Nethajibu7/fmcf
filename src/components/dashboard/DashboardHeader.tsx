
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search, Plus, Bell, MessageCircle, Settings, User } from 'lucide-react';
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
    refetchInterval: 30000,
  });

  useEffect(() => {
    const fetchUserName = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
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
    console.log('Search query:', searchQuery);
  };

  const handleOpenChat = (userId: string, userName: string, userAvatar?: string) => {
    const existingChat = activeChats.find(chat => chat.userId === userId);
    
    if (existingChat) {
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

  const displayName = userName || fullName || 'Founder';
  const firstName = displayName.split(' ')[0];
  const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="flex items-center justify-between h-16 px-6 lg:px-8">
          {/* Left Section - Logo/Brand */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">V</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900 hidden sm:block">VentureSpace</h1>
            </div>
          </div>

          {/* Center Section - Search */}
          <div className="flex-1 max-w-xl mx-4 lg:mx-8">
            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="relative flex items-center">
                <Search className="absolute left-3 h-4 w-4 text-gray-400" />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ventures, connections..."
                  className="pl-10 pr-4 h-10 bg-gray-50 border-gray-200 rounded-full focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </form>
          </div>

          {/* Right Section - Actions & Profile */}
          <div className="flex items-center space-x-3">
            {/* Quick Action Button */}
            <Button 
              size="sm" 
              className="hidden md:flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-full px-4 h-9"
            >
              <Plus className="h-4 w-4" />
              <span>Create</span>
            </Button>

            {/* Notifications */}
            <div className="flex items-center space-x-2">
              <MessageNotificationDropdown onOpenChat={handleOpenChat} />
              <NotificationDropdown unreadCount={unreadCount} />
            </div>

            {/* Profile Section */}
            <div className="flex items-center space-x-3 pl-3 border-l border-gray-200">
              <div className="hidden md:block text-right">
                <p className="text-sm font-medium text-gray-900">
                  Hello, {loading ? '...' : firstName}! 👋
                </p>
                <p className="text-xs text-gray-500">Ready to build today?</p>
              </div>
              
              <Avatar className="h-9 w-9 ring-2 ring-gray-100 hover:ring-blue-200 transition-all duration-200">
                <AvatarImage src={user?.user_metadata?.avatar_url} alt={displayName} />
                <AvatarFallback className="bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 font-semibold text-sm">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </div>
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
