import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { ConnectionsFilters } from '@/components/connections/ConnectionsFilters';
import { EnhancedConnectionCard } from '@/components/connections/EnhancedConnectionCard';
import { ConnectionsGrid } from '@/components/connections/ConnectionsGrid';
import { useMultiRoleAuth } from '@/hooks/useMultiRoleAuth';
import { useNavigate } from 'react-router-dom';
import { useConnections } from '@/hooks/useConnections';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useMatchScores } from '@/hooks/useMatchScores';

// Connection interface moved to useConnections hook

const Connections: React.FC = () => {
  const { user } = useAuth();
  const { currentRole } = useMultiRoleAuth();
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<'all' | 'recent' | 'requested' | 'recommended'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [userName, setUserName] = useState<string>('');
  
  // Use shared connections hook
  const { connections, isLoading, error, handleConnect, refetch } = useConnections();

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

  // handleConnect is now provided by useConnections hook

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

  // Fetch match scores for all visible connections
  const cofounderIds = filteredConnections.map(conn => conn.userId);
  const { data: matchScores } = useMatchScores(cofounderIds);

  // Handle error state
  if (error) {
    console.error('Query error:', error);
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <DashboardHeader userName="Connections" />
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
          <DashboardHeader userName="Connections" />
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
        <DashboardHeader userName={userName ? `${userName} 👋` : "Hello there 👋"} />
        
        <main className="flex-1 bg-[#F7F5F6]">
          <div className="p-8 pb-0">
            <ConnectionsFilters
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
            />
          </div>
          
          <div className="overflow-y-auto h-[calc(100vh-280px)] px-8">
            {filteredConnections.length === 0 ? (
              <div className="text-center py-16">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No connections found</h3>
                <p className="text-gray-500 text-lg">
                  {activeFilter === 'all' && "Start exploring and building your network!"}
                  {activeFilter === 'recent' && "You haven't made any connections yet."}
                  {activeFilter === 'requested' && "You haven't sent any connection requests yet."}
                  {activeFilter === 'recommended' && "No recommendations available at the moment."}
                </p>
              </div>
            ) : (
              <ConnectionsGrid 
                connections={filteredConnections}
                onConnect={handleConnect}
                onViewProfile={handleViewProfile}
                matchScores={matchScores}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Connections;
