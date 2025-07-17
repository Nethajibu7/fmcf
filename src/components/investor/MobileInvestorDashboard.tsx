import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Search, Bell, MessageSquare, Users, Heart, MessageCircle, Lightbulb, Plus, TrendingUp, CloudSun } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';

// Static data for investor dashboard
const staticVentures = [
  {
    id: '1',
    venture_name: 'TechFlow',
    category: 'Technology',
    description: 'AI-powered automation platform',
    market_share: '15%',
    stage: 'Series A',
    ask: '$2M',
    background_color: '#3B82F6',
    created_at: new Date().toISOString(),
    user_id: 'static-1'
  },
  {
    id: '2',
    venture_name: 'EcoGreen',
    category: 'Sustainability',
    description: 'Carbon footprint tracking app',
    market_share: '8%',
    stage: 'Seed',
    ask: '$500K',
    background_color: '#10B981',
    created_at: new Date().toISOString(),
    user_id: 'static-2'
  },
  {
    id: '3',
    venture_name: 'HealthHub',
    category: 'Healthcare',
    description: 'Remote patient monitoring',
    market_share: '12%',
    stage: 'Pre-seed',
    ask: '$1.5M',
    background_color: '#8B5CF6',
    created_at: new Date().toISOString(),
    user_id: 'static-3'
  }
];

const staticPost = {
  id: 'static-post-1',
  message: "Just completed our Series B funding round! 🎉 It's been an incredible journey with amazing support from our investors. Looking forward to scaling our technology and expanding into new markets. The future looks bright for sustainable business solutions.",
  created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
  user_id: 'static-user-1',
  author: 'Sarah Johnson',
  likes: 42,
  comments: 8
};

