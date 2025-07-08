
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Bell, MessageCircle, Users, Heart, MessageSquare, UserPlus, Lightbulb, Filter, Search } from 'lucide-react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { NotificationCard } from '@/components/dashboard/NotificationCard';
import { MessageCard } from '@/components/dashboard/MessageCard';
import { VentureCard } from '@/components/dashboard/VentureCard';
import { PitchdeckVentureCard } from '@/components/dashboard/PitchdeckVentureCard';
import { FilterSidebar } from '@/components/dashboard/FilterSidebar';
import { CreateVentureModal } from '@/components/dashboard/CreateVentureModal';
import { ConfessionModal } from '@/components/dashboard/ConfessionModal';
import { WeatherUpdateModal } from '@/components/dashboard/WeatherUpdateModal';
import { WeatherUpdateCard } from '@/components/dashboard/WeatherUpdateCard';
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
    <div className="min-h-screen bg-gray-50 flex">
      {/* Fixed Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      {/* Main Content Area - White Background */}
      <div className="flex-1 lg:ml-64 lg:mr-80 flex flex-col min-h-screen bg-white">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
          <DashboardHeader userName={firstName} />
        </div>

        {/* Scrollable Content */}
        <ScrollArea className="flex-1">
          <main className="p-4 md:p-6 pb-20 lg:pb-6">
            {/* Founder-specific Action Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
              <Card 
                className="border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group animate-fade-in"
                onClick={() => setCreateVentureModalOpen(true)}
              >
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-center space-x-3 md:space-x-4">
                    <div className="rounded-xl group-hover:transition-colors duration-200 group-hover:scale-105">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M12 8V16" stroke="url(#paint0_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M2.70089 10.2997C2.47684 10.5235 2.2991 10.7893 2.17783 11.0818C2.05656 11.3744 1.99414 11.688 1.99414 12.0047C1.99414 12.3214 2.05656 12.635 2.17783 12.9275C2.2991 13.2201 2.47684 13.4859 2.70089 13.7097L10.2909 21.2997C10.5147 21.5237 10.7805 21.7015 11.073 21.8227C11.3656 21.944 11.6792 22.0064 11.9959 22.0064C12.3126 22.0064 12.6262 21.944 12.9187 21.8227C13.2113 21.7015 13.4771 21.5237 13.7009 21.2997L21.2909 13.7097C21.5149 13.4859 21.6927 13.2201 21.8139 12.9275C21.9352 12.635 21.9976 12.3214 21.9976 12.0047C21.9976 11.688 21.9352 11.3744 21.8139 11.0818C21.6927 10.7893 21.5149 10.5235 21.2909 10.2997L13.7009 2.70968C13.4771 2.48562 13.2113 2.30788 12.9187 2.18662C12.6262 2.06535 12.3126 2.00293 11.9959 2.00293C11.6792 2.00293 11.3656 2.06535 11.073 2.18662C10.7805 2.30788 10.5147 2.48562 10.2909 2.70968L2.70089 10.2997Z" stroke="url(#paint1_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M8 12H16" stroke="url(#paint2_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <defs>
                          <linearGradient id="paint0_linear" x1="12" y1="12" x2="13" y2="12" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint1_linear" x1="1.99414" y1="12.0047" x2="21.9976" y2="12.0047" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint2_linear" x1="8" y1="12.5" x2="16" y2="12.5" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm md:text-base">Create a new venture</h3>
                      <p className="text-xs md:text-sm text-gray-600">Launch your innovative new venture</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group animate-fade-in [animation-delay:100ms]"
                onClick={() => setWeatherUpdateModalOpen(true)}
              >
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-center space-x-3 md:space-x-4">
                    <div className="rounded-xl group-hover:transition-colors duration-200 group-hover:scale-105">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M12 2V4" stroke="url(#paint0_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M4.92969 4.92969L6.33969 6.33969" stroke="url(#paint1_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M20 12H22" stroke="url(#paint2_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M19.0702 4.92969L17.6602 6.33969" stroke="url(#paint3_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M15.9465 12.6496C16.0696 11.9041 15.979 11.139 15.6852 10.4428C15.3914 9.74668 14.9065 9.14799 14.2865 8.71605C13.6665 8.28412 12.9369 8.03662 12.1821 8.0022C11.4273 7.96778 10.6782 8.14786 10.0215 8.52158" stroke="url(#paint4_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M3.00055 20.0001C2.55109 19.4002 2.24225 18.707 2.09688 17.9716C1.95151 17.2363 1.97334 16.4777 2.16073 15.7519C2.34813 15.0261 2.69631 14.3518 3.17951 13.7788C3.66271 13.2057 4.26857 12.7487 4.95226 12.4414C5.63595 12.1341 6.37998 11.9845 7.12931 12.0036C7.87864 12.0227 8.61408 12.21 9.28124 12.5517C9.9484 12.8934 10.5302 13.3807 10.9836 13.9776C11.437 14.5745 11.7504 15.2657 11.9005 16.0001H13.0006C13.609 15.9992 14.2033 16.1833 14.7047 16.5281C15.2061 16.8728 15.5908 17.3619 15.8077 17.9303C16.0247 18.4988 16.0637 19.1198 15.9195 19.7109C15.7754 20.302 15.4549 20.8353 15.0006 21.2401" stroke="url(#paint5_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M11 20V22" stroke="url(#paint6_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M7 19V21" stroke="url(#paint7_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <defs>
                          <linearGradient id="paint0_linear" x1="12" y1="3" x2="13" y2="3" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint1_linear" x1="4.92969" y1="5.63469" x2="6.33969" y2="5.63469" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint2_linear" x1="20" y1="12.5" x2="22" y2="12.5" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint3_linear" x1="17.6602" y1="5.63469" x2="19.0702" y2="5.63469" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint4_linear" x1="10.0215" y1="10.3238" x2="15.9999" y2="10.3238" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint5_linear" x1="2.00195" y1="16.621" x2="16.005" y2="16.621" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint6_linear" x1="11" y1="21" x2="12" y2="21" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint7_linear" x1="7" y1="20" x2="8" y2="20" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm md:text-base">Post venture weather update</h3>
                      <p className="text-xs md:text-sm text-gray-600">Update with latest progress insights</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group animate-fade-in [animation-delay:200ms]"
                onClick={() => setConfessionModalOpen(true)}
              >
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-center space-x-3 md:space-x-4">
                     <div className="rounded-xl group-hover:transition-colors duration-200 group-hover:scale-105">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M13.4 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V12.6" stroke="url(#paint0_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M2 6H6" stroke="url(#paint1_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M2 10H6" stroke="url(#paint2_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M2 14H6" stroke="url(#paint3_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M2 18H6" stroke="url(#paint4_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M21.379 5.62615C21.7773 5.22779 22.0011 4.68751 22.0011 4.12415C22.0011 3.56079 21.7773 3.0205 21.379 2.62215C20.9806 2.22379 20.4403 2 19.877 2C19.3136 2 18.7733 2.22379 18.375 2.62215L13.365 7.63415C13.1272 7.87177 12.9532 8.16548 12.859 8.48815L12.022 11.3581C11.9969 11.4442 11.9954 11.5354 12.0176 11.6222C12.0398 11.7091 12.085 11.7883 12.1484 11.8517C12.2118 11.9151 12.291 11.9603 12.3779 11.9825C12.4647 12.0048 12.5559 12.0032 12.642 11.9781L15.512 11.1411C15.8346 11.0469 16.1283 10.8729 16.366 10.6351L21.379 5.62615Z" stroke="url(#paint5_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <defs>
                          <linearGradient id="paint0_linear" x1="4" y1="12" x2="20" y2="12" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint1_linear" x1="2" y1="6.5" x2="6" y2="6.5" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint2_linear" x1="2" y1="10.5" x2="6" y2="10.5" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint3_linear" x1="2" y1="14.5" x2="6" y2="14.5" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint4_linear" x1="2" y1="18.5" x2="6" y2="18.5" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                          <linearGradient id="paint5_linear" x1="12.002" y1="6.99907" x2="22.0011" y2="6.99907" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#205CD3"/>
                            <stop offset="1" stopColor="#6734F3"/>
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm md:text-base">Share venture confession</h3>
                      <p className="text-xs md:text-sm text-gray-600">Reveal honest venture reflections</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Profile Completion Card */}
            <Card className="border-0 shadow-sm mb-6 md:mb-8 animate-fade-in [animation-delay:300ms]">
              <CardContent className="p-4 md:p-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center space-x-3 md:space-x-4">
                    <div className="relative">
                      <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                        <span className="text-white font-semibold text-sm md:text-lg">
                          {Math.round(profileProgress)}%
                        </span>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm md:text-base">Complete your founder profile</h3>
                      <p className="text-xs md:text-sm text-gray-600">Complete your profile to attract potential co-founders</p>
                    </div>
                  </div>
                  <div className="w-20 h-20 md:w-24 md:h-24 relative">
                    <svg className="w-20 h-20 md:w-24 md:h-24 transform -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        stroke="#e5e7eb"
                        strokeWidth="8"
                        fill="none"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        stroke="url(#gradient)"
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={`${profileProgress * 2.83} 283`}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                      />
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#3b82f6" />
                          <stop offset="100%" stopColor="#8b5cf6" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Filter Section - Mobile Only */}
            <div className="flex items-center justify-between mb-4 md:mb-6 lg:hidden">
              <div className="flex items-center space-x-4">
                <Button variant="outline" size="sm" className="flex items-center space-x-2">
                  <Filter className="h-4 w-4" />
                  <span>FILTER</span>
                </Button>
                <select className="text-sm border border-gray-300 rounded-md px-3 py-2 bg-white">
                  <option>Most Recent</option>
                  <option>Most Popular</option>
                  <option>Most Relevant</option>
                </select>
              </div>
            </div>

            {/* Weather Updates Section */}
            {weatherUpdates.length > 0 && (
              <div className="mb-6 md:mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Weather Updates</h2>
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

            {/* Pitchdeck Slides Grid */}
            {pitchdeckSlides.length > 0 && (
              <div className="mb-6 md:mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Venture Cards</h2>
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

            {/* Content Cards */}
            <div className="space-y-4 md:space-y-6">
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
        </ScrollArea>
      </div>

      {/* Fixed Right Filter Sidebar - Enhanced with #F7F5F6 Background */}
      <div className="hidden lg:block">
        <div className="fixed top-0 right-0 h-full w-80 bg-[#F7F5F6] border-l border-gray-200 shadow-sm z-20">
          <div className="pt-16">
            <FilterSidebar />
          </div>
        </div>
      </div>

      {/* Create Venture Modal */}
      <CreateVentureModal 
        open={createVentureModalOpen} 
        onOpenChange={setCreateVentureModalOpen} 
        onSlideCreated={handleSlideCreated}
        onVentureCreated={handleVentureCreated}
      />

      {/* Weather Update Modal */}
      <WeatherUpdateModal
        open={weatherUpdateModalOpen}
        onOpenChange={setWeatherUpdateModalOpen}
        onUpdatePosted={handleWeatherUpdatePosted}
      />

      {/* Confession Modal */}
      <ConfessionModal
        open={confessionModalOpen}
        onOpenChange={setConfessionModalOpen}
        onConfessionSubmitted={handleConfessionSubmitted}
      />
    </div>
  );
};

export default FounderDashboard;
