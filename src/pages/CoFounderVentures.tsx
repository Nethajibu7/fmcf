import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CoFounderDashboardSidebar } from '@/components/dashboard/CoFounderDashboardSidebar';
import { CreateVentureModal } from '@/components/dashboard/CreateVentureModal';
import { CoFounderHeader } from '@/components/cofounder';
import { VenturesTabs } from '@/components/venture/VenturesTabs';
import { Plus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { slugify } from '@/utils/slugify';

interface WeatherStatus {
  status: 'sunny' | 'rainy' | 'cloudy';
  icon: string;
}

const CoFounderVentures: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [ventures, setVentures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'my-ventures' | 'requested' | 'recommended'>('all');

  const getWeatherStatus = (): WeatherStatus => {
    // Mock weather status for demonstration
    const statuses: WeatherStatus[] = [
      { status: 'sunny', icon: '🌞' },
      { status: 'rainy', icon: '🌧️' },
      { status: 'cloudy', icon: '☁️' }
    ];
    return statuses[Math.floor(Math.random() * statuses.length)];
  };

  const handleCreateVenture = () => {
    setCreateModalOpen(true);
  };

  const handleVentureCreated = () => {
    // Refresh ventures after creation
    fetchVentures();
  };

  const handleViewVenture = (venture: any) => {
    navigate(`/cofounder-view-ventures/${venture.id}`);
  };

  const fetchVentures = async () => {
    if (!user) return;

    try {
      // First get all ventures
      const { data: venturesData, error: venturesError } = await supabase
        .from('ventures')
        .select('*')
        .order('created_at', { ascending: false });

      if (venturesError) {
        console.error('Error fetching ventures:', venturesError);
        return;
      }

      // Then get the latest weather status for each venture
      const venturesWithWeather = await Promise.all(
        (venturesData || []).map(async (venture) => {
          const { data: weatherData } = await supabase
            .from('venture_weather_updates')
            .select('weather_status')
            .eq('venture_name', venture.venture_name)
            .order('created_at', { ascending: false })
            .limit(1);

          return {
            ...venture,
            weather_status: weatherData?.[0]?.weather_status || null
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
        .select('*')
        .or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`);

      if (error) {
        console.error('Error fetching connections:', error);
      } else {
        setConnections(data || []);
      }
    } catch (error) {
      console.error('Error fetching connections:', error);
    }
  };

  const [connections, setConnections] = useState<any[]>([]);
  const [filteredVentures, setFilteredVentures] = useState<any[]>([]);

  useEffect(() => {
    fetchVentures();
    fetchConnections();
    fetchVentureRequests();
  }, [user]);

  const [ventureRequests, setVentureRequests] = useState<any[]>([]);

  // Fetch venture requests
  const fetchVentureRequests = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('venture_requests')
        .select('*')
        .eq('requester_id', user.id);

      if (error) {
        console.error('Error fetching venture requests:', error);
      } else {
        setVentureRequests(data || []);
      }
    } catch (error) {
      console.error('Error fetching venture requests:', error);
    }
  };

  // Filter ventures based on active tab
  useEffect(() => {
    if (!user) {
      setFilteredVentures([]);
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
        // Show ventures where I have sent a venture request (connection waiting)
        const requestedVentureIds = ventureRequests
          .filter(req => req.status === 'pending')
          .map(req => req.venture_id);
        filtered = ventures.filter(venture => 
          requestedVentureIds.includes(venture.id)
        );
        break;
      case 'recommended':
        // Show ventures recommended for me (not my own, not connected users)
        const connectedUserIds = connections.map(conn => 
          conn.requester_id === user.id ? conn.recipient_id : conn.requester_id
        );
        const requestedVentureOwnerIds = ventureRequests.map(req => req.venture_owner_id);
        filtered = ventures.filter(venture => 
          venture.user_id !== user.id && 
          !connectedUserIds.includes(venture.user_id) &&
          !requestedVentureOwnerIds.includes(venture.user_id)
        );
        break;
    }

    setFilteredVentures(filtered);
  }, [activeFilter, ventures, connections, ventureRequests, user]);

  // Mock empty ventures for layout (no actual data will be shown)
  const mockVentures = [
    {
      id: '1',
      venture_name: 'Toronto Experimental Launch',
      category: 'Agritech',
      description: 'Smart farming solutions',
      stage: 'Series A',
    },
    {
      id: '2',
      venture_name: 'Toronto Experimental Launch', 
      category: 'Agritech',
      description: 'Agricultural innovation',
      stage: 'Seed',
    },
    {
      id: '3',
      venture_name: 'Toronto Experimental Launch',
      category: 'Agritech', 
      description: 'Farm technology platform',
      stage: 'Series A',
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
          <CoFounderDashboardSidebar />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        <CoFounderHeader />
        <div className="p-6">
         {/* Filters Section */}
           <VenturesTabs 
             activeTab={activeFilter} 
             onTabChange={setActiveFilter}
             hideFilter={true}
           />
          {loading ? (
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading ventures...</p>
              </div>
            </div>
           ) : filteredVentures.length === 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {/* Create New Venture Card - Single card when no ventures for My Ventures tab */}
              {activeFilter === 'my-ventures' ? (
                <Card 
                  className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-sm border-0 hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-dashed border-blue-200 max-w-md mx-auto"
                  onClick={handleCreateVenture}
                >
                  <CardContent className="p-12 text-center" style={{ backgroundColor: '#205CD3', color: 'white' }}>
                    <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-600 transition-colors duration-300">
                      <Plus className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">Create Your First Venture</h3>
                    <p className="text-white opacity-90 mb-4">Start building your venture portfolio by creating your first pitch deck slide.</p>
                    <div className="text-white font-semibold transition-colors duration-300">
                      Get Started →
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="text-center py-12">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {activeFilter === 'requested' && 'No Requested Ventures'}
                    {activeFilter === 'recommended' && 'No Recommended Ventures'}
                    {activeFilter === 'all' && 'No Ventures Available'}
                  </h3>
                  <p className="text-gray-600">
                    {activeFilter === 'requested' && 'You haven\'t requested to join any ventures yet.'}
                    {activeFilter === 'recommended' && 'No new ventures to recommend at this time.'}
                    {activeFilter === 'all' && 'No ventures are currently available.'}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Create New Venture Card - Show for all tabs */}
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

              {/* Filtered Venture Cards */}
              {filteredVentures.map((venture) => {
                const isUserCreated = user && venture.user_id === user.id;
                
                return (
                  <Card key={venture.id} className="bg-white rounded-2xl shadow-sm border-0 hover:shadow-lg transition-all duration-300 overflow-hidden">
                    <CardContent className="p-0">
                      {/* Card Header with Logo - Dark Background matching image */}
                      <div className="relative w-full h-[8rem] flex items-center justify-center overflow-hidden bg-[#000]">
                        {venture.image_url && (
                          <img 
                            src={venture.image_url} 
                            alt={venture.venture_name}
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        )}
                        <div className="text-center">
                          {/* Logo or placeholder - circular design */}
                          <div className="w-16 h-16 backdrop-blur-sm !h-full !w-full !rounded-none flex items-center justify-center mx-auto mb-2 overflow-hidden">
                            {venture.logo_url ? (
                              <img 
                                src={venture.logo_url} 
                                alt={venture.venture_name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-white text-xl font-bold">
                                {venture.venture_name.charAt(0)}
                              </span>
                            )}
                          </div>
                        </div>
                        {/* Weather icon in corner like the image */}
                        <div className="absolute bottom-2 right-2 w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                          <span className="text-blue-500 text-sm">🌧️</span>
                        </div>
                      </div>
                      
                      {/* Card Content */}
                      <div className="p-6 !text-white" style={{ backgroundColor: isUserCreated ? '#205CD3' : undefined }}> 
                        {/* Industry Badge */}
                        {venture.industry && (
                          <div className="mb-3">
                            <span className="text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                              {venture.industry}
                            </span>
                          </div>
                        )}
                        
                        {/* Venture Name */}
                          <h3 className={`font-bold text-xl mb-2 line-clamp-2 ${isUserCreated ? 'text-white' : 'text-black'}`}>
                          {venture.venture_name}
                        </h3>
                      
                      {/* View Venture Button */}
                      <Button 
                        onClick={() => handleViewVenture(venture)}
                        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl py-3 font-medium transition-all duration-200"
                      >
                        View Venture
                      </Button>
                     </div>
                   </CardContent>
                 </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Create Venture Modal */}
        <CreateVentureModal 
          open={createModalOpen} 
          onOpenChange={setCreateModalOpen}
          onVentureCreated={handleVentureCreated}
        />
      </div>
    </div>
  );
};

export default CoFounderVentures;