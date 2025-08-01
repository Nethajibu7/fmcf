import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { VenturesLayout } from '@/layouts/VenturesLayout';
import { CreateVentureModal } from '@/components/dashboard/CreateVentureModal';
import { ConnectionsFilters } from '@/components/connections/ConnectionsFilters';
import { DetailedVentureView } from '@/components/venture/DetailedVentureView';
import { Plus, Lightbulb } from 'lucide-react';

interface Venture {
  id: string;
  venture_name: string;
  industry?: string;
  target_market?: string;
  funding_stage?: string;
  created_at: string;
}

interface WeatherStatus {
  status: 'sunny' | 'rainy' | 'cloudy';
  icon: string;
}

const VenturesDashboard: React.FC = () => {
  const { user } = useAuth();
  const [ventures, setVentures] = useState<Venture[]>([]);
  const [loading, setLoading] = useState(true);
  const [weatherFilter, setWeatherFilter] = useState<'all' | 'recent' | 'requested' | 'recommended'>('all');
  const [sortBy, setSortBy] = useState('Most Relevant');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedVenture, setSelectedVenture] = useState<any>(null);
  const [showDetailedView, setShowDetailedView] = useState(false);

  useEffect(() => {
    const fetchVentures = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('ventures')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching ventures:', error);
        } else {
          setVentures(data || []);
        }
      } catch (error) {
        console.error('Error fetching ventures:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVentures();
  }, [user]);

  const getWeatherStatus = (ventureId: string): WeatherStatus => {
    // Mock weather status for demonstration
    const statuses: WeatherStatus[] = [
      { status: 'sunny', icon: '🌞' },
      { status: 'rainy', icon: '🌧️' },
      { status: 'cloudy', icon: '☁️' }
    ];
    return statuses[Math.floor(Math.random() * statuses.length)];
  };

  const handleViewVenture = (venture: any) => {
    setSelectedVenture(venture);
    setShowDetailedView(true);
  };

  const handleBackToVentures = () => {
    setShowDetailedView(false);
    setSelectedVenture(null);
  };

  const handleCreateVenture = () => {
    setCreateModalOpen(true);
  };

  const handleVentureCreated = () => {
    // Refresh the ventures list after creating a new one
    if (user) {
      const fetchVentures = async () => {
        try {
          const { data, error } = await supabase
            .from('ventures')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

          if (error) {
            console.error('Error fetching ventures:', error);
          } else {
            setVentures(data || []);
          }
        } catch (error) {
          console.error('Error fetching ventures:', error);
        }
      };
      fetchVentures();
    }
  };

  const mockVentures = [
    {
      id: '1',
      venture_name: 'Toronto Experimental Launch',
      category: 'Agritech',
      description: 'Smart farming solutions',
      logo_url: null,
      stage: 'Series A',
      created_at: new Date().toISOString()
    },
    {
      id: '2',
      venture_name: 'Toronto Experimental Launch',
      category: 'Agritech',
      description: 'Agricultural innovation',
      logo_url: null,
      stage: 'Seed',
      created_at: new Date().toISOString()
    },
    {
      id: '3',
      venture_name: 'Toronto Experimental Launch',
      category: 'Agritech',
      description: 'Farm technology platform',
      logo_url: null,
      stage: 'Series A',
      created_at: new Date().toISOString()
    },
    {
      id: '4',
      venture_name: 'Toronto Experimental Launch',
      category: 'Agritech',
      description: 'Sustainable agriculture',
      logo_url: null,
      stage: 'Pre-seed',
      created_at: new Date().toISOString()
    }
  ];

  const displayVentures = ventures.length > 0 ? ventures : mockVentures;

  if (loading) {
    return (
      <VenturesLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading ventures...</p>
          </div>
        </div>
      </VenturesLayout>
    );
  }

  if (showDetailedView && selectedVenture) {
    return <DetailedVentureView venture={selectedVenture} onBack={handleBackToVentures} />;
  }

  return (
    <VenturesLayout>
      <div className="p-6">
        {/* Filters Section */}
        <ConnectionsFilters 
          activeFilter={weatherFilter} 
          onFilterChange={setWeatherFilter}
        />
        <div className="grid grid-cols-3 gap-6">
          {/* Create New Venture Card */}
          <Card 
            className="bg-blue-50 rounded-2xl content-center shadow-sm border-0 hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-dashed border-gray-200 "
            onClick={handleCreateVenture}
          >
            <CardContent className="p-0">
              <div className="h-32 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 rounded-t-2xl group-hover:from-blue-100 transition-all duration-300">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-600 transition-colors duration-300">
                    <Plus className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-blue-600 font-semibold group-hover:text-blue-700 transition-colors duration-300">Create New Venture</p>
                </div>
              </div>
              
              {/* <div className="p-6">
                <div className="flex items-center justify-center">
                  <div className="flex items-center space-x-2 text-gray-500 group-hover:text-blue-600 transition-colors duration-300">
                    <Lightbulb className="h-4 w-4" />
                    <span className="text-sm">Launch your innovative idea</span>
                  </div>
                </div>
              </div> */}
            </CardContent>
          </Card>

          {/* Existing Venture Cards */}
          {displayVentures.map((venture, index) => {
            const weather = getWeatherStatus(venture.id);
            return (
              <Card key={venture.id} className="bg-white rounded-2xl shadow-sm border-0 hover:shadow-lg transition-all duration-300">
                <CardContent className="p-0">
                  {/* Card Header with Logo */}
                  <div className="relative bg-black rounded-t-2xl p-6 h-32 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-blue-400 text-2xl font-bold mb-2">Agroptima</div>
                      <div className="flex items-center justify-center">
                        <div className="w-12 h-1 bg-yellow-400 rounded"></div>
                      </div>
                    </div>
                    {/* Weather Status Icon */}
                    <div className="absolute top-4 right-4 bg-white rounded-full p-2">
                      <span className="text-lg">{weather.icon}</span>
                    </div>
                  </div>
                  
                  {/* Card Content */}
                  <div className="p-6">
                    <Badge className="bg-gray-100 text-gray-600 text-sm px-3 py-1 mb-3 border-0">
                      {venture.industry || 'Technology'}
                    </Badge>
                    
                    <h3 className="font-semibold text-gray-900 mb-4">
                      {venture.venture_name}
                    </h3>
                    
                    <Button 
                      onClick={() => handleViewVenture(venture)}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg py-3 font-medium"
                    >
                      View Venture
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Create Venture Modal */}
      <CreateVentureModal 
        open={createModalOpen} 
        onOpenChange={setCreateModalOpen}
        onVentureCreated={handleVentureCreated}
      />
    </VenturesLayout>
  );
};

export default VenturesDashboard;
