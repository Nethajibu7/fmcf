import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MessageCircle, Briefcase, Home, Users, Bell } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

interface FounderProfile {
  id: string;
  full_name: string;
  role?: string;
  tagline?: string;
  bio?: string;
  skills?: string[];
  profile_image_url?: string;
  match_score?: number;
}

export const MobileSwipeView: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<FounderProfile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userInitials, setUserInitials] = useState('');
  const [greeting, setGreeting] = useState('Good Morning!');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning!');
    else if (hour < 18) setGreeting('Good Afternoon!');
    else setGreeting('Good Evening!');
  }, []);

  useEffect(() => {
    const fetchUserAndProfiles = async () => {
      if (!user) return;

      try {
        // Get current user's name for initials
        const { data: userData } = await supabase
          .from('onboarding_data')
          .select('full_name')
          .eq('user_id', user.id)
          .single();

        if (userData?.full_name) {
          const names = userData.full_name.split(' ');
          const initials = names.map(n => n[0]).join('').toUpperCase().slice(0, 2);
          setUserInitials(initials);
        }

        // Fetch other founders for matching - get both basic and detailed profile info
        const { data: foundersData, error } = await supabase
          .from('onboarding_data')
          .select(`
            *,
            founder_profileprogresscircle (
              quick_pitch,
              three_year_vision
            )
          `)
          .neq('user_id', user.id)
          .limit(10);

        if (error) throw error;

        const formattedProfiles: FounderProfile[] = (foundersData || []).map((founder: any) => {
          const profileDetails = founder.founder_profileprogresscircle?.[0];
          return {
            id: founder.user_id,
            full_name: founder.full_name || 'Anonymous Founder',
            role: founder.role || 'Founder',
            tagline: profileDetails?.quick_pitch || 'Building something amazing',
            bio: profileDetails?.three_year_vision || 'Passionate about innovation and creating impact',
            skills: ['Technical / Engineering', 'Marketing / Sales (Hustle)'],
            profile_image_url: null,
            match_score: Math.floor(Math.random() * 20) + 80, // Mock match score 80-100%
          };
        });

        setProfiles(formattedProfiles);
      } catch (error) {
        console.error('Error fetching profiles:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserAndProfiles();
  }, [user]);

  const handleNext = () => {
    if (currentIndex < profiles.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleSayHi = async () => {
    // Handle connection request
    console.log('Say Hi to:', profiles[currentIndex]?.id);
    handleNext();
  };

  const handleLetsBuild = async () => {
    // Handle collaboration request
    console.log('Let\'s Build with:', profiles[currentIndex]?.id);
    handleNext();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#1a1f3a] to-[#0f1222] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  const currentProfile = profiles[currentIndex];

  if (!currentProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#1a1f3a] to-[#0f1222] flex flex-col items-center justify-center px-6 pb-24">
        <div className="text-center text-white">
          <h2 className="text-2xl font-bold mb-4">No more profiles</h2>
          <p className="text-gray-400 mb-6">Check back later for new matches!</p>
          <Button 
            onClick={() => setCurrentIndex(0)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Start Over
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a1f3a] to-[#0f1222] pb-24 overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-8 pb-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-white text-2xl font-bold">{greeting}</h1>
            <p className="text-gray-400 text-sm">It's your turn to make magic happen</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-white font-semibold">
            {userInitials}
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 bg-clip-text text-transparent mb-2">
            Swipe, Match, Launch
          </h2>
          <p className="text-gray-400 text-sm">Swipe through the brightest minds in motion</p>
        </div>
      </div>

      {/* Card Container */}
      <div className="px-6 mb-6">
        <div className="relative bg-gradient-to-b from-gray-800 to-gray-900 rounded-3xl overflow-hidden shadow-2xl">
          {/* Hero Image */}
          <div className="relative h-72 overflow-hidden">
            <img
              src={currentProfile.profile_image_url || '/lovable-uploads/f241072d-2290-4f9d-874c-f28a67f7e03b.png'}
              alt={currentProfile.full_name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent" />
            
            {/* Match Score Badge */}
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 flex items-center space-x-2">
              <span className="text-gray-800 font-bold text-lg">{currentProfile.match_score}%</span>
            </div>
          </div>

          {/* Profile Info */}
          <div className="p-6 pb-8">
            <h3 className="text-white text-2xl font-bold mb-1">{currentProfile.full_name}</h3>
            <p className="text-blue-400 text-sm font-medium mb-2">{currentProfile.role}</p>
            <p className="text-gray-300 text-base mb-4">{currentProfile.tagline}</p>
            <p className="text-gray-400 text-sm mb-4">{currentProfile.bio}</p>
            
            {/* Skills */}
            {currentProfile.skills && currentProfile.skills.length > 0 && (
              <div className="mb-6">
                <p className="text-gray-500 text-xs uppercase tracking-wider mb-2">Skills in:</p>
                <p className="text-gray-300 text-sm">{currentProfile.skills.join(' / ')}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleSayHi}
                className="w-full bg-gray-700 hover:bg-gray-600 text-white rounded-full py-6 text-base font-semibold flex items-center justify-center space-x-2"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Say Hi</span>
              </Button>
              <Button
                onClick={handleLetsBuild}
                className="w-full bg-gray-600 hover:bg-gray-500 text-white rounded-full py-6 text-base font-semibold flex items-center justify-center space-x-2"
              >
                <Briefcase className="w-5 h-5" />
                <span>Let's Build</span>
              </Button>
            </div>
          </div>

          {/* Decorative Arc */}
          <div className="absolute bottom-0 left-0 right-0 h-20 flex items-end justify-center pb-4">
            <svg width="200" height="40" viewBox="0 0 200 40" className="opacity-80">
              <path
                d="M 20 35 Q 100 -10, 180 35"
                fill="none"
                stroke="url(#blueGradient)"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="blueGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="50%" stopColor="#2563eb" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-2 mt-4">
          {profiles.map((_, index) => (
            <div
              key={index}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? 'w-8 bg-blue-500'
                  : index < currentIndex
                  ? 'w-1.5 bg-blue-300'
                  : 'w-1.5 bg-gray-600'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-sm border-t border-gray-800 px-6 py-4">
        <div className="flex items-center justify-around max-w-md mx-auto">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex flex-col items-center space-y-1 p-2 rounded-xl bg-blue-600"
          >
            <Home className="w-6 h-6 text-white" />
          </button>
          <button
            onClick={() => navigate('/ventures')}
            className="flex flex-col items-center space-y-1 p-2 rounded-xl text-gray-400 hover:text-white"
          >
            <Briefcase className="w-6 h-6" />
          </button>
          <button
            onClick={() => navigate('/connections')}
            className="flex flex-col items-center space-y-1 p-2 rounded-xl text-gray-400 hover:text-white"
          >
            <Users className="w-6 h-6" />
          </button>
          <button
            onClick={() => navigate('/connections')}
            className="flex flex-col items-center space-y-1 p-2 rounded-xl text-gray-400 hover:text-white"
          >
            <Users className="w-6 h-6" />
          </button>
          <button className="flex flex-col items-center space-y-1 p-2 rounded-xl text-gray-400 hover:text-white">
            <Bell className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
