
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
import { ScrollArea } from '@/components/ui/scroll-area';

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

  const fetchPitchdeckSlides = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('pitchdeck_slides')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching pitchdeck slides:', error);
        return;
      }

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
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching weather updates:', error);
        return;
      }

      // Type assertion to ensure weather_status matches our expected union type
      const typedWeatherUpdates: WeatherUpdate[] = (data || []).map(update => ({
        ...update,
        weather_status: update.weather_status as 'sunny' | 'cloudy' | 'stormy'
      }));

      setWeatherUpdates(typedWeatherUpdates);
    } catch (error) {
      console.error('Error:', error);
    }
  };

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
          // Calculate profile completeness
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
        {/* Header Section - Fixed at top */}
        <header
          className="sticky top-0 z-10 bg-[#F7F5F6] border-b border-blue-50 px-6 py-4 mt-[25px] transition-all duration-300"
          style={{ borderRadius: '35px 35px 0px 0px' }}
        >
          <div className="flex items-center justify-between">
            {/* Search Bar */}
            <div className="flex-1 max-w-lg">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search venture/connections"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>

            {/* Welcome Message */}
            <div className="hidden md:block text-center mx-8">
              <h1 className="text-xl font-semibold text-gray-900">
                Hello, {firstName}! 👋
              </h1>
              <p className="text-sm text-gray-600">
                Welcome back and let's create something amazing today
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" className="relative">
                <MessageCircle className="h-5 w-5 text-gray-600" />
              </Button>
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-5 w-5 text-gray-600" />
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-6 bg-[#F7F5F6] space-y-8">
          {/* Four Action Cards Section */}
          <div className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Create New Venture Card */}
              <Card 
                className="bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-2xl transform hover:scale-105"
                onClick={() => setCreateVentureModalOpen(true)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
                      <Plus className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Create New Venture</h3>
                      <p className="text-sm text-gray-600">Launch your innovative idea</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Post Weather Report Card */}
              <Card 
                className="bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-2xl transform hover:scale-105"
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
                className="bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-2xl transform hover:scale-105"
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
                className="bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-2xl transform hover:scale-105"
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
          </div>

          {/* Filter Panel - Show/Hide based on state */}
          {showFilterPanel && (
            <div className="animate-fade-in transition-all duration-300">
              <FilterSection />
            </div>
          )}

          {/* PitchdeckVentureCard Section */}
          {pitchdeckSlides.length > 0 && (
            <div className="animate-fade-in [animation-delay:200ms]">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Ventures</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pitchdeckSlides.map((slide, index) => (
                  <div key={slide.id} className="animate-fade-in transition-all duration-300" style={{ animationDelay: `${index * 100}ms` }}>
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

          {/* MessageCard Section */}
          <div className="animate-fade-in [animation-delay:400ms] transition-all duration-300">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Community Feed</h2>
            </div>
            <MessageCard refreshTrigger={confessionRefreshTrigger} />
          </div>

          {/* ModernWeatherCard Section */}
          {weatherUpdates.length > 0 && (
            <div className="animate-fade-in [animation-delay:600ms] transition-all duration-300">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Weather Updates</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                    <div key={update.id} className="animate-fade-in transition-all duration-300" style={{ animationDelay: `${index * 100}ms` }}>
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
