
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search, Mail, Bell, Eye, CloudSnow, MessageSquare, Heart, Filter, ChevronDown, Plus, Lightbulb } from 'lucide-react';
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
      <div className="min-h-screen bg-[#F7F5F6] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your co-founder dashboard...</p>
        </div>
      </div>
    );
  }

  const firstName = userProfile?.full_name?.split(' ')[0] || 'Co-Founder';

  return (
    <div className="min-h-screen bg-[#F7F5F6] flex">
      <CoFounderSidebar />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 px-8 py-6 shadow-sm">
          <div className="flex items-center justify-between">
            {/* Search */}
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search venture/connections"
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Welcome Message */}
            <div className="flex-1 text-center mx-8">
              <h1 className="text-2xl font-semibold text-gray-900 mb-1">
                Hey {firstName}, Ready to Lead Something Great Today? 👋
              </h1>
              <p className="text-sm text-gray-600">
                Welcome back and let's create something amazing together
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" className="relative p-3 rounded-2xl hover:bg-gray-100">
                <Mail className="h-5 w-5 text-gray-600" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  2
                </span>
              </Button>
              <Button variant="ghost" size="sm" className="relative p-3 rounded-2xl hover:bg-gray-100">
                <Bell className="h-5 w-5 text-gray-600" />
                <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  5
                </span>
              </Button>
            </div>
          </div>
        </header>
        
        <div className="flex flex-1">
          <main className="flex-1 p-8 overflow-y-auto">
            {/* Feature Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group rounded-3xl overflow-hidden">
                <CardContent className="p-8">
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                      <Plus className="h-8 w-8 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Create New Venture</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">Launch your innovative new venture and connect with potential co-founders</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group rounded-3xl overflow-hidden">
                <CardContent className="p-8">
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="p-4 bg-gradient-to-br from-orange-50 to-amber-100 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                      <CloudSnow className="h-8 w-8 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Post Venture Weather Update</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">Share your latest progress insights and venture status updates</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group rounded-3xl overflow-hidden">
                <CardContent className="p-8">
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-100 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                      <MessageSquare className="h-8 w-8 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Share Venture Confession</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">Reveal honest venture reflections and connect authentically</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filter Section */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <Button variant="outline" size="sm" className="flex items-center space-x-2 rounded-2xl border-gray-200 hover:bg-gray-50">
                  <Filter className="h-4 w-4" />
                  <span className="font-medium">FILTER</span>
                </Button>
                <div className="flex items-center space-x-2">
                  <select className="text-sm border border-gray-200 rounded-2xl px-4 py-2 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>Most Recent</option>
                    <option>Most Popular</option>
                    <option>Most Relevant</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Venture Cards - Horizontal Scroll */}
            <div className="mb-12">
              <div className="flex space-x-6 overflow-x-auto pb-6">
                <VentureOpportunityCard />
                <VentureOpportunityCard variant="dark" />
                <VentureOpportunityCard variant="purple" />
              </div>
            </div>

            {/* Content Post */}
            <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-300 rounded-3xl overflow-hidden">
              <CardContent className="p-8">
                <div className="flex items-start space-x-6">
                  <Avatar className="h-14 w-14">
                    <AvatarFallback className="bg-gradient-to-br from-green-100 to-emerald-100 text-green-700 font-semibold text-lg">
                      JS
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h3 className="font-semibold text-gray-900 text-lg">John Stuart</h3>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">2h ago</span>
                    </div>
                    <p className="text-gray-800 leading-relaxed mb-4">
                      What is the meaning of life? Perhaps it's a question that surfaces when hard 
                      lessons are learned the hard way. Like building a beautifully designed app, 
                      packed with features, only to realize after 18 months of development and 
                      $200K in funding that no one really needed it. The market was never 
                      validated, and in the end, only 500 users signed up—because people were 
                      already content with the existing solutions.
                    </p>
                    <p className="text-gray-800 leading-relaxed mb-6">
                      It's a painful realization that effort alone doesn't guarantee impact. Every 
                      line of code, every design detail, and every sleepless night poured into the 
                      product felt meaningful—until the silence after launch. The truth was sobering: 
                      without truly understanding the user's pain points...
                    </p>
                    <button className="text-blue-600 hover:text-blue-700 font-medium mb-6 transition-colors">View More</button>
                    
                    <div className="flex items-center space-x-8 text-sm text-gray-500 mb-6">
                      <div className="flex items-center space-x-2">
                        <Heart className="h-4 w-4" />
                        <span>132 Hugs</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MessageSquare className="h-4 w-4" />
                        <span>8 Comments</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-pink-50 to-rose-50 text-pink-600 rounded-2xl hover:from-pink-100 hover:to-rose-100 transition-all duration-200">
                        <Heart className="h-4 w-4" />
                        <span className="font-medium">Send Hug</span>
                      </button>
                      <button className="flex items-center space-x-2 px-6 py-3 border border-gray-200 text-gray-700 rounded-2xl hover:bg-gray-50 transition-colors">
                        <MessageSquare className="h-4 w-4" />
                        <span className="font-medium">Comment</span>
                      </button>
                      <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-600 rounded-2xl hover:from-blue-100 hover:to-indigo-100 transition-all duration-200">
                        <span className="font-medium">Connect</span>
                      </button>
                      <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-50 to-emerald-50 text-green-600 rounded-2xl hover:from-green-100 hover:to-emerald-100 transition-all duration-200">
                        <span className="font-medium">Revive This Idea</span>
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
