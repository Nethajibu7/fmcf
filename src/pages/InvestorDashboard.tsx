
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search, TrendingUp, MessageSquare, Users, Heart, MessageCircle, Lightbulb, Filter, Plus, CloudSun, LayoutDashboard } from 'lucide-react';
import { MobileInvestorDashboard } from '@/components/investor/MobileInvestorDashboard';
import { FilterSection } from '@/components/dashboard/FilterSection';
import { VentureCarousel } from '@/components/dashboard/VentureCarousel';
import { VentureSearchModal } from '@/components/dashboard/VentureSearchModal';
import { FounderLayout } from '@/layouts/FounderLayout';
import { useIsMobile } from '@/hooks/use-mobile';
import { formatDistanceToNow } from 'date-fns';

// Static data for investor dashboard
const staticVentures = [
  {
    id: '1',
    venture_name: 'FinTech Pro',
    logo_url: null,
    category: 'Financial Technology',
    description: 'Revolutionary payment processing platform for SMBs',
    market_share: '18%',
    stage: 'Series B',
    ask: '$5M',
    background_color: '#3B82F6',
    created_at: new Date().toISOString(),
    user_id: 'static-1'
  },
  {
    id: '2',
    venture_name: 'GreenTech Solutions',
    logo_url: null,
    category: 'Clean Energy',
    description: 'Solar panel efficiency optimization software',
    market_share: '12%',
    stage: 'Series A',
    ask: '$3M',
    background_color: '#10B981',
    created_at: new Date().toISOString(),
    user_id: 'static-2'
  },
  {
    id: '3',
    venture_name: 'MedAI',
    logo_url: null,
    category: 'Healthcare Technology',
    description: 'AI-powered medical diagnosis assistance',
    market_share: '8%',
    stage: 'Seed',
    ask: '$2M',
    background_color: '#8B5CF6',
    created_at: new Date().toISOString(),
    user_id: 'static-3'
  },
  {
    id: '4',
    venture_name: 'EduPlatform',
    logo_url: null,
    category: 'Education Technology',
    description: 'Interactive learning platform for remote education',
    market_share: '15%',
    stage: 'Pre-seed',
    ask: '$1M',
    background_color: '#F59E0B',
    created_at: new Date().toISOString(),
    user_id: 'static-4'
  },
  {
    id: '5',
    venture_name: 'LogisticsPro',
    logo_url: null,
    category: 'Supply Chain',
    description: 'Smart warehouse management and optimization',
    market_share: '10%',
    stage: 'Series A',
    ask: '$4M',
    background_color: '#EF4444',
    created_at: new Date().toISOString(),
    user_id: 'static-5'
  },
  {
    id: '6',
    venture_name: 'CyberShield',
    logo_url: null,
    category: 'Cybersecurity',
    description: 'Next-gen threat detection for enterprises',
    market_share: '22%',
    stage: 'Series B',
    ask: '$8M',
    background_color: '#6366F1',
    created_at: new Date().toISOString(),
    user_id: 'static-6'
  }
];

const staticConfessions = [
  {
    id: 'confession-1',
    message: "After 15 years in venture capital, I've learned that the best investments aren't always the ones with the perfect pitch decks. Sometimes it's the founder who's been through hell and back, learned from their failures, and still has the fire in their eyes. Those are the ones who change the world. 🔥",
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
    user_id: 'investor-1',
    author: 'David Chen',
    likes: 28,
    comments: 12
  },
  {
    id: 'confession-2',
    message: "Had a founder pitch me today who turned down $10M from another VC because they believed in their vision more than the money. Reminded me why I love this business - it's not just about the returns, it's about backing people who refuse to settle. That's the kind of conviction that builds unicorns. 🦄",
    created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
    user_id: 'investor-2',
    author: 'Sarah Mitchell',
    likes: 45,
    comments: 18
  }
];

const staticWeatherUpdates = [
  {
    id: 'weather-1',
    venture_name: 'AI Robotics Corp',
    caption: 'Our Series C round is fully subscribed! 🚀 Amazing to see such strong investor confidence in our autonomous systems platform.',
    weather_status: 'sunny' as const,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    user_id: 'founder-1'
  },
  {
    id: 'weather-2',
    venture_name: 'CleanWater Tech',
    caption: 'Facing some regulatory challenges in our target markets, but the team is staying focused and we\'re adapting our strategy.',
    weather_status: 'cloudy' as const,
    created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    user_id: 'founder-2'
  }
];

