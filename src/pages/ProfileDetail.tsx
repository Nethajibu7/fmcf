
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ArrowLeft, MoreHorizontal, Send, Target, Globe, Search, Star, Briefcase, DollarSign, MapPin } from 'lucide-react';

const ProfileDetail: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

      return data;
    },
    enabled: !!userId,
  });

  // Check connection status
  const { data: connectionStatus } = useQuery({
    queryKey: ['connection-status', userId],
    queryFn: async () => {
      if (!user || !userId) return null;
      
      const { data } = await supabase
        .from('connections')
        .select('status')
        .eq('requester_id', user.id)
        .eq('recipient_id', userId)
        .single();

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
        .eq('requester_id', user.id)
        .eq('recipient_id', userId);

      if (error) throw error;

      toast({
        title: `You've unfollowed ${profile?.full_name || 'this user'}.`,
        description: "Connection has been removed.",
      });

      // Refresh connection status
      queryClient.invalidateQueries({ queryKey: ['connection-status'] });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    } catch (error) {
      console.error('Error unfollowing user:', error);
      toast({
        title: "Error",
        description: "Failed to unfollow user. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSendMessage = () => {
    toast({
      title: "Send Message",
      description: "Messaging feature coming soon!",
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-6 w-32"></div>
            <div className="bg-white rounded-lg p-6 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 bg-gray-200 rounded-full"></div>
                  <div>
                    <div className="h-6 bg-gray-200 rounded mb-2 w-32"></div>
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <div className="h-10 bg-gray-200 rounded w-32"></div>
                  <div className="h-10 bg-gray-200 rounded w-10"></div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-lg p-6">
                  <div className="h-6 bg-gray-200 rounded mb-4 w-24"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Profile not found</h2>
          <p className="text-gray-600 mb-4">The profile you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/connections')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Connections
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => navigate('/connections')}
          className="mb-6 p-0 h-auto text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        {/* Profile Header */}
        <Card className="mb-6 border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={profile.avatar_url || undefined} />
                  <AvatarFallback className="bg-blue-500 text-white text-xl font-semibold">
                    {getInitials(profile.full_name || 'Unknown User')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-1">
                    {profile.full_name || 'Unknown User'}
                  </h1>
                  <p className="text-blue-600 font-medium">
                    {profile.looking_for || 'Co-Founder'}
                  </p>
                  {profile.tagline && (
                    <p className="text-gray-600 text-sm mt-2 max-w-md">
                      {profile.tagline}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button onClick={handleSendMessage} className="bg-blue-600 hover:bg-blue-700">
                  <Send className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
                
                {connectionStatus === 'accepted' && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={handleUnfollow} className="text-red-600">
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
          {/* Investment Focus */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Target className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Investment Focus</h3>
              </div>
              {profile.venture_status && profile.venture_status.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.venture_status.map((focus, index) => (
                    <span 
                      key={index}
                      className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
                    >
                      • {focus}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No investment focus specified</p>
              )}
            </CardContent>
          </Card>

          {/* Geographic Focus */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Globe className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Geographic Focus</h3>
              </div>
              <p className="text-gray-700">
                {profile.location_city || 'Global'}
              </p>
            </CardContent>
          </Card>

          {/* What I Look For */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Search className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">What I Look For</h3>
              </div>
              {profile.what_i_look_for && profile.what_i_look_for.length > 0 ? (
                <ul className="space-y-2">
                  {profile.what_i_look_for.map((item, index) => (
                    <li key={index} className="text-gray-700 flex items-start">
                      <span className="text-blue-600 mr-2">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No specific requirements listed</p>
              )}
            </CardContent>
          </Card>

          {/* Value I Add */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Star className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Value I Add</h3>
              </div>
              {profile.value_i_add && profile.value_i_add.length > 0 ? (
                <div className="text-gray-700">
                  {profile.value_i_add.join(', ')}
                </div>
              ) : (
                <p className="text-gray-500">No value proposition specified</p>
              )}
            </CardContent>
          </Card>

          {/* Portfolio Highlights */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Briefcase className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Portfolio Highlights</h3>
              </div>
              {profile.portfolio_highlights ? (
                <div className="space-y-2">
                  {Object.entries(profile.portfolio_highlights).map(([key, value], index) => (
                    <div key={index} className="text-gray-700">
                      <span className="font-medium">{key}:</span> {String(value)}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No portfolio highlights available</p>
              )}
            </CardContent>
          </Card>

          {/* Equity Expectations */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center space-x-2 mb-4">
                <DollarSign className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Equity Expectations</h3>
              </div>
              <p className="text-gray-700">
                {profile.equity_expectations || 'Open, based on stage and responsibilities'}
              </p>
            </CardContent>
          </Card>

          {/* Location Flexibility */}
          <Card className="border-0 shadow-sm md:col-span-2">
            <CardContent className="p-6">
              <div className="flex items-center space-x-2 mb-4">
                <MapPin className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Location Flexibility</h3>
              </div>
              <div>
                <p className="text-gray-700 mb-2">
                  <span className="font-medium">Based in:</span> {profile.location_city || 'Not specified'}
                </p>
                <p className="text-gray-700">
                  <span className="font-medium">Remote Work:</span> {profile.remote_preference || 'Open to remote or hybrid teams'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfileDetail;
