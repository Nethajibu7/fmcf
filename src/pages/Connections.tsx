
import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { ConnectionsHeader } from '@/components/connections/ConnectionsHeader';
import { ConnectionsFilters } from '@/components/connections/ConnectionsFilters';
import { ConnectionCard } from '@/components/connections/ConnectionCard';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';

interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  created_at: string | null;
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

const Connections: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeFilter, setActiveFilter] = useState<'all' | 'recent' | 'requested' | 'recommended'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Debug: Log authentication state
  console.log('User authentication state:', { user: user?.id, isAuthenticated: !!user });

  // Fetch profiles from Supabase with better error handling
  const { data: profiles, isLoading, error, refetch } = useQuery({
    queryKey: ['profiles'],
    queryFn: async () => {
      console.log('Starting profiles fetch...');
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*');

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
      name: profile.full_name || profile.email || 'Unknown User',
      country: 'Unknown', // You might want to add this to profiles table
      bio: 'Building the future, one connection at a time.',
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

  console.log('Final connections array:', connections);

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
      refetch();
    } catch (error) {
      console.error('Error sending connection request:', error);
      toast({
        title: "Connection Failed",
        description: "Failed to send connection request. Please try again.",
        variant: "destructive",
      });
    }
  };

  const filteredConnections = connections.filter(connection =>
    connection.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    connection.bio.toLowerCase().includes(searchQuery.toLowerCase())
  );

  console.log('Filtered connections for display:', filteredConnections);

  // Handle error state
  if (error) {
    console.error('Query error:', error);
    return (
      <div className="min-h-screen bg-gray-100 flex">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <ConnectionsHeader 
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
          <main className="flex-1 p-6 overflow-y-auto">
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-red-600 mb-2">Error Loading Profiles</h3>
              <p className="text-gray-500 mb-4">
                {error?.message || 'Failed to load user profiles. Please try again.'}
              </p>
              <button 
                onClick={() => refetch()}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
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
      <div className="min-h-screen bg-gray-100 flex">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <ConnectionsHeader 
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
          <main className="flex-1 p-6 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
                  <div className="h-16 w-16 bg-gray-200 rounded-full mx-auto mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-10 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <DashboardSidebar />
      
      <div className="flex-1 flex flex-col">
        <ConnectionsHeader 
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        
        <main className="flex-1 p-6 overflow-y-auto">
          <ConnectionsFilters
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
          />
          
          {/* Debug info - remove in production */}
          <div className="mb-4 p-4 bg-blue-50 rounded-lg text-sm text-blue-800">
            <p><strong>Debug Info:</strong></p>
            <p>Total profiles fetched: {profiles?.length || 0}</p>
            <p>Filtered connections: {filteredConnections.length}</p>
            <p>User authenticated: {user ? 'Yes' : 'No'}</p>
            <p>Loading: {isLoading ? 'Yes' : 'No'}</p>
          </div>
          
          {filteredConnections.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">No connections found</h3>
              <p className="text-gray-500">
                {profiles?.length === 0 
                  ? "No user profiles found in the database. Try creating some user accounts first."
                  : "Try adjusting your search or check back later for new users."
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {filteredConnections.map((connection) => (
                <ConnectionCard
                  key={connection.id}
                  connection={connection}
                  onConnect={handleConnect}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Connections;
