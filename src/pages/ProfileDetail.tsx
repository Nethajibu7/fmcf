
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
import { ArrowLeft, MessageCircle, MoreVertical, Handshake, Users, Send, MapPin, Building2, Globe, Briefcase, TrendingUp, Target, Award, DollarSign, Calendar, UserPlus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ChatWindow } from '@/components/messaging/ChatWindow';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import profileBackground from '@/assets/profile-background.png';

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

  const handleConnect = async () => {
    if (!user || !userId) return;

    try {
      const { error } = await supabase
        .from('connections')
        .insert({
          requester_id: user.id,
          recipient_id: userId,
          status: 'pending'
        });

      if (error) throw error;

      toast({
        title: "Connection Request Sent",
        description: `Your connection request has been sent to ${profile?.full_name}.`,
      });

      queryClient.invalidateQueries({ queryKey: ['connection-status'] });
    } catch (error) {
      console.error('Error sending connection request:', error);
      toast({
        title: "Error",
        description: "Failed to send connection request. Please try again.",
        variant: "destructive",
      });
    }
  };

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
      <div className="min-h-screen bg-muted/30 flex relative">
        {/* Background Image */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-20"
          style={{ backgroundImage: `url(${profileBackground})` }}
        />

        {/* Left Sidebar */}
        <div className="hidden lg:block">
          <div className="fixed top-0 left-0 h-full w-64 bg-background border-r border-border shadow-sm z-20">
            <DashboardSidebar />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 lg:ml-64 relative z-10">
          {/* Back Button */}
          <div className="max-w-5xl mx-auto px-6 pt-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="mb-4 hover:bg-background/80"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </div>

          <div className="style={{ maxWidth: '65rem' }} mx-auto px-6 pb-8">
            {/* Profile Header Card */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-4">
                    <Avatar className="w-20 h-20 border-4 border-background shadow-lg">
                      <AvatarImage src={profile.avatar_url} />
                      <AvatarFallback className="bg-gradient-to-br from-violet-500 to-purple-600 text-white text-xl font-semibold">
                        {getInitials(profile.full_name || 'Unknown')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      {onboardingData?.role && (
                        <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">
                          {onboardingData.role}
                        </p>
                      )}
                      <h1 className="text-2xl font-bold text-foreground mb-2">
                        {profile.full_name || 'Unknown User'}
                      </h1>
                      {profile.tagline && (
                        <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">
                          {profile.tagline}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {connectionStatus === 'accepted' ? (
                      <>
                        <Button
                          onClick={() => setIsChatOpen(true)}
                          className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white px-5 py-2 rounded-lg font-medium shadow-md hover:shadow-lg transition-all"
                        >
                          <Send className="h-4 w-4 mr-2" />
                          Send Message
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={handleUnfollow} className="text-destructive">
                              <Users className="h-4 w-4 mr-2" />
                              Unfollow
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </>
                    ) : connectionStatus === 'pending' ? (
                      <Button
                        disabled
                        variant="outline"
                        className="px-5 py-2 rounded-lg font-medium"
                      >
                        <UserPlus className="h-4 w-4 mr-2" />
                        Request Pending
                      </Button>
                    ) : (
                      <Button
                        onClick={handleConnect}
                        className="bg-black text-white px-5 py-2 rounded-full font-medium shadow-md hover:shadow-lg transition-all border-2"
                        style={{
                          borderImageSlice: 1,
                          borderImageSource: 'linear-gradient(90deg, #205CD3 0%, #6734F3 100%)',
                          borderRadius: '100px'
                        }}
                      >
                        <Handshake  className="h-4 w-4 mr-2" />
                        Connect for opportunity
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Investment Focus */}
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Target className="h-5 w-5 text-violet-600" />
                    <h3 className="text-base font-semibold text-foreground">Investment Focus</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {profile.what_i_look_for && profile.what_i_look_for.length > 0 ? (
                      profile.what_i_look_for.map((item, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-md border border-emerald-200"
                        >
                          {item}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No investment focus specified</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Geographic Focus */}
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Globe className="h-5 w-5 text-violet-600" />
                    <h3 className="text-base font-semibold text-foreground">Geographic Focus</h3>
                  </div>
                  <p className="text-sm text-foreground">
                    {profile.location_city || "No location specified"}
                    {profile.remote_preference && `, ${profile.remote_preference}`}
                  </p>
                </CardContent>
              </Card>

              {/* What I Look For */}
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="h-5 w-5 text-violet-600" />
                    <h3 className="text-base font-semibold text-foreground">What I Look For</h3>
                  </div>
                  {profile.what_i_look_for && profile.what_i_look_for.length > 0 ? (
                    <ul className="space-y-2">
                      {profile.what_i_look_for.map((item, index) => (
                        <li key={index} className="text-sm text-foreground flex items-start">
                          <span className="mr-2">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No preferences specified</p>
                  )}
                </CardContent>
              </Card>

              {/* Value I Add */}
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Award className="h-5 w-5 text-violet-600" />
                    <h3 className="text-base font-semibold text-foreground">Value I Add</h3>
                  </div>
                  {profile.value_i_add && profile.value_i_add.length > 0 ? (
                    <div className="space-y-2">
                      {profile.value_i_add.map((item, index) => (
                        <p key={index} className="text-sm text-foreground">
                          {item}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No value add specified</p>
                  )}
                </CardContent>
              </Card>

              {/* Portfolio Highlights */}
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Briefcase className="h-5 w-5 text-violet-600" />
                    <h3 className="text-base font-semibold text-foreground">Portfolio Highlights</h3>
                  </div>
                  {profile.portfolio_highlights ? (
                    <ul className="space-y-2">
                      {Array.isArray(profile.portfolio_highlights) ? (
                        profile.portfolio_highlights.map((highlight: any, index: number) => (
                          <li key={index} className="text-sm text-foreground flex items-start">
                            <span className="mr-2">•</span>
                            <span>{typeof highlight === 'string' ? highlight : JSON.stringify(highlight)}</span>
                          </li>
                        ))
                      ) : (
                        <li className="text-sm text-foreground flex items-start">
                          <span className="mr-2">•</span>
                          <span>{JSON.stringify(profile.portfolio_highlights)}</span>
                        </li>
                      )}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No portfolio highlights specified</p>
                  )}
                </CardContent>
              </Card>

              {/* Equity Expectations */}
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <DollarSign className="h-5 w-5 text-violet-600" />
                    <h3 className="text-base font-semibold text-foreground">Equity Expectations</h3>
                  </div>
                  <p className="text-sm text-foreground">
                    {profile.equity_expectations || "Open, based on stage and responsibilities"}
                  </p>
                </CardContent>
              </Card>

              {/* Location Flexibility */}
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="h-5 w-5 text-violet-600" />
                    <h3 className="text-base font-semibold text-foreground">Location Flexibility</h3>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-foreground">
                      <span className="font-medium">Based in:</span> {profile.location_city || "Not specified"}
                    </p>
                    <p className="text-sm text-foreground">
                      <span className="font-medium">Remote Work:</span> {profile.remote_preference || "Open to remote or hybrid teams"}
                    </p>
                  </div>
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
