import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Plus, Sun, Cloud, CloudLightning, Building2 } from 'lucide-react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { CreateVentureModal } from '@/components/dashboard/CreateVentureModal';

interface UserProfile {
  full_name: string;
}

interface PitchdeckSlide {
  id: string;
  venture_name: string;
  logo_url?: string;
  category: string;
  description?: string;
  market_share: string;
  stage: string;
  ask: string;
  background_color: string;
  created_at: string;
}

interface WeatherUpdate {
  id: string;
  venture_name: string;
  weather_status: 'sunny' | 'cloudy' | 'stormy';
}

const Ventures: React.FC = () => {
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [pitchdeckSlides, setPitchdeckSlides] = useState<PitchdeckSlide[]>([]);
  const [weatherUpdates, setWeatherUpdates] = useState<WeatherUpdate[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('most-relevant');
  const [statusFilters, setStatusFilters] = useState({
    'going-well': false,
    'facing-challenges': false,
    'uncertain': false
  });
  const [createVentureModalOpen, setCreateVentureModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // Fetch user profile
        const { data: profileData } = await supabase
          .from('onboarding_data')
          .select('full_name')
          .eq('user_id', user.id)
          .single();

        if (profileData) {
          setUserProfile(profileData);
        }

        // Fetch pitchdeck slides
        const { data: slidesData } = await supabase
          .from('pitchdeck_slides')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (slidesData) {
          setPitchdeckSlides(slidesData);
        }

        // Fetch weather updates
        const { data: weatherData } = await supabase
          .from('venture_weather_updates')
          .select('id, venture_name, weather_status')
          .eq('user_id', user.id);

        if (weatherData) {
          const typedWeatherUpdates: WeatherUpdate[] = weatherData.map(update => ({
            ...update,
            weather_status: update.weather_status as 'sunny' | 'cloudy' | 'stormy'
          }));
          setWeatherUpdates(typedWeatherUpdates);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const getVentureStatus = (ventureName: string) => {
    const weatherUpdate = weatherUpdates.find(w => w.venture_name === ventureName);
    return weatherUpdate?.weather_status || 'sunny';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sunny':
        return <Sun className="w-4 h-4 text-yellow-500" />;
      case 'cloudy':
        return <Cloud className="w-4 h-4 text-gray-500" />;
      case 'stormy':
        return <CloudLightning className="w-4 h-4 text-blue-500" />;
      default:
        return <Sun className="w-4 h-4 text-yellow-500" />;
    }
  };

  const handleViewVenture = (ventureId: string) => {
    window.location.href = `/ventures/${ventureId}`;
  };

  const filteredVentures = pitchdeckSlides.filter(venture => {
    const matchesSearch = venture.venture_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         venture.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (!matchesSearch) return false;

    const status = getVentureStatus(venture.venture_name);
    const statusFilterActive = Object.values(statusFilters).some(filter => filter);
    
    if (!statusFilterActive) return true;

    if (statusFilters['going-well'] && status === 'sunny') return true;
    if (statusFilters['facing-challenges'] && status === 'stormy') return true;
    if (statusFilters['uncertain'] && status === 'cloudy') return true;

    return false;
  });

  const firstName = userProfile?.full_name?.split(' ')[0] || 'Founder';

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
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Ventures</h1>
              <div className="mt-1">
                <p className="text-lg font-medium text-gray-900">{firstName}, Venture forward with courage.</p>
                <p className="text-sm text-gray-600">Dare. Do. Learn. Grow.</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">🔔</span>
              <span className="text-sm text-gray-500">📧</span>
            </div>
          </div>

          {/* Search and Create Button */}
          <div className="flex items-center justify-between">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search ventures"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>
            <Button
              onClick={() => setCreateVentureModalOpen(true)}
              className="ml-4 bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create a new venture</span>
            </Button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex">
          {/* Main Ventures Grid */}
          <div className="flex-1 p-6">
            {filteredVentures.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No ventures found</h3>
                <p className="text-gray-600 mb-4">
                  {pitchdeckSlides.length === 0 
                    ? "Create your first venture to get started!" 
                    : "Try adjusting your search or filters."}
                </p>
                {pitchdeckSlides.length === 0 && (
                  <Button
                    onClick={() => setCreateVentureModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Create a new venture
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                {filteredVentures.map((venture) => {
                  const status = getVentureStatus(venture.venture_name);
                  return (
                    <Card key={venture.id} className="border-0 shadow-md hover:shadow-lg transition-all duration-300 rounded-xl overflow-hidden">
                      <CardContent className="p-0">
                        {/* Venture Image/Logo */}
                        <div className="h-40 bg-gradient-to-br from-blue-500 to-purple-600 relative flex items-center justify-center">
                          {venture.logo_url ? (
                            <img 
                              src={venture.logo_url} 
                              alt={venture.venture_name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="text-center">
                              <div className="w-16 h-16 bg-green-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                                <span className="text-white text-xl font-bold">
                                  {venture.venture_name.substring(0, 2).toUpperCase()}
                                </span>
                              </div>
                              <div className="text-white font-semibold text-lg">
                                {venture.venture_name.split(' ').slice(0, 2).join(' ')}
                              </div>
                            </div>
                          )}
                          <div className="absolute top-3 right-3">
                            {getStatusIcon(status)}
                          </div>
                        </div>

                        {/* Venture Details */}
                        <div className="p-4">
                          <div className="mb-2">
                            <Badge variant="secondary" className="text-xs text-gray-600 bg-gray-100">
                              {venture.category}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-gray-900 mb-3">
                            {venture.venture_name}
                          </h3>
                          <Button 
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={() => handleViewVenture(venture.id)}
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

          {/* Right Filter Sidebar */}
          <div className="w-80 bg-white border-l border-gray-200 p-6">
            <div className="space-y-6">
              {/* Sort Dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🔽 FILTER
                </label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="most-relevant">Most Relevant</SelectItem>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="oldest">Oldest</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Status Filters */}
              <div>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="going-well"
                      checked={statusFilters['going-well']}
                      onCheckedChange={(checked) => 
                        setStatusFilters(prev => ({ ...prev, 'going-well': checked as boolean }))
                      }
                    />
                    <label htmlFor="going-well" className="flex items-center space-x-2 text-sm font-medium text-gray-700 cursor-pointer">
                      <Sun className="w-4 h-4 text-yellow-500" />
                      <span>Going well</span>
                    </label>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="facing-challenges"
                      checked={statusFilters['facing-challenges']}
                      onCheckedChange={(checked) => 
                        setStatusFilters(prev => ({ ...prev, 'facing-challenges': checked as boolean }))
                      }
                    />
                    <label htmlFor="facing-challenges" className="flex items-center space-x-2 text-sm font-medium text-gray-700 cursor-pointer">
                      <CloudLightning className="w-4 h-4 text-blue-500" />
                      <span>Facing challenges</span>
                    </label>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="uncertain"
                      checked={statusFilters['uncertain']}
                      onCheckedChange={(checked) => 
                        setStatusFilters(prev => ({ ...prev, 'uncertain': checked as boolean }))
                      }
                    />
                    <label htmlFor="uncertain" className="flex items-center space-x-2 text-sm font-medium text-gray-700 cursor-pointer">
                      <Cloud className="w-4 h-4 text-gray-500" />
                      <span>Uncertain</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Venture Modal */}
      <CreateVentureModal 
        open={createVentureModalOpen} 
        onOpenChange={setCreateVentureModalOpen} 
        onSlideCreated={() => {
          // Refresh pitchdeck slides after creation
          const fetchSlides = async () => {
            if (!user) return;
            const { data } = await supabase
              .from('pitchdeck_slides')
              .select('*')
              .eq('user_id', user.id)
              .order('created_at', { ascending: false });
            if (data) setPitchdeckSlides(data);
          };
          fetchSlides();
        }}
        onVentureCreated={() => {
          console.log('Venture created successfully');
        }}
      />
    </div>
  );
};

export default Ventures;
