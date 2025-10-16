import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Home, 
  Search, 
  MessageCircle, 
  User, 
  TrendingUp, 
  Users, 
  Rocket,
  Target,
  Calendar,
  Bell,
  Settings,
  CheckCircle,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import founderHeroBanner from '@/assets/founder-hero-banner.jpg';
import verificationIcon from '@/assets/verification-icon.png';

interface UserProfile {
  full_name?: string;
  location?: string;
  role?: string;
  bio?: string;
  looking_for?: string;
  profile_image?: string;
  profile_completion?: number;
}

export const ModernFounderDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeNav, setActiveNav] = useState('home');

  useEffect(() => {
    fetchUserProfile();
  }, [user]);

  const fetchUserProfile = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    
    if (data) setProfile(data);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning!';
    if (hour < 18) return 'Good Afternoon!';
    return 'Good Evening!';
  };

  const getInitials = (name?: string) => {
    if (!name) return user?.email?.substring(0, 2).toUpperCase() || 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  const navItems = [
    { icon: Home, label: 'Home', id: 'home' },
    { icon: Search, label: 'Discover', id: 'discover' },
    { icon: MessageCircle, label: 'Chat', id: 'chat' },
    { icon: User, label: 'Profile', id: 'profile' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 pb-24">
      {/* Header Section */}
      <div className="px-4 pt-8 pb-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">{getGreeting()}</h1>
            <p className="text-sm text-blue-300">It's your turn to make magic happen</p>
          </div>
          <Avatar className="h-12 w-12 ring-2 ring-blue-500 ring-offset-2 ring-offset-slate-950">
            <AvatarImage src={profile?.profile_image} />
            <AvatarFallback className="bg-gradient-to-br from-blue-600 to-purple-600 text-white font-semibold">
              {getInitials(profile?.full_name)}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Verification Card */}
        <Card className="bg-white/5 backdrop-blur-xl border-white/10 shadow-xl mb-6 overflow-hidden">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="flex-shrink-0">
              <img src={verificationIcon} alt="Verification" className="w-16 h-16" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-white/90 mb-2">
                Verification helps keep this community safe and credible.
              </p>
              <Button 
                size="sm" 
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20"
              >
                Verify Now
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Profile Card */}
      <div className="px-4 mb-6">
        <Card className="bg-white/5 backdrop-blur-xl border-white/10 shadow-2xl overflow-hidden relative">
          {/* Hero Banner */}
          <div className="relative h-48 overflow-hidden">
            <img 
              src={founderHeroBanner} 
              alt="Profile Banner" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
            
            {/* Progress Circle */}
            <div className="absolute top-4 right-4">
              <div className="relative w-16 h-16">
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle 
                    cx="32" 
                    cy="32" 
                    r="28" 
                    stroke="rgba(255,255,255,0.1)" 
                    strokeWidth="4" 
                    fill="none" 
                  />
                  <circle 
                    cx="32" 
                    cy="32" 
                    r="28" 
                    stroke="url(#gradient)" 
                    strokeWidth="4" 
                    fill="none"
                    strokeDasharray={`${(profile?.profile_completion || 80) * 1.76} 176`}
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-bold text-white">{profile?.profile_completion || 80}%</span>
                </div>
              </div>
            </div>
          </div>

          <CardContent className="p-6 pt-4">
            <h2 className="text-2xl font-bold text-white mb-1">
              {profile?.full_name || 'Maya'}
            </h2>
            <p className="text-sm text-blue-300 mb-3">
              {profile?.location || 'Chennai | India'}
            </p>
            <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 mb-4">
              {profile?.role || 'Product Designer'}
            </Badge>
            
            <p className="text-white/80 text-sm mb-4 leading-relaxed">
              {profile?.bio || 'Building the next big thing in FinTech #Fin4Win'}
            </p>

            <div className="mb-6">
              <p className="text-xs text-white/60 mb-2">Looking for:</p>
              <p className="text-sm text-white/90">
                {profile?.looking_for || 'Technical / Engineering / Marketing / Sales (Hustle)'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button className="bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-full">
                👋 Say Hi
              </Button>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-full">
                🚀 Let's Build
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Section */}
      <div className="px-4 mb-6">
        <h3 className="text-lg font-semibold text-white mb-4">Your Startup Metrics</h3>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Card className="bg-white/5 backdrop-blur-xl border-white/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">24</p>
                  <p className="text-xs text-white/60">Connections</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/5 backdrop-blur-xl border-white/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <Rocket className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">3</p>
                  <p className="text-xs text-white/60">Active Ventures</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="px-4 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Recent Activities</h3>
          <Button variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300">
            View All <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
        
        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardContent className="p-4 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-white/90">Profile verified successfully</p>
                <p className="text-xs text-white/50">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Users className="h-4 w-4 text-blue-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-white/90">5 new connection requests</p>
                <p className="text-xs text-white/50">5 hours ago</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/80 backdrop-blur-xl border-t border-white/10 px-4 py-3">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-around relative">
            {/* Glowing background for active item */}
            <div 
              className="absolute h-12 w-12 bg-blue-600/30 rounded-full blur-xl transition-all duration-300"
              style={{
                left: `${navItems.findIndex(item => item.id === activeNav) * 25}%`,
                transform: 'translateX(-50%)'
              }}
            />
            
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveNav(item.id)}
                className="relative flex flex-col items-center gap-1 group"
              >
                <div className={`p-2 rounded-full transition-all duration-300 ${
                  activeNav === item.id 
                    ? 'bg-blue-600 text-white scale-110' 
                    : 'bg-white/5 text-white/60 hover:text-white/90'
                }`}>
                  <item.icon className="h-5 w-5" />
                </div>
                <span className={`text-xs transition-colors ${
                  activeNav === item.id ? 'text-blue-400' : 'text-white/40'
                }`}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
};
