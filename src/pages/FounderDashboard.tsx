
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
import { FilterSidebar } from '@/components/dashboard/FilterSidebar';
import { ScrollArea } from '@/components/ui/scroll-area';

interface UserProfile {
  full_name: string;
  email: string;
  phone_number?: string;
  role?: string;
}

const FounderDashboard: React.FC = () => {
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileProgress, setProfileProgress] = useState(65);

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
  }, [user]);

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

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-64 lg:mr-64 flex flex-col min-h-screen">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
          <DashboardHeader userName={firstName} />
        </div>

        {/* Scrollable Content */}
        <ScrollArea className="flex-1">
          <main className="p-4 md:p-6 pb-20 lg:pb-6">
            {/* Founder-specific Action Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
              <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group animate-fade-in">
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-center space-x-3 md:space-x-4">
                    <div className="p-2 md:p-3 bg-blue-100 rounded-xl group-hover:bg-blue-200 transition-colors duration-200 group-hover:scale-105">
                      <Lightbulb className="h-5 w-5 md:h-6 md:w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm md:text-base">Create a new venture</h3>
                      <p className="text-xs md:text-sm text-gray-600">Launch your innovative startup idea</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group animate-fade-in [animation-delay:100ms]">
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-center space-x-3 md:space-x-4">
                    <div className="p-2 md:p-3 bg-green-100 rounded-xl group-hover:bg-green-200 transition-colors duration-200 group-hover:scale-105">
                      <Users className="h-5 w-5 md:h-6 md:w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm md:text-base">Find co-founders</h3>
                      <p className="text-xs md:text-sm text-gray-600">Connect with potential team members</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group animate-fade-in [animation-delay:200ms]">
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-center space-x-3 md:space-x-4">
                    <div className="p-2 md:p-3 bg-purple-100 rounded-xl group-hover:bg-purple-200 transition-colors duration-200 group-hover:scale-105">
                      <Bell className="h-5 w-5 md:h-6 md:w-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm md:text-base">Post venture update</h3>
                      <p className="text-xs md:text-sm text-gray-600">Share your progress with the community</p>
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

            {/* Content Cards */}
            <div className="space-y-4 md:space-y-6">
              <div className="animate-fade-in [animation-delay:400ms]">
                <NotificationCard />
              </div>
              <div className="animate-fade-in [animation-delay:500ms]">
                <MessageCard />
              </div>
              <div className="animate-fade-in [animation-delay:600ms]">
                <VentureCard />
              </div>
            </div>
          </main>
        </ScrollArea>
      </div>

      {/* Fixed Right Filter Sidebar - Desktop Only */}
      <div className="hidden lg:block">
        <div className="fixed top-0 right-0 h-full w-64 bg-gray-50 border-l border-gray-200 shadow-sm z-20">
          <div className="pt-16">
            <FilterSidebar />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FounderDashboard;
