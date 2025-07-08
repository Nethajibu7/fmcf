import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Bell, MessageCircle, Users, Heart, MessageSquare, UserPlus, Lightbulb, Filter, Search } from 'lucide-react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { NotificationCard } from '@/components/dashboard/NotificationCard';
import { MessageCard } from '@/components/dashboard/MessageCard';
import { VentureCard } from '@/components/dashboard/VentureCard';
import { FilterSidebar } from '@/components/dashboard/FilterSidebar';

interface UserProfile {
  full_name: string;
  email: string;
  phone_number?: string;
  role?: string;
}

const Dashboard: React.FC = () => {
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
          <p className="text-gray-600">Loading your dashboard...</p>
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
      
      {/* Main Content - White Background */}
      <div className="flex-1 lg:ml-64 lg:mr-80 flex flex-col bg-white">
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
          <DashboardHeader />
        </div>
        
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Action Cards Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-blue-100 rounded-xl group-hover:bg-blue-200 transition-colors">
                    <Lightbulb className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Create a new venture</h3>
                    <p className="text-sm text-gray-600">Launch your innovative new venture</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-purple-100 rounded-xl group-hover:bg-purple-200 transition-colors">
                    <Bell className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Post venture weather update</h3>
                    <p className="text-sm text-gray-600">Update with latest progress insights</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-green-100 rounded-xl group-hover:bg-green-200 transition-colors">
                    <Users className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Share venture confession</h3>
                    <p className="text-sm text-gray-600">Reveal honest venture reflections</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profile Completion Card */}
          <Card className="border-0 shadow-sm mb-8">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                      <span className="text-white font-semibold text-lg">
                        {Math.round(profileProgress)}%
                      </span>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Complete your profile</h3>
                    <p className="text-sm text-gray-600">Complete your profile to access all the features</p>
                  </div>
                </div>
                <div className="w-24 h-24 relative">
                  <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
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

          {/* Filter Section */}
          <div className="flex items-center justify-between mb-6">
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
          <div className="space-y-6">
            <NotificationCard />
            <MessageCard />
            <VentureCard />
          </div>
        </main>

        {/* Right Sidebar with #F7F5F6 Background */}
        <div className="hidden lg:block">
          <div className="fixed top-0 right-0 h-full w-80 bg-[#F7F5F6] border-l border-gray-200 shadow-sm z-20">
            <div className="pt-16">
              <FilterSidebar />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
