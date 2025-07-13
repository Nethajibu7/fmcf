import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Bell, MessageCircle, Users, Heart, MessageSquare, UserPlus, Lightbulb, Filter, Search, Plus, CloudSun, LayoutDashboard, ChevronLeft, ChevronRight } from 'lucide-react';
import { NotificationCard } from '@/components/dashboard/NotificationCard';
import { MessageCard } from '@/components/dashboard/MessageCard';
import { VentureCard } from '@/components/dashboard/VentureCard';
import { PitchdeckVentureCard } from '@/components/dashboard/PitchdeckVentureCard';
import { CreateVentureModal } from '@/components/dashboard/CreateVentureModal';
import { ConfessionModal } from '@/components/dashboard/ConfessionModal';
import { WeatherUpdateModal } from '@/components/dashboard/WeatherUpdateModal';
import { WeatherUpdateCard } from '@/components/dashboard/WeatherUpdateCard';
import { ModernWeatherCard } from '@/components/dashboard/ModernWeatherCard';
import { FilterSection } from '@/components/dashboard/FilterSection';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useRealtimeUpdates } from '@/hooks/useRealtimeUpdates';
import { FounderLayout } from '@/layouts/FounderLayout';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselApi,
} from "@/components/ui/carousel"

interface UserProfile {
  full_name: string;
  email: string;
  phone_number?: string;
  role?: string;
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
  caption: string;
  weather_status: 'sunny' | 'cloudy' | 'stormy';
  created_at: string;
  user_id: string;
}

interface SearchResult {
  id: string;
  type: 'venture' | 'user' | 'confession';
  title: string;
  description?: string;
  venture_name?: string;
  full_name?: string;
  message?: string;
}

