import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Bell, MessageCircle, Users, Heart, MessageSquare, UserPlus, Lightbulb, Filter, Search, Plus, CloudSun, LayoutDashboard } from 'lucide-react';
import { NotificationCard } from '@/components/dashboard/NotificationCard';
import { MessageCard } from '@/components/dashboard/MessageCard';
import { VentureCard } from '@/components/dashboard/VentureCard';
import { PitchdeckVentureCard } from '@/components/dashboard/PitchdeckVentureCard';
import { VentureCarousel } from '@/components/dashboard/VentureCarousel';
import { CreateVentureModal } from '@/components/dashboard/CreateVentureModal';
import { ConfessionModal } from '@/components/dashboard/ConfessionModal';
import { WeatherUpdateModal } from '@/components/dashboard/WeatherUpdateModal';
import { WeatherUpdateCard } from '@/components/dashboard/WeatherUpdateCard';
import { ModernWeatherCard } from '@/components/dashboard/ModernWeatherCard';
import { FilterSection } from '@/components/dashboard/FilterSection';

import { ScrollArea } from '@/components/ui/scroll-area';
import { useRealtimeUpdates } from '@/hooks/useRealtimeUpdates';
import { FounderLayout } from '@/layouts/FounderLayout';
import { useIsMobile } from '@/hooks/use-mobile';
import { MobileFounderDashboard } from '@/components/founder/MobileFounderDashboard';
import { ConnectionStatus } from '@/components/ui/connection-status';
import { SafeComponentWrapper } from '@/components/ui/safe-component-wrapper';
import { FirstTimeProfileModal } from '@/components/dashboard/FirstTimeProfileModal';
import { EnhancedConnectionCard } from '@/components/connections/EnhancedConnectionCard';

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
  user_id: string;
}

interface WeatherUpdate {
  id: string;
  venture_name: string;
  caption: string;
  weather_status: 'sunny' | 'cloudy' | 'stormy';
  goal_achievement_status?: string;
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

interface Connection {
  id: string;
  name: string;
  country: string;
  bio: string;
  role: 'Investor' | 'Co-Founder' | 'Founder';
  profileImage: string;
  ventureCount: number;
  connectionCount: number;
  userId: string;
  isConnected: boolean;
  connectionStatus: 'none' | 'pending' | 'accepted' | 'rejected';
}

const FounderDashboard: React.FC = () => {
  const { user } = useAuth();
  const isMobile = useIsMobile();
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
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [showProfileReminder, setShowProfileReminder] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [userVentures, setUserVentures] = useState<PitchdeckSlide[]>([]);
  const [connections, setConnections] = useState<Connection[]>([
    {
      id: '1',
      name: 'Sarah Chen',
      country: 'San Francisco, USA',
      bio: 'Passionate about sustainable tech and clean energy solutions. Looking to build impactful ventures.',
      role: 'Founder' as const,
      profileImage: '',
      ventureCount: 2,
      connectionCount: 45,
      userId: 'user-1',
      isConnected: false,
      connectionStatus: 'none' as const
    },
    {
      id: '2',
      name: 'Marcus Johnson',
      country: 'London, UK',
      bio: 'AI/ML engineer turned entrepreneur. Building the future of healthcare technology.',
      role: 'Co-Founder' as const,
      profileImage: '',
      ventureCount: 1,
      connectionCount: 32,
      userId: 'user-2',
      isConnected: true,
      connectionStatus: 'accepted' as const
    },
    {
      id: '3',
      name: 'Emily Rodriguez',
      country: 'Toronto, Canada',
      bio: 'Former Goldman Sachs analyst. Now investing in early-stage fintech startups.',
      role: 'Investor' as const,
      profileImage: '',
      ventureCount: 0,
      connectionCount: 78,
      userId: 'user-3',
      isConnected: false,
      connectionStatus: 'pending' as const
    }
  ]);
  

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

  const fetchUserVentures = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('pitchdeck_slides')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching user ventures:', error);
        return;
      }

      console.log('Fetched user ventures:', data?.length || 0);
      setUserVentures(data || []);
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