export const MobileInvestorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = () => {
    setIsLiked(!isLiked);
  };

  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || 'Investor';

  return (
    <div className="min-h-screen bg-gray-50 pb-20 max-w-sm mx-auto sm:max-w-md">
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Left - User Avatar */}
          <Avatar className="h-10 w-10">
            <AvatarImage src={user?.user_metadata?.avatar_url} />
            <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
              {firstName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          {/* Center - Logo/Connection Icon */}
          <div className="flex items-center space-x-4">
            <TrendingUp className="h-6 w-6 text-primary" />
            <div className="relative">
              <Bell className="h-6 w-6 text-gray-600" />
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                3
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Search Bar */}
      <div className="px-4 py-3 bg-white border-b border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search investments/opportunities"
            className="pl-10 pr-4 py-2 w-full border-gray-200 focus:border-primary focus:ring-primary rounded-lg bg-gray-50"
          />
        </div>
      </div>

      {/* Action Cards Section */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-3 gap-3">
          {/* Browse Investments Card */}
          <Card className="bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group rounded-xl">
            <CardContent className="p-3">
              <div className="text-center">
                <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors mx-auto w-fit mb-2">
                  <Search className="h-4 w-4 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 text-xs mb-1">Browse</h3>
                <p className="text-xs text-gray-600">Investments</p>
              </div>
            </CardContent>
          </Card>

          {/* Post Weather Update Card - INACTIVE */}
          <Card className="bg-gray-100 border border-gray-200 rounded-xl opacity-60">
            <CardContent className="p-3">
              <div className="text-center">
                <div className="p-2 bg-gray-200 rounded-lg mx-auto w-fit mb-2">
                  <CloudSun className="h-4 w-4 text-gray-400" />
                </div>
                <h3 className="font-medium text-gray-500 text-xs mb-1">Post venture</h3>
                <p className="text-xs text-gray-400">weather update</p>
              </div>
            </CardContent>
          </Card>

          {/* Portfolio Updates Card */}
          <Card className="bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group rounded-xl">
            <CardContent className="p-3">
              <div className="text-center">
                <div className="p-2 bg-green-50 rounded-lg group-hover:bg-green-100 transition-colors mx-auto w-fit mb-2">
                  <Plus className="h-4 w-4 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 text-xs mb-1">Portfolio</h3>
                <p className="text-xs text-gray-600">Updates</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4">
        {/* Venture Cards Section */}
        <div className="py-4">
          <div className="flex space-x-3 overflow-x-auto pb-2">
            {staticVentures.map((venture) => (
              <Card 
                key={venture.id}
                className="min-w-[280px] bg-white rounded-2xl shadow-sm border-0 overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${venture.background_color}15, ${venture.background_color}25)` }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 text-lg mb-1">{venture.venture_name}</h3>
                      <p className="text-sm text-gray-600 mb-2">{venture.category}</p>
                      <p className="text-xs text-gray-500 line-clamp-2">{venture.description}</p>
                    </div>
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg ml-3"
                      style={{ backgroundColor: venture.background_color }}
                    >
                      {venture.venture_name.charAt(0)}
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Market Share</span>
                      <span className="font-medium text-gray-900">{venture.market_share}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Stage</span>
                      <span className="font-medium text-gray-900">{venture.stage}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Seeking</span>
                      <span className="font-bold text-green-600">{venture.ask}</span>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    className="w-full mt-4 text-xs font-medium rounded-lg"
                    style={{ backgroundColor: venture.background_color }}
                  >
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* User Post Section */}
        <div className="space-y-4">
          <Card className="bg-white rounded-2xl shadow-sm border-0">
            <CardContent className="p-4">
              {/* Post Header */}
              <div className="flex items-center space-x-3 mb-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-gray-200 text-gray-600 text-sm">
                    {staticPost.author.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">{staticPost.author}</h3>
                  <p className="text-xs text-gray-500">
                    {formatDistanceToNow(new Date(staticPost.created_at), { addSuffix: true })}
                  </p>
                </div>
              </div>

              {/* Post Content */}
              <p className="text-gray-800 text-sm leading-relaxed mb-4">
                {staticPost.message}
              </p>

              {/* Post Stats */}
              <div className="flex items-center space-x-4 mb-3 text-xs text-gray-500">
                <span>{staticPost.likes + (isLiked ? 1 : 0)} Likes</span>
                <span>{staticPost.comments} Comments</span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-around py-2 border-t border-gray-100">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLike}
                  className={`flex items-center space-x-2 rounded-full px-4 py-2 ${
                    isLiked ? 'text-red-500' : 'text-gray-600'
                  } hover:bg-red-50 hover:text-red-500`}
                >
                  <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                  <span className="text-xs font-medium">❤️</span>
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-gray-600 hover:bg-blue-50 hover:text-blue-500 rounded-full px-4 py-2"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span className="text-xs font-medium">💬</span>
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-gray-600 hover:bg-green-50 hover:text-green-500 rounded-full px-4 py-2"
                >
                  <Lightbulb className="h-4 w-4" />
                  <span className="text-xs font-medium">💡</span>
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-gray-600 hover:bg-purple-50 hover:text-purple-500 rounded-full px-4 py-2"
                >
                  <Users className="h-4 w-4" />
                  <span className="text-xs font-medium">🔗</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Posts Placeholder */}
        <div className="py-4">
          <div className="bg-white rounded-xl p-4 text-center">
            <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">Discover more investment opportunities</p>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 max-w-sm mx-auto sm:max-w-md">
        <div className="flex items-center justify-around">
          <Button variant="ghost" size="sm" className="flex flex-col items-center space-y-1 text-primary">
            <TrendingUp className="h-5 w-5" />
            <span className="text-xs">Dashboard</span>
          </Button>
          
          <Button variant="ghost" size="sm" className="flex flex-col items-center space-y-1 text-gray-600">
            <Search className="h-5 w-5" />
            <span className="text-xs">Explore</span>
          </Button>
          
          <Button variant="ghost" size="sm" className="flex flex-col items-center space-y-1 text-gray-600">
            <MessageSquare className="h-5 w-5" />
            <span className="text-xs">Messages</span>
          </Button>
          
          <Button variant="ghost" size="sm" className="flex flex-col items-center space-y-1 text-gray-600">
            <Users className="h-5 w-5" />
            <span className="text-xs">Network</span>
          </Button>
        </div>
      </div>
    </div>
  );
};