import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CoFounderDashboardSidebar } from '@/components/dashboard/CoFounderDashboardSidebar';
import { CreateVentureModal } from '@/components/dashboard/CreateVentureModal';
import { Plus } from 'lucide-react';

interface WeatherStatus {
  status: 'sunny' | 'rainy' | 'cloudy';
  icon: string;
}

const CoFounderVentures: React.FC = () => {
  const [createModalOpen, setCreateModalOpen] = useState(false);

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
    // Modal closes automatically after venture creation
  };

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
        <div className="p-6">
          <div className="grid grid-cols-3 gap-6">
            {/* Create New Venture Card */}
            <Card 
              className="bg-blue-50 rounded-2xl content-center shadow-sm border-0 hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-dashed border-gray-200"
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
              </CardContent>
            </Card>

            {/* Mock Venture Cards (layout only, no real data) */}
            {mockVentures.map((venture, index) => {
              const weather = getWeatherStatus();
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
                        {venture.category}
                      </Badge>
                      
                      <h3 className="font-semibold text-gray-900 mb-4">
                        {venture.venture_name}
                      </h3>
                      
                      <Button 
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg py-3 font-medium"
                        disabled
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
      </div>
    </div>
  );
};

export default CoFounderVentures;