  const { isConnected } = useRealtimeUpdates({
    onPitchdeckUpdate: () => {
      fetchPitchdeckSlides();
      fetchUserVentures();
    },
    onConfessionUpdate: () => setConfessionRefreshTrigger(prev => prev + 1),
    onWeatherUpdate: fetchWeatherUpdates,
    onConnectionUpdate: () => {
      fetchPitchdeckSlides();
      fetchWeatherUpdates();
      fetchUserVentures();
      setConfessionRefreshTrigger(prev => prev + 1);
    }
  });

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user) return;

      try {
        // Fetch user profile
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

        // Check if user has completed profile progress circle
        const { data: progressData } = await supabase
          .from('founder_profileprogresscircle')
          .select('is_complete, startup_stage, quick_pitch, market_tested, funding_plans, equity_split_approach, open_to_multiple_cofounders, vesting_schedule_preference, values_and_dealbreakers, three_year_vision')
          .eq('user_id', user.id)
          .maybeSingle();

        // Check localStorage for permanent completion status
        const storedCompletion = localStorage.getItem(`founder_deepdive_complete_${user.id}`);
        
        // Profile is permanently complete if marked as complete OR if data exists with all required fields
        const hasAllRequiredFields = progressData && 
          progressData.startup_stage && 
          progressData.quick_pitch && 
          progressData.market_tested;
          
        if (progressData?.is_complete || storedCompletion === 'true' || hasAllRequiredFields) {
          setIsProfileComplete(true);
          // Ensure completion status is stored permanently
          localStorage.setItem(`founder_deepdive_complete_${user.id}`, 'true');
        } else {
          setIsProfileComplete(false);
          // Show modal for new users who haven't completed profile
          const hasVisitedBefore = localStorage.getItem(`visited_dashboard_${user.id}`);
          if (!hasVisitedBefore) {
            setShowProfileModal(true);
            localStorage.setItem(`visited_dashboard_${user.id}`, 'true');
          }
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
    fetchUserVentures();
  }, [user]);

  const handleSlideCreated = () => {
    fetchPitchdeckSlides();
    fetchUserVentures();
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

  const handleProfileComplete = () => {
    setIsProfileComplete(true);
    localStorage.setItem(`founder_deepdive_complete_${user?.id}`, 'true');
    setShowProfileReminder(false);
    setShowProfileModal(false);
  };

  const handleConnect = async (connectionId: string) => {
    // Simulate connection request
    setConnections(prev => 
      prev.map(conn => 
        conn.userId === connectionId 
          ? { ...conn, connectionStatus: 'pending' as const }
          : conn
      )
    );
  };


  const shouldShowVentures = activeFilters.length === 0 || activeFilters.includes('ventures') || activeFilters.includes('pitch-decks');
  const shouldShowConfessions = activeFilters.length === 0 || activeFilters.includes('confessions');
  const shouldShowWeatherUpdates = activeFilters.length === 0 || activeFilters.includes('weather-updates');

  // Use mobile layout on small screens
  if (isMobile) {
    return <MobileFounderDashboard />;
  }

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
    <FounderLayout onProfileComplete={handleProfileComplete}>
      <div className="p-6">
        {/* Connection Status */}
        {/* <div className="flex justify-end mb-4">
          <ConnectionStatus isConnected={isConnected} showText />
        </div> */}
        {/* Profile Completion Reminder */}
        {showProfileReminder && !isProfileComplete && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6 mb-8 animate-fade-in">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <span className="text-2xl">🎯</span>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Hi there! Please complete your profile to unlock your dashboard features.</h3>
                <p className="text-gray-600">Click the progress circle in the top right to get started!</p>
              </div>
              <Button 
                variant="outline"
                onClick={() => setShowProfileReminder(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                Dismiss
              </Button>
            </div>
          </div>
        )}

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

        {/* Main Action Cards - Always shown */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 animate-fade-in">
          <Card 
            className="bg-white border border-gray-100 shadow-lg transition-all duration-300 rounded-2xl hover:shadow-xl cursor-pointer group"
            onClick={() => setCreateVentureModalOpen(true)}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-xl transition-colors bg-blue-50 group-hover:bg-blue-100">
                  <Plus className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-gray-900">Create New Venture</h3>
                  <p className="text-sm text-gray-600">
                    Launch your innovative new venture
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="bg-white border border-gray-100 shadow-lg transition-all duration-300 rounded-2xl hover:shadow-xl cursor-pointer group"
            onClick={() => setWeatherUpdateModalOpen(true)}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-xl transition-colors bg-orange-500 group-hover:bg-orange-600">
                  <CloudSun className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-gray-900">Post Weather Report</h3>
                  <p className="text-sm text-gray-600">
                    Share progress insights
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="bg-white border border-gray-100 shadow-lg transition-all duration-300 rounded-2xl hover:shadow-xl cursor-pointer group"
            onClick={() => setConfessionModalOpen(true)}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-xl transition-colors bg-purple-500 group-hover:bg-purple-600">
                  <MessageSquare className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-gray-900">Share Confession</h3>
                  <p className="text-sm text-gray-600">
                    Share thoughts anonymously
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Previous conditional logic for showing cards would be here if needed */}
        <div className="hidden">
            <Card 
              className={`bg-white border border-gray-100 shadow-lg transition-all duration-300 rounded-2xl ${
                isProfileComplete 
                  ? 'hover:shadow-xl cursor-pointer group' 
                  : 'opacity-50 cursor-not-allowed'
              }`}
              onClick={isProfileComplete ? () => setConfessionModalOpen(true) : undefined}
            >
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-xl transition-colors ${
                    isProfileComplete 
                      ? 'bg-purple-500 group-hover:bg-purple-600' 
                      : 'bg-gray-100'
                  }`}>
                    <MessageSquare className={`h-5 w-5 ${
                      isProfileComplete ? 'text-white' : 'text-gray-400'
                    }`} />
                  </div>
                  <div>
                   <h3 className={`font-semibold mb-1 ${
                     isProfileComplete ? 'text-gray-900' : 'text-gray-500'
                   }`}>Share Confession</h3>
                   <p className={`text-sm ${
                     isProfileComplete ? 'text-gray-600' : 'text-gray-400'
                   }`}>
                     {isProfileComplete ? 'Honest reflections' : 'Complete profile to unlock'}
                   </p>
                   </div>
                   </div>
              </CardContent>
            </Card>
        </div>


        {/* Filter Section - Full Width Below Action Cards */}
        <div className="mb-8 animate-fade-in">
          <FilterSection onFilterChange={handleFilterChange} />
        </div>

        {/* Main Dashboard Layout with Fixed Connections Sidebar */}
        <div className="flex gap-6 relative">
          {/* Left Content Area - Scrollable */}
          <div className="flex-1" style={{ flexBasis: '70%' }}>
            <ScrollArea className="h-[calc(100vh-200px)]">
              <div className="pr-4">
                {/* User's Ventures Section */}
                {shouldShowVentures && pitchdeckSlides.length > 0 && (
                  <SafeComponentWrapper 
                    fallbackTitle="Ventures Section Error"
                    fallbackMessage="Unable to load ventures. Other sections should work normally."
                  >
                    <div className="mb-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
                      <h2 className="text-2xl font-bold text-gray-900 mb-6">
                        Your Network's Ventures
                      </h2>
                      
                      <div className="relative">
                        <div 
                          className="overflow-hidden rounded-2xl"
                          style={{ height: 'auto' }}
                        >
                          <VentureCarousel 
                            slides={pitchdeckSlides}
                            itemsPerSlide={3}
                            onSlideDeleted={fetchPitchdeckSlides}
                          />
                        </div>
                      </div>
                    </div>
                  </SafeComponentWrapper>
                )}

                {/* Connected Community Feed */}
                {shouldShowConfessions && (
                  <div className="mb-8 animate-fade-in" style={{ animationDelay: '400ms' }}>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Connected Community Feed</h2>
                    <MessageCard refreshTrigger={confessionRefreshTrigger} />
                  </div>
                )}

                {/* Network Weather Updates */}
                {shouldShowWeatherUpdates && weatherUpdates.length > 0 && (
                  <div className="mb-8 animate-fade-in" style={{ animationDelay: '600ms' }}>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                      Network Weather Updates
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
                              goalAchievementStatus={update.goal_achievement_status}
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
            </ScrollArea>
          </div>

          {/* Fixed Connections Section - Right Side */}
          <div className="fixed right-6 top-6 bottom-6 w-full z-10" style={{ flexBasis: '30%', maxWidth: '30%' }}>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 h-full flex flex-col">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900">Connections</h3>
              </div>
              <ScrollArea className="flex-1">
                <div className="p-6 space-y-4">
                  {connections.slice(0, 3).map((connection) => (
                    <div key={connection.id} className="h-auto">
                      <EnhancedConnectionCard
                        connection={connection}
                        onConnect={handleConnect}
                      />
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>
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

      <FirstTimeProfileModal
        isOpen={showProfileModal}
        onClose={() => {
          setShowProfileModal(false);
          handleProfileComplete();
        }}
      />
    </FounderLayout>
  );
};

export default FounderDashboard;
