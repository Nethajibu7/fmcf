import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { CreateVentureModal } from '@/components/dashboard/CreateVentureModal';
import { VenturesTabs } from '@/components/venture/VenturesTabs';
import { DetailedVentureView } from '@/components/venture/DetailedVentureView';
import { VentureCard } from '@/components/dashboard/VentureCard';
import { Plus } from 'lucide-react';
import { slugify } from '@/utils/slugify';

interface Venture {
  id: string;
  user_id: string;
  venture_name: string;
  tagline?: string;
  industry?: string;
  logo_url?: string;
  image_url?: string;
  created_at: string;
  weather_status?: string;
}

const VenturesDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ventures, setVentures] = useState<Venture[]>([]);
  const [filteredVentures, setFilteredVentures] = useState<Venture[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'my-ventures' | 'requested' | 'recommended'>('all');
  const [activeTab, setActiveTab] = useState<'all' | 'my-ventures' | 'requested' | 'recommended'>('all');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedVenture, setSelectedVenture] = useState<any>(null);
  const [showDetailedView, setShowDetailedView] = useState(false);
  const [connections, setConnections] = useState<any[]>([]);

  useEffect(() => {
    const fetchVentures = async () => {
      if (!user) return;

      try {
        const { data: venturesData, error } = await supabase
          .from('ventures')
          .select('id, user_id, venture_name, tagline, industry, logo_url, image_url, created_at')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching ventures:', error);
          setLoading(false);
          return;
        }

        // Fetch the latest weather status for each venture
        const venturesWithWeather = await Promise.all(
          (venturesData || []).map(async (venture) => {
            const { data: weatherData } = await supabase
              .from('venture_weather_updates')
              .select('weather_status')
              .eq('venture_name', venture.venture_name)
              .order('created_at', { ascending: false })
              .limit(1)
              .single();

            return {
              ...venture,
              weather_status: weatherData?.weather_status
            };
          })
        );

        setVentures(venturesWithWeather);
      } catch (error) {
        console.error('Error fetching ventures:', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchConnections = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('connections')
          .select('requester_id, recipient_id, status')
          .or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`)
          .eq('status', 'connected');

        if (error) {
          console.error('Error fetching connections:', error);
        } else {
          setConnections(data || []);
        }
      } catch (error) {
        console.error('Error fetching connections:', error);
      }
    };

    fetchVentures();
    fetchConnections();
  }, [user]);

  // Filter ventures based on active filter
  useEffect(() => {
    if (!user || !ventures.length) {
      setFilteredVentures(ventures);
      return;
    }

    let filtered = [...ventures];

    switch (activeFilter) {
      case 'all':
        // Show all ventures
        break;
      case 'my-ventures':
        // Show only ventures created by me
        filtered = ventures.filter(venture => venture.user_id === user.id);
        break;
      case 'requested':
        // Show ventures where I have sent a connection request
        const requestedUserIds = connections
          .filter(conn => conn.requester_id === user.id && conn.status === 'pending')
          .map(conn => conn.recipient_id);
        filtered = ventures.filter(venture => 
          requestedUserIds.includes(venture.user_id)
        );
        break;
      case 'recommended':
        // Show ventures recommended for me (not my own, not connected users)
        const connectedUserIds = connections.map(conn => 
          conn.requester_id === user.id ? conn.recipient_id : conn.requester_id
        );
        filtered = ventures.filter(venture => 
          venture.user_id !== user.id && !connectedUserIds.includes(venture.user_id)
        );
        break;
    }

    setFilteredVentures(filtered);
  }, [activeFilter, ventures, connections, user]);

  // Refresh ventures when page gains focus (user returns from other pages)
  useEffect(() => {
    const handleFocus = async () => {
      if (!user) return;
      
      try {
        const { data, error } = await supabase
          .from('ventures')
          .select('id, user_id, venture_name, tagline, industry, logo_url, image_url, created_at')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error refreshing ventures:', error);
        } else {
          setVentures(data || []);
        }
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
    // Add the new venture to the list immediately for better UX
    if (newVenture) {
      setVentures(prev => [newVenture, ...prev]);
    } else {
      // Fallback: refresh the ventures list from the database
      if (user) {
        const fetchVentures = async () => {
          try {
            const { data: venturesData, error } = await supabase
              .from('ventures')
              .select('id, user_id, venture_name, tagline, industry, logo_url, image_url, created_at')
              .order('created_at', { ascending: false });

            if (error) {
              console.error('Error fetching ventures:', error);
              return;
            }

            // Fetch the latest weather status for each venture
            const venturesWithWeather = await Promise.all(
              (venturesData || []).map(async (venture) => {
                const { data: weatherData } = await supabase
                  .from('venture_weather_updates')
                  .select('weather_status')
                  .eq('venture_name', venture.venture_name)
                  .order('created_at', { ascending: false })
                  .limit(1)
                  .single();

                return {
                  ...venture,
                  weather_status: weatherData?.weather_status
                };
              })
            );

            setVentures(venturesWithWeather);
          } catch (error) {
            console.error('Error fetching ventures:', error);
          }
        };
        fetchVentures();
      }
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
          {/* Ventures Tabs */}
          {/* <VenturesTabs 
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
           */}
          {/* Filters Section */}
          <VenturesTabs 
            activeTab={activeFilter} 
            onTabChange={setActiveFilter}
            hideFilter={true}
          />
          
          {filteredVentures.length === 0 ? (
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {/* Create New Venture Card */}
              <Card 
                className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl content-center shadow-sm border-0 hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-dashed border-blue-200"
                onClick={handleCreateVenture}
              >
                <CardContent className="p-8 text-center">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-600 transition-colors duration-300">
                    <Plus className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-blue-600 font-semibold group-hover:text-blue-700 transition-colors duration-300">Create New Venture</p>
                </CardContent>
              </Card>

              {/* Existing Venture Cards */}
              {filteredVentures.map((venture) => (
                <VentureCard
                  key={venture.id}
                  venture={venture}
                  onViewVenture={handleViewVenture}
                  isUserCreated={venture.user_id === user?.id}
                />
              ))}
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
