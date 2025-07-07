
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

  // Fetch profiles from Supabase
  const { data: profiles, isLoading, refetch } = useQuery({
    queryKey: ['profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .neq('id', user?.id || ''); // Exclude current user

      if (error) {
        console.error('Error fetching profiles:', error);
        throw error;
      }

      return data as Profile[];
    },
    enabled: !!user,
  });

  // Fetch connection statuses
  const { data: connectionStatuses } = useQuery({
    queryKey: ['connections', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('connections')
        .select('recipient_id, status')
        .eq('requester_id', user.id);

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
    
    return {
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
  }) || [];

  const handleConnect = async (connectionId: string) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to connect with other users.",
        variant: "destructive",
      });
      return;
    }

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
          
          {filteredConnections.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">No connections found</h3>
              <p className="text-gray-500">Try adjusting your search or check back later for new users.</p>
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