const InvestorDashboard: React.FC = () => {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [likedConfessions, setLikedConfessions] = useState<string[]>([]);
  const [ventureSearchModalOpen, setVentureSearchModalOpen] = useState(false);

  // Use mobile layout on small screens
  if (isMobile) {
    return <MobileInvestorDashboard />;
  }

  const handleFilterChange = (filters: string[]) => {
    setActiveFilters(filters);
  };

  const handleLike = (confessionId: string) => {
    setLikedConfessions(prev => 
      prev.includes(confessionId) 
        ? prev.filter(id => id !== confessionId)
        : [...prev, confessionId]
    );
  };

  const shouldShowVentures = activeFilters.length === 0 || activeFilters.includes('ventures') || activeFilters.includes('pitch-decks');
  const shouldShowConfessions = activeFilters.length === 0 || activeFilters.includes('confessions');
  const shouldShowWeatherUpdates = activeFilters.length === 0 || activeFilters.includes('weather-updates');

  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || 'Investor';

  return (
    <FounderLayout>
      <div className="p-6">
        {/* Main Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 animate-fade-in">
          <Card 
            className="bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-2xl"
            onClick={() => setVentureSearchModalOpen(true)}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
                  <Search className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Browse Investment Opportunities</h3>
                  <p className="text-sm text-gray-600">Discover promising ventures to invest in</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="bg-gray-100 border border-gray-200 rounded-2xl opacity-60"
          >
            <CardContent className="p-6 flex flex-col justify-center h-full">
              <div className="flex items-center space-x-3 mb-2">
                <div className="p-2 bg-gray-200 rounded-xl">
                  <CloudSun className="h-5 w-5 text-gray-400" />
                </div>
                <h3 className="font-medium text-gray-500 text-sm">Create Portfolio Updates</h3>
              </div>
              <p className="text-xs text-gray-400">Keep your portfolio in check</p>
            </CardContent>
          </Card>

          <Card 
            className="bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group rounded-2xl"
          >
            <CardContent className="p-6 flex flex-col justify-center h-full">
              <div className="flex items-center space-x-3 mb-2">
                <div className="p-2 bg-green-500 rounded-xl group-hover:bg-green-600 transition-colors">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">Share venture confession</h3>
              </div>
              <p className="text-xs text-gray-600">Reveal honest venture reflections</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter Section - Full Width Below Action Cards */}
        <div className="mb-8 animate-fade-in">
          <FilterSection onFilterChange={handleFilterChange} />
        </div>

        {shouldShowVentures && staticVentures.length > 0 && (
          <div className="mb-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Investment Opportunities ({staticVentures.length})
            </h2>
            
            {/* Venture Cards Carousel Container */}
            <div className="relative">
              {/* Cards Container with Sliding Animation */}
              <div 
                className="overflow-hidden rounded-2xl"
                style={{ height: 'auto' }}
              >
                <VentureCarousel 
                  slides={staticVentures}
                  itemsPerSlide={3}
                />
              </div>
            </div>
          </div>
        )}

        {shouldShowConfessions && (
          <div className="mb-8 animate-fade-in" style={{ animationDelay: '400ms' }}>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Investor Community Feed</h2>
            <div className="space-y-6">
              {staticConfessions.map((confession) => {
                const isLiked = likedConfessions.includes(confession.id);
                const displayLikes = confession.likes + (isLiked ? 1 : 0);
                
                return (
                  <Card key={confession.id} className="border-0 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                    <CardContent className="p-6">
                      {/* Post Header */}
                      <div className="flex items-start space-x-4 mb-4">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className="bg-gray-200 text-gray-600 text-sm font-medium">
                            {confession.author.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-semibold text-gray-900">{confession.author}</h3>
                              <p className="text-sm text-gray-500">
                                {formatDistanceToNow(new Date(confession.created_at), { addSuffix: true })}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Post Content */}
                      <div className="mb-4">
                        <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                          {confession.message}
                        </p>
                      </div>

                      {/* Post Stats */}
                      <div className="flex items-center space-x-4 mb-4 text-sm text-gray-500">
                        <span>{displayLikes} Likes</span>
                        <span>{confession.comments} Comments</span>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center justify-around py-3 border-t border-gray-100">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleLike(confession.id)}
                          className={`flex items-center space-x-2 rounded-lg px-4 py-2 ${
                            isLiked ? 'text-red-500 bg-red-50' : 'text-gray-600 hover:bg-red-50 hover:text-red-500'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                          <span className="text-sm font-medium">Like</span>
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex items-center space-x-2 text-gray-600 hover:bg-blue-50 hover:text-blue-500 rounded-lg px-4 py-2"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span className="text-sm font-medium">Comment</span>
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex items-center space-x-2 text-gray-600 hover:bg-green-50 hover:text-green-500 rounded-lg px-4 py-2"
                        >
                          <Lightbulb className="h-4 w-4" />
                          <span className="text-sm font-medium">Insight</span>
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex items-center space-x-2 text-gray-600 hover:bg-purple-50 hover:text-purple-500 rounded-lg px-4 py-2"
                        >
                          <Users className="h-4 w-4" />
                          <span className="text-sm font-medium">Connect</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {shouldShowWeatherUpdates && staticWeatherUpdates.length > 0 && (
          <div className="mb-8 animate-fade-in" style={{ animationDelay: '600ms' }}>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Portfolio Weather Updates ({staticWeatherUpdates.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {staticWeatherUpdates.map((update, index) => {
                const getWeatherIcon = (status: string) => {
                  switch (status) {
                    case 'sunny': return '☀️';
                    case 'cloudy': return '☁️';
                    case 'stormy': return '⛈️';
                    default: return '🌤️';
                  }
                };

                const getTemperature = (status: string) => {
                  switch (status) {
                    case 'sunny': return 28;
                    case 'cloudy': return 22;
                    case 'stormy': return 18;
                    default: return 25;
                  }
                };

                const getStatusColor = (status: string) => {
                  switch (status) {
                    case 'sunny': return 'bg-green-50 text-green-700 border-green-200';
                    case 'cloudy': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
                    case 'stormy': return 'bg-red-50 text-red-700 border-red-200';
                    default: return 'bg-gray-50 text-gray-700 border-gray-200';
                  }
                };

                return (
                  <Card key={update.id} className="border-0 shadow-sm hover:shadow-md transition-shadow animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-1">{update.venture_name}</h3>
                          <p className="text-sm text-gray-500">
                            {formatDistanceToNow(new Date(update.created_at), { addSuffix: true })}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl mb-1">{getWeatherIcon(update.weather_status)}</div>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(update.weather_status)}`}>
                            {getTemperature(update.weather_status)}°
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-gray-800 text-sm leading-relaxed mb-4">
                        {update.caption}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 hover:bg-blue-50"
                        >
                          View Details
                        </Button>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <span>Portfolio Company</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <VentureSearchModal
        open={ventureSearchModalOpen}
        onOpenChange={setVentureSearchModalOpen}
      />
    </FounderLayout>
  );
};

export default InvestorDashboard;
