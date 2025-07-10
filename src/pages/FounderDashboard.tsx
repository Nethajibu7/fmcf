import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Bell, MessageCircle, Users, Heart, MessageSquare, UserPlus, Lightbulb, Filter, Search, Plus, CloudSun, LayoutDashboard } from 'lucide-react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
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
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useRealtimeUpdates } from '@/hooks/useRealtimeUpdates';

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
        weather_status: update.weather_status as 'sunny' | 'cloudy' | 'stormy'
      }));

      setWeatherUpdates(typedWeatherUpdates);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  // Setup real-time updates
  useRealtimeUpdates({
    onPitchdeckUpdate: fetchPitchdeckSlides,
    onConfessionUpdate: () => setConfessionRefreshTrigger(prev => prev + 1),
    onWeatherUpdate: fetchWeatherUpdates,
    onConnectionUpdate: () => {
      // Refresh all data when connections change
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your founder dashboard...</p>
        </div>
      </div>
    );
  }

  const firstName = userProfile?.full_name?.split(' ')[0] || 'Founder';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Fixed Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100 shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="lg:ml-64 min-h-screen">
        {/* Enhanced Header Section */}
        <DashboardHeader 
          userName={firstName}
          onSearchResults={handleSearchResults}
        />

        {/* Search Results Section */}
        {showSearchResults && (
          <div className="p-6 bg-white border-b border-gray-200">
            <div className="max-w-6xl mx-auto">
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
          </div>
        )}

        {/* Main Content */}
        <main className="p-6 bg-[#F7F5F6]">
          {/* Four Action Cards Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 animate-fade-in">
            {/* Create New Venture Card */}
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

            {/* Post Weather Report Card */}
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

            {/* Share Venture Confession Card */}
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

            {/* Filter Card */}
            <Card 
              className="bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-2xl"
              onClick={() => setShowFilterPanel(!showFilterPanel)}
            >
              <CardContent className="p-6 flex flex-col justify-center h-full">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-gray-500 rounded-xl group-hover:bg-gray-600 transition-colors">
                    <Filter className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm">Filter</h3>
                </div>
                <p className="text-xs text-gray-600">Refine your view</p>
              </CardContent>
            </Card>
          </div>

          {/* Filter Panel */}
          {showFilterPanel && (
            <div className="mb-8 animate-fade-in">
              <FilterSection />
            </div>
          )}

          {/* PitchdeckVentureCard Section - Now includes connected users' ventures */}
          {pitchdeckSlides.length > 0 && (
            <div className="mb-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Your Network's Ventures ({pitchdeckSlides.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pitchdeckSlides.map((slide, index) => (
                  <div key={slide.id} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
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
                ))}
              </div>
            </div>
          )}

          {/* MessageCard Section - Now includes connected users' confessions */}
          <div className="mb-8 animate-fade-in" style={{ animationDelay: '400ms' }}>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Connected Community Feed</h2>
            <MessageCard refreshTrigger={confessionRefreshTrigger} />
          </div>

          {/* ModernWeatherCard Section - Now includes connected users' weather updates */}
          {weatherUpdates.length > 0 && (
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
                        userId={user?.id}
                        onCelebrate={() => console.log('Celebrating weather update...')}
                        onConnect={() => console.log('Connecting with user...')}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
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
    </div>
  );
};

export default FounderDashboard;
