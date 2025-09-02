import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { CreateVentureModal } from '@/components/dashboard/CreateVentureModal';
import { ConnectionsFilters } from '@/components/connections/ConnectionsFilters';
import { DetailedVentureView } from '@/components/venture/DetailedVentureView';
import { VentureCard } from '@/components/dashboard/VentureCard';
import { Plus } from 'lucide-react';
import { slugify } from '@/utils/slugify';

interface Venture {
  id: string;
  venture_name: string;
  tagline?: string;
  industry?: string;
  logo_url?: string;
  image_url?: string;
  created_at: string;
  user_id?: string;
}

interface CategorizedVentures {
  connected: Venture[];
  notConnected: Venture[];
}

const VenturesDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ventures, setVentures] = useState<CategorizedVentures>({ connected: [], notConnected: [] });
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'recent' | 'requested' | 'recommended'>('all');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedVenture, setSelectedVenture] = useState<any>(null);
  const [showDetailedView, setShowDetailedView] = useState(false);

  useEffect(() => {
    const fetchVentures = async () => {
      if (!user) return;

      try {
        // Fetch all ventures (not just user's own)
        const { data: allVentures, error: venturesError } = await supabase
          .from('ventures')
          .select('id, venture_name, tagline, industry, logo_url, image_url, created_at, user_id')
          .order('created_at', { ascending: false });

        if (venturesError) {
          console.error('Error fetching ventures:', venturesError);
          return;
        }

        // Fetch user's connections
        const { data: connections, error: connectionsError } = await supabase
          .from('connections')
          .select('requester_id, recipient_id')
          .or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`)
          .eq('status', 'accepted');

        if (connectionsError) {
          console.error('Error fetching connections:', connectionsError);
        }

        // Get connected user IDs
        const connectedUserIds = new Set(
          (connections || []).map(conn => 
            conn.requester_id === user.id ? conn.recipient_id : conn.requester_id
          )
        );

        // Categorize ventures
        const connectedVentures = (allVentures || []).filter(venture => 
          connectedUserIds.has(venture.user_id) && venture.user_id !== user.id
        );
        
        const notConnectedVentures = (allVentures || []).filter(venture => 
          !connectedUserIds.has(venture.user_id) && venture.user_id !== user.id
        );

        setVentures({ connected: connectedVentures, notConnected: notConnectedVentures });
      } catch (error) {
        console.error('Error fetching ventures:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVentures();
  }, [user]);

  // Refresh ventures when page gains focus (user returns from other pages)
  useEffect(() => {
    const handleFocus = async () => {
      if (!user) return;
      
      try {
        // Fetch all ventures (not just user's own)
        const { data: allVentures, error: venturesError } = await supabase
          .from('ventures')
          .select('id, venture_name, tagline, industry, logo_url, image_url, created_at, user_id')
          .order('created_at', { ascending: false });

        if (venturesError) {
          console.error('Error fetching ventures:', venturesError);
          return;
        }

        // Fetch user's connections
        const { data: connections, error: connectionsError } = await supabase
          .from('connections')
          .select('requester_id, recipient_id')
          .or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`)
          .eq('status', 'accepted');

        if (connectionsError) {
          console.error('Error fetching connections:', connectionsError);
        }

        // Get connected user IDs
        const connectedUserIds = new Set(
          (connections || []).map(conn => 
            conn.requester_id === user.id ? conn.recipient_id : conn.requester_id
          )
        );

        // Categorize ventures
        const connectedVentures = (allVentures || []).filter(venture => 
          connectedUserIds.has(venture.user_id) && venture.user_id !== user.id
        );
        
        const notConnectedVentures = (allVentures || []).filter(venture => 
          !connectedUserIds.has(venture.user_id) && venture.user_id !== user.id
        );

        setVentures({ connected: connectedVentures, notConnected: notConnectedVentures });
      } catch (error) {
        console.error('Error refreshing ventures:', error);
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [user]);

  const handleViewVenture = (venture: any) => {
    navigate(`/dashboard/ventures/${venture.id}`);
  };

  const handleBackToVentures = () => {
    setShowDetailedView(false);
    setSelectedVenture(null);
  };

  const handleCreateVenture = () => {
    setCreateModalOpen(true);
  };

  const handleVentureCreated = (newVenture?: any) => {
    // Refresh the ventures list from the database
    if (user) {
      const fetchVentures = async () => {
        try {
          // Fetch all ventures (not just user's own)
          const { data: allVentures, error: venturesError } = await supabase
            .from('ventures')
            .select('id, venture_name, tagline, industry, logo_url, image_url, created_at, user_id')
            .order('created_at', { ascending: false });

          if (venturesError) {
            console.error('Error fetching ventures:', venturesError);
            return;
          }

          // Fetch user's connections
          const { data: connections, error: connectionsError } = await supabase
            .from('connections')
            .select('requester_id, recipient_id')
            .or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`)
            .eq('status', 'accepted');

          if (connectionsError) {
            console.error('Error fetching connections:', connectionsError);
          }

          // Get connected user IDs
          const connectedUserIds = new Set(
            (connections || []).map(conn => 
              conn.requester_id === user.id ? conn.recipient_id : conn.requester_id
            )
          );

          // Categorize ventures
          const connectedVentures = (allVentures || []).filter(venture => 
            connectedUserIds.has(venture.user_id) && venture.user_id !== user.id
          );
          
          const notConnectedVentures = (allVentures || []).filter(venture => 
            !connectedUserIds.has(venture.user_id) && venture.user_id !== user.id
          );

          setVentures({ connected: connectedVentures, notConnected: notConnectedVentures });
        } catch (error) {
          console.error('Error fetching ventures:', error);
        }
      };
      fetchVentures();
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        {/* Left Sidebar */}
        <div className="hidden lg:block">
          <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
            <DashboardSidebar />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 lg:ml-64">
          <DashboardHeader />
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading ventures...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showDetailedView && selectedVenture) {
    return <DetailedVentureView venture={selectedVenture} onBack={handleBackToVentures} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        <DashboardHeader />
        
        <div className="p-6 bg-[#F7F5F6]">
          {/* Filters Section */}
          <ConnectionsFilters 
            activeFilter={activeFilter} 
            onFilterChange={setActiveFilter}
            hideFilter={true}
          />
          
          {ventures.connected.length === 0 && ventures.notConnected.length === 0 ? (
            <div className="grid grid-cols-1 gap-6 mt-6">
              {/* Create New Venture Card - Single card when no ventures */}
              <Card 
                className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-sm border-0 hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-dashed border-blue-200 max-w-md mx-auto"
                onClick={handleCreateVenture}
              >
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-600 transition-colors duration-300">
                    <Plus className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Create Your First Venture</h3>
                  <p className="text-gray-600 mb-4">Start building your venture portfolio by creating your first pitch deck slide.</p>
                  <div className="text-blue-600 font-semibold group-hover:text-blue-700 transition-colors duration-300">
                    Get Started →
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="space-y-8 mt-6">
              {/* Connected Ventures Section */}
              {ventures.connected.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Ventures from Your Connections</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {ventures.connected.map((venture) => (
                      <VentureCard
                        key={venture.id}
                        venture={venture}
                        onViewVenture={handleViewVenture}
                        currentUserId={user?.id}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Not Connected Ventures Section */}
              {ventures.notConnected.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Other Ventures</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {ventures.notConnected.map((venture) => (
                      <VentureCard
                        key={venture.id}
                        venture={venture}
                        onViewVenture={handleViewVenture}
                        currentUserId={user?.id}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create Venture Modal */}
      <CreateVentureModal 
        open={createModalOpen} 
        onOpenChange={setCreateModalOpen}
        onVentureCreated={handleVentureCreated}
        hidePitchDeckSlide={true}
      />
    </div>
  );
};

export default VenturesDashboard;
