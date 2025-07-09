import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Bell, MessageCircle, Users, Heart, MessageSquare, UserPlus, Lightbulb, Filter, Search, Plus } from 'lucide-react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { NotificationCard } from '@/components/dashboard/NotificationCard';
import { MessageCard } from '@/components/dashboard/MessageCard';
import { VentureCard } from '@/components/dashboard/VentureCard';
import { PitchdeckVentureCard } from '@/components/dashboard/PitchdeckVentureCard';
import { CreateVentureModal } from '@/components/dashboard/CreateVentureModal';
import { ConfessionModal } from '@/components/dashboard/ConfessionModal';
import { WeatherUpdateModal } from '@/components/dashboard/WeatherUpdateModal';
import { WeatherUpdateCard } from '@/components/dashboard/WeatherUpdateCard';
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
    // You can add logic here to fetch and display ventures if needed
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
        {/* Header */}
        <header className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 shadow-sm">
          <div className="flex items-center justify-between">
            {/* Search Bar */}
            <div className="flex-1 max-w-lg">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search venture/connections"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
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
        <main className="p-6">
          {/* Action Cards Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card 
              className="bg-white border border-gray-100 hover:shadow-lg transition-all duration-300 cursor-pointer group rounded-2xl"
              onClick={() => setCreateVentureModalOpen(true)}
            >
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
                    <Plus className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Create a new venture</h3>
                    <p className="text-sm text-gray-600">Launch your innovative new venture</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card 
              className="bg-white border border-gray-100 hover:shadow-lg transition-all duration-300 cursor-pointer group rounded-2xl"
              onClick={() => setWeatherUpdateModalOpen(true)}
            >
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-purple-50 rounded-xl group-hover:bg-purple-100 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-purple-600">
                      <path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M6.34 17.66l-1.41 1.41M2 12H0M17.66 17.66l1.41 1.41M12 20v2"/>
                      <circle cx="12" cy="12" r="5"/>
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Post venture weather update</h3>
                    <p className="text-sm text-gray-600">Update with latest progress insights</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card 
              className="bg-white border border-gray-100 hover:shadow-lg transition-all duration-300 cursor-pointer group rounded-2xl"
              onClick={() => setConfessionModalOpen(true)}
            >
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-green-50 rounded-xl group-hover:bg-green-100 transition-colors">
                    <MessageSquare className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Share venture confession</h3>
                    <p className="text-sm text-gray-600">Reveal honest venture reflections</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filter Section - Placed directly below action cards */}
          <FilterSection />

          {/* Venture Cards Section */}
          {pitchdeckSlides.length > 0 && (
            <div className="mb-8">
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

          {/* Weather Updates Section */}
          {weatherUpdates.length > 0 && (
            <div className="mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {weatherUpdates.map((update, index) => (
                  <div key={update.id} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                    <WeatherUpdateCard
                      id={update.id}
                      ventureName={update.venture_name}
                      caption={update.caption}
                      weatherStatus={update.weather_status}
                      createdAt={update.created_at}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Feed Section */}
          <div className="space-y-6">
            <Card className="bg-white border border-gray-100 rounded-2xl shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-gray-100 text-gray-600 font-medium">
                      JS
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold text-gray-900">John Stuart</h3>
                    </div>
                    <p className="text-gray-700 leading-relaxed mb-4">
                      What is the meaning of life? Perhaps it's a question that surfaces when hard 
                      lessons are learned the hard way. Like building a beautifully designed app, 
                      packed with features, only to realize after 18 months of development and 
                      $200K in funding that no one really needed it. The market was never 
                      validated, and in the end, only 500 users signed up—because people were 
                      already content with the existing solutions.
                    </p>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center space-x-4">
                        <button className="flex items-center space-x-1 hover:text-red-500 transition-colors">
                          <Heart className="h-4 w-4" />
                          <span>132 Hugs</span>
                        </button>
                        <button className="flex items-center space-x-1 hover:text-blue-500 transition-colors">
                          <MessageCircle className="h-4 w-4" />
                          <span>8 Comments</span>
                        </button>
                      </div>
                      <button className="text-blue-600 hover:text-blue-700 font-medium">
                        View More
                      </button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="animate-fade-in [animation-delay:400ms]">
              <NotificationCard />
            </div>
            <div className="animate-fade-in [animation-delay:500ms]">
              <MessageCard refreshTrigger={confessionRefreshTrigger} />
            </div>
            <div className="animate-fade-in [animation-delay:600ms]">
              <VentureCard />
            </div>
          </div>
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
