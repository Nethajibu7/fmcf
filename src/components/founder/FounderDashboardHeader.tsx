
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Bell, MessageSquare, Plus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { NotificationDropdown } from '@/components/notifications/NotificationDropdown';
import { MessageNotificationDropdown } from '@/components/messaging/MessageNotificationDropdown';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface FounderDashboardHeaderProps {
  title?: string;
  subtitle?: string;
  onSearch?: (query: string) => void;
}

export const FounderDashboardHeader: React.FC<FounderDashboardHeaderProps> = ({ 
  title = "Founder Dashboard",
  subtitle = "Build, scale, and succeed",
  onSearch 
}) => {
  const { user } = useAuth();
  const [fullName, setFullName] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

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

  const fetchUserName = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      // First try to get the name from profiles table (most up-to-date)
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();

      if (profileData?.full_name) {
        setFullName(profileData.full_name);
        setLoading(false);
        return;
      }

      // Fallback to onboarding_data table
      const { data: onboardingData, error: onboardingError } = await supabase
        .from('onboarding_data')
        .select('full_name')
        .eq('user_id', user.id)
        .single();

      if (onboardingData?.full_name) {
        setFullName(onboardingData.full_name);
      } else if (user.user_metadata?.full_name) {
        setFullName(user.user_metadata.full_name);
      } else if (user.user_metadata?.name) {
        setFullName(user.user_metadata.name);
      }
    } catch (error) {
      console.error('Error fetching user name:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserName();
  }, [user]);

  // Set up real-time subscription for profile updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('profile-updates-founder')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${user.id}`
        },
        (payload) => {
          if (payload.new.full_name) {
            setFullName(payload.new.full_name);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    onSearch?.(value);
  };

  const firstName = fullName?.split(' ')[0] || 'Founder';
  const displayTitle = title.includes('Hello') ? title : `Hello, ${firstName}! 👋`;

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 rounded-b-2xl shadow-sm">
      <div className="flex items-center justify-between gap-6">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search ventures, connections..."
              className="pl-10 pr-4 py-2 w-full border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-full bg-gray-50 transition-all duration-200"
            />
          </div>
        </div>

        <div className="flex-1 text-center">
          <h1 className="text-xl font-semibold text-gray-900">
            {loading ? 'Loading...' : displayTitle}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            className="hidden sm:flex items-center space-x-2 rounded-full border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
          >
            <Plus className="h-4 w-4" />
            <span>New</span>
          </Button>

          <MessageNotificationDropdown onOpenChat={() => {}} />
          <NotificationDropdown unreadCount={unreadCount} />

          <Avatar className="h-8 w-8 border-2 border-gray-200">
            <AvatarImage src={user?.user_metadata?.avatar_url} />
            <AvatarFallback className="bg-blue-100 text-blue-600 text-sm font-medium">
              {firstName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
};
