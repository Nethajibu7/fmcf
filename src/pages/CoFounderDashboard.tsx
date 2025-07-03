
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search, Mail, Bell, Eye, CloudSnow, MessageSquare, Heart, Filter, ChevronDown } from 'lucide-react';
import { CoFounderSidebar } from '@/components/dashboard/CoFounderSidebar';
import { VentureOpportunityCard } from '@/components/dashboard/VentureOpportunityCard';
import { CoFounderFilterSidebar } from '@/components/dashboard/CoFounderFilterSidebar';

interface UserProfile {
  full_name: string;
  email: string;
  phone_number?: string;
  role?: string;
}

const CoFounderDashboard: React.FC = () => {
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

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
          <p className="text-gray-600">Loading your co-founder dashboard...</p>
        </div>
      </div>
    );
  }

  const firstName = userProfile?.full_name?.split(' ')[0] || 'Carl';
  const lastName = userProfile?.full_name?.split(' ')[1] || 'Jose';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <CoFounderSidebar />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Search */}
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search venture/connections"
                  className="pl-10 pr-4 py-2 w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Welcome Message */}
            <div className="flex-1 text-center">
              <h2 className="text-xl font-semibold text-gray-900">{firstName} {lastName}</h2>
              <p className="text-sm text-gray-600">Welcome back and let's create something today</p>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" className="relative">
                <Mail className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  2
                </span>
              </Button>
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  5
                </span>
              </Button>
            </div>
          </div>
        </header>
        
        <div className="flex flex-1">
          <main className="flex-1 p-6 overflow-y-auto">
            {/* Action Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-blue-100 rounded-xl group-hover:bg-blue-200 transition-colors">
                      <Eye className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Browse Venture Opportunities</h3>
                      <p className="text-sm text-gray-600">Look for potential ventures</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-purple-100 rounded-xl group-hover:bg-purple-200 transition-colors">
                      <CloudSnow className="h-6 w-6 text-purple-600" />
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
                      <MessageSquare className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Share venture confession</h3>
                      <p className="text-sm text-gray-600">Reveal honest venture reflections</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filter Section */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <Button variant="outline" size="sm" className="flex items-center space-x-2">
                  <Filter className="h-4 w-4" />
                  <span>FILTER</span>
                </Button>
                <div className="flex items-center space-x-2">
                  <select className="text-sm border border-gray-300 rounded-md px-3 py-2 bg-white">
                    <option>Most Recent</option>
                    <option>Most Popular</option>
                    <option>Most Relevant</option>
                  </select>
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Venture Cards - Horizontal Scroll */}
            <div className="mb-8">
              <div className="flex space-x-4 overflow-x-auto pb-4">
                <VentureOpportunityCard />
                <VentureOpportunityCard variant="dark" />
                <VentureOpportunityCard variant="purple" />
              </div>
            </div>

            {/* Content Post */}
            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-green-100 text-green-700 font-semibold">
                      JS
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold text-gray-900">John Stuartt</h3>
                    </div>
                    <p className="text-gray-800 text-sm leading-relaxed mb-4">
                      What is the meaning of life? Perhaps it's a question that surfaces when hard 
                      lessons are learned the hard way. Like building a beautifully designed app, 
                      packed with features, only to realize after 18 months of development and 
                      $200K in funding that no one really needed it. The market was never 
                      validated, and in the end, only 500 users signed up—because people were 
                      already content with the existing solutions.
                    </p>
                    <p className="text-gray-800 text-sm leading-relaxed mb-4">
                      It's a painful realization that effort alone doesn't guarantee impact. Every 
                      line of code, every design detail, and every sleepless night poured into the 
                      product felt meaningful—until the silence after launch. The truth was sobering: 
                      without truly understanding the user's pain points...
                    </p>
                    <button className="text-blue-600 text-sm hover:underline mb-4">View More</button>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-500 mb-4">
                      <div className="flex items-center space-x-1">
                        <Heart className="h-4 w-4" />
                        <span>132 Hugs</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageSquare className="h-4 w-4" />
                        <span>8 Comments</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <button className="flex items-center space-x-2 px-4 py-2 bg-pink-50 text-pink-600 rounded-lg hover:bg-pink-100 transition-colors">
                        <Heart className="h-4 w-4" />
                        <span>Send Hug</span>
                      </button>
                      <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                        <MessageSquare className="h-4 w-4" />
                        <span>Comment</span>
                      </button>
                      <button className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                        <span>Connect</span>
                      </button>
                      <button className="flex items-center space-x-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors">
                        <span>Revive This Idea</span>
                      </button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </main>

          <CoFounderFilterSidebar />
        </div>
      </div>
    </div>
  );
};

export default CoFounderDashboard;
