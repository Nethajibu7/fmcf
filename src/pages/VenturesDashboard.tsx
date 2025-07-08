import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Bell, Mail, Plus, Filter, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Venture {
  id: string;
  venture_name: string;
  category: string;
  description: string;
  logo_url?: string;
  stage: string;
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
  const [weatherFilter, setWeatherFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState('Most Relevant');

  useEffect(() => {
    const fetchVentures = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('pitchdeck_slides')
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

  const handleViewVenture = (ventureId: string) => {
    window.location.href = `/ventures/${ventureId}`;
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading ventures...</p>
        </div>
      </div>
    );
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
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Search Bar */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search ventures"
                  className="pl-10 pr-4 py-2 w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                />
              </div>
            </div>

            {/* Welcome Message */}
            <div className="flex-1 text-center mx-8">
              <h2 className="text-xl font-semibold text-gray-900">
                Max, Venture forward with courage.
              </h2>
              <p className="text-sm text-gray-600">
                Dare. Do. Learn. Grow.
              </p>
            </div>

            {/* Notification Icons */}
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon" className="relative">
                <Mail className="h-5 w-5 text-gray-600" />
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-blue-500 rounded-full"></span>
              </Button>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5 text-gray-600" />
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-blue-500 rounded-full"></span>
              </Button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex">
          {/* Main Ventures Grid */}
          <div className="flex-1 p-6">
            <div className="grid grid-cols-2 gap-6">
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
                          {venture.category}
                        </Badge>
                        
                        <h3 className="font-semibold text-gray-900 mb-4">
                          {venture.venture_name}
                        </h3>
                        
                        <Button 
                          onClick={() => handleViewVenture(venture.id)}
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

          {/* Right Sidebar */}
          <div className="w-80 p-6 space-y-6">
            {/* Create New Venture */}
            <Card className="bg-white rounded-2xl shadow-sm border-0">
              <CardContent className="p-6">
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 font-medium flex items-center justify-center space-x-2">
                  <Plus className="w-4 h-4" />
                  <span>Create a new venture</span>
                </Button>
                <p className="text-sm text-gray-500 mt-2 text-center">
                  Launch your innovative new venture
                </p>
              </CardContent>
            </Card>

            {/* Filter Section */}
            <Card className="bg-white rounded-2xl shadow-sm border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Filter className="w-4 h-4 text-gray-600" />
                    <span className="font-medium text-gray-900">FILTER</span>
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="text-sm text-gray-600 border-gray-300">
                        {sortBy}
                        <ChevronDown className="w-4 h-4 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setSortBy('Most Relevant')}>
                        Most Relevant
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setSortBy('Newest')}>
                        Newest
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setSortBy('Oldest')}>
                        Oldest
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Weather Status Filters */}
                <div className="space-y-3">
                  <Button
                    variant={weatherFilter === 'sunny' ? 'default' : 'ghost'}
                    className="w-full justify-start text-gray-700 hover:bg-gray-50"
                    onClick={() => setWeatherFilter(weatherFilter === 'sunny' ? 'all' : 'sunny')}
                  >
                    <span className="mr-3">🌞</span>
                    Going well
                  </Button>
                  
                  <Button
                    variant={weatherFilter === 'rainy' ? 'default' : 'ghost'}
                    className="w-full justify-start text-gray-700 hover:bg-gray-50"
                    onClick={() => setWeatherFilter(weatherFilter === 'rainy' ? 'all' : 'rainy')}
                  >
                    <span className="mr-3">🌧️</span>
                    Facing challenges
                  </Button>
                  
                  <Button
                    variant={weatherFilter === 'cloudy' ? 'default' : 'ghost'}
                    className="w-full justify-start text-gray-700 hover:bg-gray-50"
                    onClick={() => setWeatherFilter(weatherFilter === 'cloudy' ? 'all' : 'cloudy')}
                  >
                    <span className="mr-3">☁️</span>
                    Uncertain
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VenturesDashboard;
