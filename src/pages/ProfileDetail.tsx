
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowLeft, MessageCircle, MoreVertical, Users, Send, MapPin, Building2, Globe, Briefcase, TrendingUp, Target, Award, DollarSign, Calendar } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ChatWindow } from '@/components/messaging/ChatWindow';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';

interface ProfileData {
  id: string;
  full_name: string;
  email: string;
  avatar_url?: string;
  tagline?: string;
  looking_for?: string;
  venture_status?: string[];
  what_i_look_for?: string[];
  value_i_add?: string[];
  portfolio_highlights?: any;
  equity_expectations?: string;
  location_city?: string;
  remote_preference?: string;
}

interface OnboardingData {
  role: string;
}

export default function ProfileDetail() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Fetch profile data
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', userId],
    queryFn: async () => {
      if (!userId) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        return null;
      }

      return data as ProfileData;
    },
    enabled: !!userId,
  });

  // Fetch onboarding data for role
  const { data: onboardingData } = useQuery({
    queryKey: ['onboarding', userId],
    queryFn: async () => {
      if (!userId) return null;
      
      const { data, error } = await supabase
        .from('onboarding_data')
        .select('role')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching onboarding data:', error);
      }

      return data as OnboardingData;
    },
    enabled: !!userId,
  });

  // Check connection status
  const { data: connectionStatus } = useQuery({
    queryKey: ['connection-status', user?.id, userId],
    queryFn: async () => {
      if (!user || !userId) return null;
      
      const { data, error } = await supabase
        .from('connections')
        .select('status')
        .or(`and(requester_id.eq.${user.id},recipient_id.eq.${userId}),and(requester_id.eq.${userId},recipient_id.eq.${user.id})`)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching connection status:', error);
      }

      return data?.status || null;
    },
    enabled: !!user && !!userId,
  });

  const handleUnfollow = async () => {
    if (!user || !userId) return;

    try {
      const { error } = await supabase
        .from('connections')
        .delete()
        .or(`and(requester_id.eq.${user.id},recipient_id.eq.${userId}),and(requester_id.eq.${userId},recipient_id.eq.${user.id})`);

      if (error) throw error;

      toast({
        title: "Unfollowed",
        description: `You've unfollowed ${profile?.full_name}.`,
      });

      queryClient.invalidateQueries({ queryKey: ['connection-status'] });
    } catch (error) {
      console.error('Error unfollowing user:', error);
      toast({
        title: "Error",
        description: "Failed to unfollow user. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const renderArrayField = (items: string[] | undefined, icon: React.ReactNode) => {
    if (!items || items.length === 0) return null;
    
    return (
      <div className="flex flex-wrap gap-2">
        {items.map((item, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 text-sm rounded-full border border-green-200 hover:bg-green-100 transition-colors"
          >
            {icon}
            {item}
          </span>
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Profile not found</h2>
          <p className="text-gray-600 mb-4">The profile you're looking for doesn't exist.</p>
          <Button onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-50 flex">
        {/* Left Sidebar */}
        <div className="hidden lg:block">
          <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
            <DashboardSidebar />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 lg:ml-64">
          <div className="max-w-6xl mx-auto px-6 py-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <Button
                variant="ghost"
                onClick={() => navigate(-1)}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Button>
            </div>

            {/* Profile Header Card */}
            <Card className="mb-8 border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardContent className="p-8">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-6">
                    <Avatar className="w-24 h-24 ring-4 ring-blue-50">
                      <AvatarImage src={profile.avatar_url} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-2xl font-semibold">
                        {getInitials(profile.full_name || 'Unknown')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-3xl font-bold text-gray-900">
                          {profile.full_name || 'Unknown User'}
                        </h1>
                        {onboardingData?.role && (
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                            {onboardingData.role}
                          </span>
                        )}
                      </div>
                      {profile.tagline && (
                        <p className="text-lg text-gray-600 mb-2">{profile.tagline}</p>
                      )}
                      {profile.location_city && (
                        <div className="flex items-center text-gray-500 text-sm">
                          <MapPin className="h-4 w-4 mr-1" />
                          <span>{profile.location_city}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Button
                      onClick={() => setIsChatOpen(true)}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2.5 rounded-lg font-medium shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Send Message
                    </Button>
                    
                    {connectionStatus === 'accepted' && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="icon" className="hover:bg-gray-50">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-white border shadow-lg">
                          <DropdownMenuItem onClick={handleUnfollow} className="text-red-600 hover:bg-red-50">
                            <Users className="h-4 w-4 mr-2" />
                            Unfollow
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Investment Focus */}
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Target className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Investment Focus</h3>
                  </div>
                  {renderArrayField(profile.what_i_look_for, <Building2 className="h-3 w-3" />)}
                  {(!profile.what_i_look_for || profile.what_i_look_for.length === 0) && (
                    <p className="text-gray-500 text-sm">No investment focus specified</p>
                  )}
                </CardContent>
              </Card>

              {/* Geographic Focus */}
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Globe className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Geographic Focus</h3>
                  </div>
                  <div className="space-y-2">
                    {profile.location_city && (
                      <p className="text-gray-700">{profile.location_city}</p>
                    )}
                    {profile.remote_preference && (
                      <p className="text-gray-600 text-sm">{profile.remote_preference}</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* What I Look For */}
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">What I Look For</h3>
                  </div>
                  {renderArrayField(profile.what_i_look_for, <Briefcase className="h-3 w-3" />)}
                  {(!profile.what_i_look_for || profile.what_i_look_for.length === 0) && (
                    <p className="text-gray-500 text-sm">No preferences specified</p>
                  )}
                </CardContent>
              </Card>

              {/* Portfolio Highlights */}
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Award className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Portfolio Highlights</h3>
                  </div>
                  {profile.portfolio_highlights ? (
                    <div className="space-y-3">
                      {Array.isArray(profile.portfolio_highlights) ? (
                        profile.portfolio_highlights.map((highlight: any, index: number) => (
                          <div key={index} className="p-4 bg-gray-50 rounded-lg border">
                            <p className="text-gray-700 text-sm">{JSON.stringify(highlight)}</p>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 bg-gray-50 rounded-lg border">
                          <p className="text-gray-700 text-sm">{JSON.stringify(profile.portfolio_highlights)}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No portfolio highlights specified</p>
                  )}
                </CardContent>
              </Card>

              {/* Value I Add */}
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Award className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Value I Add</h3>
                  </div>
                  {renderArrayField(profile.value_i_add, <TrendingUp className="h-3 w-3" />)}
                  {(!profile.value_i_add || profile.value_i_add.length === 0) && (
                    <p className="text-gray-500 text-sm">No skills specified</p>
                  )}
                </CardContent>
              </Card>

              {/* Equity Expectations */}
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <DollarSign className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Equity Expectations</h3>
                  </div>
                  <p className="text-gray-700">
                    {profile.equity_expectations || "Open, based on stage and responsibilities"}
                  </p>
                </CardContent>
              </Card>

              {/* Location Flexibility */}
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Location Flexibility</h3>
                  </div>
                  <div className="space-y-2">
                    <p className="text-gray-700">
                      <span className="font-medium">Based in:</span> {profile.location_city || "Not specified"}
                    </p>
                    <p className="text-gray-700">
                      <span className="font-medium">Remote Work:</span> {profile.remote_preference || "Open to remote or hybrid teams"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Venture Status */}
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Briefcase className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Venture Status</h3>
                  </div>
                  {renderArrayField(profile.venture_status, <Calendar className="h-3 w-3" />)}
                  {(!profile.venture_status || profile.venture_status.length === 0) && (
                    <p className="text-gray-500 text-sm">No venture status specified</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Window */}
      {isChatOpen && profile && (
        <ChatWindow
          recipientId={profile.id}
          recipientName={profile.full_name || 'Unknown User'}
          recipientAvatar={profile.avatar_url}
          isOpen={isChatOpen}
          isMinimized={false}
          onClose={() => setIsChatOpen(false)}
          onMinimize={() => setIsChatOpen(false)}
          onMaximize={() => setIsChatOpen(true)}
        />
      )}
    </>
  );
}