const FounderDashboard: React.FC = () => {
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [pitchdeckSlides, setPitchdeckSlides] = useState<PitchdeckSlide[]>([]);
  const [weatherUpdates, setWeatherUpdates] = useState<WeatherUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [profileProgress, setProfileProgress] = useState(65);
  const [createVentureModalOpen, setCreateVentureModalOpen] = useState(false);
  const [confessionModalOpen, setConfessionModalOpen] = useState(false);
  const [weatherUpdateModalOpen, setWeatherUpdateModalOpen] = useState(false);
  const [confessionRefreshTrigger, setConfessionRefreshTrigger] = useState(0);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [currentSlideGroup, setCurrentSlideGroup] = useState(0);

  const fetchPitchdeckSlides = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('pitchdeck_slides')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching pitchdeck slides:', error);
        return;
      }

      console.log('Fetched pitchdeck slides (including connected users):', data?.length || 0);
      setPitchdeckSlides(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchWeatherUpdates = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('venture_weather_updates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching weather updates:', error);
        return;
      }

      console.log('Fetched weather updates (including connected users):', data?.length || 0);
      const typedWeatherUpdates: WeatherUpdate[] = (data || []).map(update => ({
        ...update,
        weather_status: update.weather_status as 'sunny' | 'cloudy' | 'stormy',
        user_id: update.user_id
      }));

      setWeatherUpdates(typedWeatherUpdates);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useRealtimeUpdates({
    onPitchdeckUpdate: fetchPitchdeckSlides,
    onConfessionUpdate: () => setConfessionRefreshTrigger(prev => prev + 1),
    onWeatherUpdate: fetchWeatherUpdates,
    onConnectionUpdate: () => {
      fetchPitchdeckSlides();
      fetchWeatherUpdates();
      setConfessionRefreshTrigger(prev => prev + 1);
    }
  });

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('onboarding_data')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error fetching user profile:', error);
          return;
        }

        if (data) {
          setUserProfile(data);
          let completeness = 0;
          if (data.full_name) completeness += 25;
          if (data.email) completeness += 25;
          if (data.phone_number) completeness += 25;
          if (data.role) completeness += 25;
          setProfileProgress(completeness);
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
    fetchPitchdeckSlides();
    fetchWeatherUpdates();
  }, [user]);

  const handleSlideCreated = () => {
    fetchPitchdeckSlides();
  };

  const handleVentureCreated = () => {
    console.log('Venture created successfully');
  };

  const handleConfessionSubmitted = () => {
    setConfessionRefreshTrigger(prev => prev + 1);
  };

  const handleWeatherUpdatePosted = () => {
    fetchWeatherUpdates();
  };

  const handleSearchResults = (results: SearchResult[]) => {
    setSearchResults(results);
    setShowSearchResults(results.length > 0);
  };

  const handleFilterChange = (filters: string[]) => {
    setActiveFilters(filters);
  };

  const shouldShowVentures = activeFilters.length === 0 || activeFilters.includes('ventures') || activeFilters.includes('pitch-decks');
  const shouldShowConfessions = activeFilters.length === 0 || activeFilters.includes('confessions');
  const shouldShowWeatherUpdates = activeFilters.length === 0 || activeFilters.includes('weather-updates');

  const supportingDocuments = [
    {
      id: 1,
      title: "Business Plans",
      type: "PDF",
      thumbnail: "/api/placeholder/120/80",
      color: "from-blue-400 to-blue-600",
      description: "Strategic roadmaps"
    },
    {
      id: 2,
      title: "Financial Models",
      type: "XLSX",
      thumbnail: "/api/placeholder/120/80",
      color: "from-green-400 to-green-600",
      description: "Revenue projections"
    },
    {
      id: 3,
      title: "Market Research",
      type: "DOC",
      thumbnail: "/api/placeholder/120/80",
      color: "from-purple-400 to-purple-600",
      description: "Industry insights"
    }
  ];

  const handleDocumentClick = (docIndex: number) => {
    if (carouselApi) {
      const targetSlideGroup = docIndex;
      const slidesPerGroup = 3;
      const targetSlide = targetSlideGroup * slidesPerGroup;
      
      carouselApi.scrollTo(targetSlide);
      setCurrentSlideGroup(targetSlideGroup);
    }
  };

  useEffect(() => {
    if (!carouselApi) return;

    const onSelect = () => {
      const current = carouselApi.selectedScrollSnap();
      const newSlideGroup = Math.floor(current / 3);
      setCurrentSlideGroup(newSlideGroup);
    };

    carouselApi.on("select", onSelect);
    
    return () => {
      carouselApi.off("select", onSelect);
    };
  }, [carouselApi]);

  if (loading) {
    return (
      <FounderLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your founder dashboard...</p>
          </div>
        </div>
      </FounderLayout>
    );
  }

  const firstName = userProfile?.full_name?.split(' ')[0] || 'Founder';

  return (
    <FounderLayout>
      <div className="p-6">
        {showSearchResults && (
          <div className="mb-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Search Results ({searchResults.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {searchResults.map((result) => (
                <Card key={`${result.type}-${result.id}`} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{result.title}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        result.type === 'venture' ? 'bg-blue-100 text-blue-700' :
                        result.type === 'user' ? 'bg-green-100 text-green-700' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {result.type}
                      </span>
                    </div>
                    {result.description && (
                      <p className="text-sm text-gray-600">{result.description}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
            <Button 
              variant="ghost" 
              onClick={() => setShowSearchResults(false)}
              className="mt-4"
            >
              Hide Results
            </Button>
          </div>
        )}

        {/* Main Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 animate-fade-in">
          <Card 
            className="bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-2xl"
            onClick={() => setCreateVentureModalOpen(true)}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
                  <Plus className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Create New Venture</h3>
                  <p className="text-sm text-gray-600">Launch your innovative new venture</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-2xl"
            onClick={() => setWeatherUpdateModalOpen(true)}
          >
            <CardContent className="p-6 flex flex-col justify-center h-full">
              <div className="flex items-center space-x-3 mb-2">
                <div className="p-2 bg-orange-500 rounded-xl group-hover:bg-orange-600 transition-colors">
                  <CloudSun className="h-5 w-5 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">Post Weather Report</h3>
              </div>
              <p className="text-xs text-gray-600">Share progress insights</p>
            </CardContent>
          </Card>

          <Card 
            className="bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-2xl"
            onClick={() => setConfessionModalOpen(true)}
          >
            <CardContent className="p-6 flex flex-col justify-center h-full">
              <div className="flex items-center space-x-3 mb-2">
                <div className="p-2 bg-purple-500 rounded-xl group-hover:bg-purple-600 transition-colors">
                  <MessageSquare className="h-5 w-5 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">Share Confession</h3>
              </div>
              <p className="text-xs text-gray-600">Honest reflections</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter Section - Full Width Below Action Cards */}
        <div className="mb-8 animate-fade-in">
          <FilterSection onFilterChange={handleFilterChange} />
        </div>

        {shouldShowVentures && pitchdeckSlides.length > 0 && (
          <div className="mb-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Your Network's Ventures ({pitchdeckSlides.length})
            </h2>
            
            {/* Carousel Container */}
            <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl p-8 shadow-xl overflow-hidden">
              <Carousel 
                className="w-full"
                setApi={setCarouselApi}
                opts={{
                  align: "start",
                  loop: false,
                }}
              >
                <CarouselContent className="-ml-4">
                  {pitchdeckSlides.map((slide, index) => (
                    <CarouselItem key={slide.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                      <div className="animate-slide-in-left hover:scale-105 transition-all duration-300" style={{ animationDelay: `${index * 100}ms` }}>
                        <PitchdeckVentureCard
                          id={slide.id}
                          ventureName={slide.venture_name}
                          logoUrl={slide.logo_url}
                          category={slide.category}
                          description={slide.description}
                          marketShare={slide.market_share}
                          stage={slide.stage}
                          ask={slide.ask}
                          backgroundColor={slide.background_color}
                          createdAt={slide.created_at}
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </div>

            {/* Interactive Document Navigation Cards */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Navigate by Category</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {supportingDocuments.map((doc, index) => (
                  <div
                    key={doc.id}
                    onClick={() => handleDocumentClick(index)}
                    className={`group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden animate-bounce-in cursor-pointer transform hover:scale-105 ${
                      currentSlideGroup === index ? 'ring-2 ring-blue-500 shadow-blue-200' : ''
                    }`}
                    style={{ animationDelay: `${index * 150}ms` }}
                  >
                    <div className={`h-20 bg-gradient-to-r ${doc.color} relative overflow-hidden`}>
                      <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-white font-bold text-lg">{doc.type}</span>
                      </div>
                      {currentSlideGroup === index && (
                        <div className="absolute top-2 right-2 w-3 h-3 bg-white rounded-full animate-pulse"></div>
                      )}
                    </div>
                    <div className="p-4">
                      <h4 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                        {doc.title}
                      </h4>
                      <p className="text-sm text-gray-500 mt-1">{doc.description}</p>
                      <div className="mt-2 text-xs text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                        Click to view ventures →
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Active Indicator */}
              <div className="flex justify-center mt-6 space-x-2">
                {supportingDocuments.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => handleDocumentClick(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === currentSlideGroup 
                        ? 'bg-blue-500 w-8' 
                        : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {shouldShowConfessions && (
          <div className="mb-8 animate-fade-in" style={{ animationDelay: '400ms' }}>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Connected Community Feed</h2>
            <MessageCard refreshTrigger={confessionRefreshTrigger} />
          </div>
        )}

        {shouldShowWeatherUpdates && weatherUpdates.length > 0 && (
          <div className="mb-8 animate-fade-in" style={{ animationDelay: '600ms' }}>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Network Weather Updates ({weatherUpdates.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {weatherUpdates.map((update, index) => {
                const getWeatherIcon = (status: string) => {
                  switch (status) {
                    case 'sunny': return '☀️';
                    case 'cloudy': return '☁️';
                    case 'stormy': return '⛈️';
                    default: return '🌤️';
                  }
                };

                const getTemperature = (status: string) => {
                  switch (status) {
                    case 'sunny': return 28;
                    case 'cloudy': return 22;
                    case 'stormy': return 18;
                    default: return 25;
                  }
                };

                return (
                  <div key={update.id} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                    <ModernWeatherCard
                      userName={userProfile?.full_name || 'Founder'}
                      location={update.venture_name}
                      timestamp={new Date(update.created_at).toLocaleString()}
                      description={update.caption}
                      temperature={getTemperature(update.weather_status)}
                      humidity={Math.floor(Math.random() * 30) + 50}
                      windSpeed={Math.floor(Math.random() * 15) + 5}
                      weatherIcon={getWeatherIcon(update.weather_status)}
                      weatherStatus={update.weather_status}
                      userId={update.user_id}
                      onCelebrate={() => console.log('Celebrating weather update...')}
                      onConnect={() => console.log('Connecting with user...')}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <CreateVentureModal 
        open={createVentureModalOpen} 
        onOpenChange={setCreateVentureModalOpen} 
        onSlideCreated={handleSlideCreated}
        onVentureCreated={handleVentureCreated}
      />

      <WeatherUpdateModal
        open={weatherUpdateModalOpen}
        onOpenChange={setWeatherUpdateModalOpen}
        onUpdatePosted={handleWeatherUpdatePosted}
      />

      <ConfessionModal
        open={confessionModalOpen}
        onOpenChange={setConfessionModalOpen}
        onConfessionSubmitted={handleConfessionSubmitted}
      />
    </FounderLayout>
  );
};

export default FounderDashboard;
