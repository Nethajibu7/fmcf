import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { ConnectionsFilters } from '@/components/connections/ConnectionsFilters';
import { EnhancedConnectionCard } from '@/components/connections/EnhancedConnectionCard';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useMultiRoleAuth } from '@/hooks/useMultiRoleAuth';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  tagline: string | null;
  role: string | null;
  location_city: string | null;
  venture_status: string[] | null;
  what_i_look_for: string[] | null;
  value_i_add: string[] | null;
  equity_expectations: string | null;
  remote_preference: string | null;
}

interface Connection {
  id: string;
  name: string;
  country: string;
  bio: string;
  role: 'Investor' | 'Co-Founder';
  profileImage: string;
  ventureCount: number;
  connectionCount: number;
  userId: string;
  isConnected: boolean;
  connectionStatus: 'none' | 'pending' | 'accepted' | 'rejected';
}

const CoFounderConnections: React.FC = () => {
  const { user } = useAuth();
  const { currentRole } = useMultiRoleAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<'all' | 'recent' | 'requested' | 'recommended'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [userName, setUserName] = useState<string>('');

  // Fetch profiles from Supabase
  const { data: profiles, isLoading, error, refetch } = useQuery({
    queryKey: ['profiles'],
    queryFn: async () => {
      console.log('Starting profiles fetch...');
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url, tagline, role, location_city, venture_status, what_i_look_for, value_i_add, equity_expectations, remote_preference');

      console.log('Profiles query result:', { data, error, count: data?.length });

      if (error) {
        console.error('Error fetching profiles:', error);
        throw error;
      }

      // Filter out current user if authenticated
      const filteredData = data?.filter(profile => profile.id !== user?.id) || [];
      console.log('Filtered profiles (excluding current user):', filteredData);

      return filteredData as Profile[];
    },
  });

  // Fetch connection statuses
  const { data: connectionStatuses } = useQuery({
    queryKey: ['connections', user?.id],
    queryFn: async () => {
      if (!user) {
        console.log('No user, skipping connections fetch');
        return [];
      }
      
      console.log('Fetching connections for user:', user.id);
      
      const { data, error } = await supabase
        .from('connections')
        .select('recipient_id, status')
        .eq('requester_id', user.id);

      console.log('Connections query result:', { data, error });

      if (error) {
        console.error('Error fetching connections:', error);
        return [];
      }

      return data;
    },
    enabled: !!user,
  });

  // Transform profiles into connection format
  const connections: Connection[] = profiles?.map(profile => {
    const connectionStatus = connectionStatuses?.find(conn => conn.recipient_id === profile.id);
    
    const connection = {
      id: profile.id,
      name: profile.full_name || 'Unknown User',
      country: 'USA', // You might want to add this to profiles table
      bio: 'Co-founder of a tech startup focused on solving real-world problems through innovation.',
      role: 'Co-Founder' as const, // You might want to get this from onboarding_data
      profileImage: profile.avatar_url || `https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face`,
      ventureCount: Math.floor(Math.random() * 10) + 1, // Mock data
      connectionCount: Math.floor(Math.random() * 500) + 50, // Mock data
      userId: profile.id,
      isConnected: connectionStatus?.status === 'accepted',
      connectionStatus: (connectionStatus?.status as 'none' | 'pending' | 'accepted' | 'rejected') || 'none'
    };

    console.log('Transformed connection:', connection);
    return connection;
  }) || [];

  // Fetch user name
  useEffect(() => {
    const fetchUserName = async () => {
      if (!user) return;

      try {
        // First try to get the name from onboarding_data table
        const { data: onboardingData, error: onboardingError } = await supabase
          .from('onboarding_data')
          .select('full_name')
          .eq('user_id', user.id)
          .single();

        if (onboardingData?.full_name) {
          setUserName(onboardingData.full_name);
        } else {
          // Fallback to profiles table
          const { data: profileData } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', user.id)
            .single();

          if (profileData?.full_name) {
            setUserName(profileData.full_name);
          } else if (user.user_metadata?.full_name) {
            setUserName(user.user_metadata.full_name);
          } else if (user.user_metadata?.name) {
            setUserName(user.user_metadata.name);
          }
        }
      } catch (error) {
        console.error('Error fetching user name:', error);
      }
    };

    fetchUserName();
  }, [user]);

  const handleConnect = async (connectionId: string) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to connect with other users.",
        variant: "destructive",
      });
      return;
    }

    console.log('Attempting to connect with user:', connectionId);

    try {
      const { error } = await supabase
        .from('connections')
        .insert({
          requester_id: user.id,
          recipient_id: connectionId,
          status: 'pending'
        });

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          toast({
            title: "Connection Already Exists",
            description: "You've already sent a connection request to this user.",
            variant: "destructive",
          });
        } else {
          throw error;
        }
        return;
      }

      toast({
        title: "Connection Request Sent! 🎉",
        description: "Your connection request has been sent successfully.",
      });

      // Refetch connection statuses to update UI
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    } catch (error) {
      console.error('Error sending connection request:', error);
      toast({
        title: "Connection Failed",
        description: "Failed to send connection request. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleViewProfile = (connectionId: string) => {
    navigate(`/profile/${connectionId}`);
  };

  // Filter connections based on active filter
  const getFilteredConnections = () => {
    let filtered = connections.filter(connection =>
      connection.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      connection.bio.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Apply role filter based on current user role
    if (currentRole) {
      const roleMap = {
        'founder': 'founder',
        'cofounder': 'cofounder',
        'investor': 'investor'
      };
      
      // For now, showing all connections since the demo data uses 'Co-Founder'
      // In a real app, you'd filter by: filtered = filtered.filter(conn => conn.role.toLowerCase().includes(roleMap[currentRole] || ''));
    }

    switch (activeFilter) {
      case 'all':
        // Show EVERYTHING - all users regardless of connection status
        return filtered;
      case 'recent':
        // Show only accepted connections
        return filtered.filter(conn => conn.connectionStatus === 'accepted');
      case 'requested':
        // Show only pending connection requests
        return filtered.filter(conn => conn.connectionStatus === 'pending');
      case 'recommended':
        // Show users with no interaction
        return filtered.filter(conn => conn.connectionStatus === 'none');
      default:
        return filtered;
    }
  };

  const filteredConnections = getFilteredConnections();

  // Handle error state
  if (error) {
    console.error('Query error:', error);
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <DashboardHeader userName="Co-Founder Connections" />
          <main className="flex-1 p-8 overflow-y-auto">
            <div className="text-center py-16">
              <h3 className="text-lg font-medium text-red-600 mb-2">Error Loading Profiles</h3>
              <p className="text-gray-500 mb-4">
                {error?.message || 'Failed to load user profiles. Please try again.'}
              </p>
              <button 
                onClick={() => refetch()}
                className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200"
              >
                Retry
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <DashboardHeader userName="Co-Founder Connections" />
          <main className="flex-1 p-8 overflow-y-auto">
            <ConnectionsFilters
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-2xl shadow-sm p-8 animate-pulse">
                  <div className="flex flex-col items-center space-y-4">
                    <div className="h-20 w-20 bg-gray-200 rounded-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-4 bg-gray-200 rounded w-32"></div>
                    <div className="h-3 bg-gray-200 rounded w-full"></div>
                    <div className="h-3 bg-gray-200 rounded w-full"></div>
                    <div className="h-12 bg-gray-200 rounded-xl w-full"></div>
                  </div>
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <DashboardSidebar />
      
      <div className="flex-1 flex flex-col">
        <DashboardHeader userName={userName ? `Hello, ${userName} 👋` : "Hello there 👋"} />
        
        <main className="flex-1 p-8 overflow-y-auto bg-[#F7F5F6]">
          <div className="mb-4">
            <p className="text-gray-600">Co-founder connections create opportunities.</p>
          </div>

          <ConnectionsFilters
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
          />
          
          {filteredConnections.length === 0 ? (
            <div className="text-center py-16">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No connections found</h3>
              <p className="text-gray-500 text-lg">
                {activeFilter === 'all' && "Start exploring and building your co-founder network!"}
                {activeFilter === 'recent' && "You haven't made any connections yet."}
                {activeFilter === 'requested' && "You haven't sent any connection requests yet."}
                {activeFilter === 'recommended' && "No recommendations available at the moment."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
              {filteredConnections.map((connection) => (
                <EnhancedConnectionCard
                  key={connection.id}
                  connection={connection}
                  onConnect={handleConnect}
                  onViewProfile={handleViewProfile}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CoFounderConnections;