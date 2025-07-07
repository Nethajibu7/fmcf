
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
import { ArrowLeft, MessageCircle, MoreVertical, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ChatWindow } from '@/components/messaging/ChatWindow';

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

  const renderArrayField = (items: string[] | undefined, emptyText: string) => {
    if (!items || items.length === 0) return <p className="text-gray-500 text-sm">{emptyText}</p>;
    
    return (
      <div className="flex flex-wrap gap-2">
        {items.map((item, index) => (
          <span
            key={index}
            className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
          >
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
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </Button>
          </div>

          {/* Profile Header */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-4">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={profile.avatar_url} />
                    <AvatarFallback className="bg-blue-500 text-white text-xl">
                      {getInitials(profile.full_name || 'Unknown')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">
                      {profile.full_name || 'Unknown User'}
                    </h1>
                    {onboardingData?.role && (
                      <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full mb-2">
                        {onboardingData.role}
                      </span>
                    )}
                    {profile.tagline && (
                      <p className="text-gray-600">{profile.tagline}</p>
                    )}
                    {profile.location_city && (
                      <p className="text-gray-500 text-sm mt-1">📍 {profile.location_city}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={() => setIsChatOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Send Message
                  </Button>
                  
                  {connectionStatus === 'accepted' && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={handleUnfollow} className="text-red-600">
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

          {/* Profile Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* What I Look For */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">🔍 What I Look For</h3>
                {renderArrayField(profile.what_i_look_for, "No preferences specified")}
              </CardContent>
            </Card>

            {/* Value I Add */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">🌟 Value I Add</h3>
                {renderArrayField(profile.value_i_add, "No skills specified")}
              </CardContent>
            </Card>

            {/* Venture Status */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">💡 Venture Status</h3>
                {renderArrayField(profile.venture_status, "No venture status specified")}
              </CardContent>
            </Card>

            {/* Equity Expectations */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">💼 Equity Expectations</h3>
                <p className="text-gray-700">
                  {profile.equity_expectations || "Not specified"}
                </p>
              </CardContent>
            </Card>

            {/* Location Flexibility */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">📍 Location Flexibility</h3>
                <p className="text-gray-700">
                  {profile.remote_preference || "Not specified"}
                </p>
              </CardContent>
            </Card>

            {/* Portfolio Highlights */}
            {profile.portfolio_highlights && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">📌 Portfolio Highlights</h3>
                  <div className="space-y-2">
                    {Array.isArray(profile.portfolio_highlights) ? (
                      profile.portfolio_highlights.map((highlight: any, index: number) => (
                        <div key={index} className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-gray-700">{JSON.stringify(highlight)}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-700">{JSON.stringify(profile.portfolio_highlights)}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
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
          onClose={() => setIsChatOpen(false)}
          onMinimize={() => setIsChatOpen(false)}
        />
      )}
    </>
  );
}
