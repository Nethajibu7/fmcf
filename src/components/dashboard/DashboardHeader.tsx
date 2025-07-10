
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
import { useToast } from '@/hooks/use-toast';

interface DashboardHeaderProps {
  userName?: string;
  onSearchResults?: (results: any[]) => void;
}

interface ActiveChat {
  userId: string;
  userName: string;
  userAvatar?: string;
  isMinimized: boolean;
}

interface SearchResult {
  id: string;
  type: 'venture' | 'user' | 'confession';
  title: string;
  description?: string;
  venture_name?: string;
  full_name?: string;
  message?: string;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ userName, onSearchResults }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [activeChats, setActiveChats] = useState<ActiveChat[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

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
        (payload) => {
          toast({
            title: "New Notification",
            description: payload.new.message,
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, toast]);

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      onSearchResults?.([]);
      return;
    }

    setIsSearching(true);
    const results: SearchResult[] = [];

    try {
      // Search in ventures/pitchdeck slides
      const { data: ventures, error: venturesError } = await supabase
        .from('pitchdeck_slides')
        .select('*')
        .ilike('venture_name', `%${query}%`);

      if (!venturesError && ventures) {
        ventures.forEach(venture => {
          results.push({
            id: venture.id,
            type: 'venture',
            title: venture.venture_name,
            description: venture.description,
            venture_name: venture.venture_name
          });
        });
      }

      // Search in user profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .ilike('full_name', `%${query}%`);

      if (!profilesError && profiles) {
        profiles.forEach(profile => {
          results.push({
            id: profile.id,
            type: 'user',
            title: profile.full_name || 'Unknown User',
            description: profile.tagline,
            full_name: profile.full_name
          });
        });
      }

      // Search in confessions
      const { data: confessions, error: confessionsError } = await supabase
        .from('venture_confessions')
        .select('*')
        .ilike('message', `%${query}%`)
        .limit(5);

      if (!confessionsError && confessions) {
        confessions.forEach(confession => {
          results.push({
            id: confession.id,
            type: 'confession',
            title: 'Venture Confession',
            description: confession.message.substring(0, 100) + '...',
            message: confession.message
          });
        });
      }

      setSearchResults(results);
      onSearchResults?.(results);

      if (results.length === 0) {
        toast({
          title: "No Results",
          description: `No results found for "${query}"`,
        });
      }

    } catch (error) {
      console.error('Search error:', error);
      toast({
        title: "Search Error",
        description: "Failed to perform search. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(searchQuery);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    // Debounced search for real-time results
    const timeoutId = setTimeout(() => {
      if (value.length > 2) {
        performSearch(value);
      } else {
        setSearchResults([]);
        onSearchResults?.([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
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
      <header className="bg-[#F7F5F6] border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Enhanced Search */}
          <div className="relative">
            <form onSubmit={handleSearchSubmit} className="bg-white border-blue-50 border flex items-stretch gap-7 text-base text-gray-600 font-normal px-[30px] py-[18px] rounded-[100px] border-solid max-md:px-5">
              <Search className="h-5 w-5 text-purple-600" />
              <label htmlFor="search-input" className="sr-only">Search venture/connections</label>
              <input
                id="search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search ventures, users, confessions..."
                className="border-blue-50 border basis-auto grow shrink border-solid bg-transparent outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-[300px]"
                aria-label="Search ventures and connections"
                disabled={isSearching}
              />
              {isSearching && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
              )}
            </form>

            {/* Search Results Dropdown */}
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto">
                {searchResults.map((result) => (
                  <div key={`${result.type}-${result.id}`} className="p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 cursor-pointer">
                    <div className="flex items-start space-x-3">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium text-gray-900">{result.title}</h4>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            result.type === 'venture' ? 'bg-blue-100 text-blue-700' :
                            result.type === 'user' ? 'bg-green-100 text-green-700' :
                            'bg-purple-100 text-purple-700'
                          }`}>
                            {result.type}
                          </span>
                        </div>
                        {result.description && (
                          <p className="text-sm text-gray-600 mt-1">{result.description}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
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

          {/* Enhanced Actions */}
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
