import React from 'react';
import { Home, Search, MessageCircle, User, Bell, Handshake, Rocket } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import profileCardBg from '@/assets/profile-card-bg.jpg';
import verificationIllustration from '@/assets/verification-illustration.png';

export const MobileFounderDashboard = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 pb-24 overflow-hidden">
      {/* Glowing background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-64 h-64 bg-blue-500/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-40 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-[120px]" />
      </div>

      {/* Content */}
      <div className="relative z-10 px-6 pt-12 pb-8 space-y-6">
        {/* Header Section */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Good Morning!</h1>
            <p className="text-slate-400 text-sm">It's your turn to make magic happen</p>
          </div>
          <Avatar className="h-14 w-14 border-2 border-blue-500/50 shadow-lg shadow-blue-500/20">
            <AvatarFallback className="bg-gradient-to-br from-blue-600 to-purple-600 text-white font-semibold text-lg">
              SK
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Verification Card */}
        <Card className="relative overflow-hidden backdrop-blur-xl bg-slate-800/40 border-slate-700/50 shadow-2xl rounded-3xl p-6">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <p className="text-white font-semibold text-base mb-3 leading-snug">
                Verification helps keep this community safe and credible.
              </p>
              <Button 
                size="sm"
                className="bg-slate-700/80 hover:bg-slate-600/80 text-white rounded-full px-6 border border-slate-600/50"
              >
                Verify Now
              </Button>
            </div>
            <div className="flex-shrink-0 w-24 h-24">
              <img 
                src={verificationIllustration} 
                alt="Verification" 
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </Card>

        {/* Main Profile Card */}
        <Card className="relative overflow-hidden backdrop-blur-xl bg-slate-800/40 border-slate-700/50 shadow-2xl rounded-3xl">
          {/* Background Image */}
          <div className="relative h-56 overflow-hidden rounded-t-3xl">
            <img 
              src={profileCardBg} 
              alt="Profile background" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/50 to-slate-900/90" />
            
            {/* Progress Badge */}
            <div className="absolute top-4 right-4 flex items-center justify-center w-16 h-16 rounded-full bg-slate-900/80 backdrop-blur-sm border-2 border-blue-500/50 shadow-lg shadow-blue-500/30">
              <div className="relative">
                <svg className="w-14 h-14 transform -rotate-90">
                  <circle 
                    cx="28" 
                    cy="28" 
                    r="24" 
                    stroke="currentColor" 
                    strokeWidth="3" 
                    fill="none" 
                    className="text-slate-700"
                  />
                  <circle 
                    cx="28" 
                    cy="28" 
                    r="24" 
                    stroke="currentColor" 
                    strokeWidth="3" 
                    fill="none" 
                    strokeDasharray={`${2 * Math.PI * 24}`}
                    strokeDashoffset={`${2 * Math.PI * 24 * (1 - 0.8)}`}
                    className="text-blue-500 transition-all duration-300"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm">
                  80%
                </span>
              </div>
            </div>
          </div>

          {/* Profile Info */}
          <div className="p-6 space-y-4">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Maya</h2>
              <p className="text-slate-400 text-sm mb-2">Chennai | India</p>
              <p className="text-blue-400 text-sm font-medium">Product Designer</p>
            </div>

            <p className="text-white text-sm leading-relaxed">
              Building the next big thing in FinTech <span className="text-blue-400">#Fin4Win</span>
            </p>

            <div className="pt-2">
              <p className="text-slate-400 text-xs font-medium mb-2">LOOKING FOR</p>
              <p className="text-white text-sm">
                Technical / Engineering / Marketing / Sales (Hustle)
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <Button 
                className="w-full bg-slate-700/60 hover:bg-slate-600/60 text-white rounded-2xl h-12 text-base font-medium backdrop-blur-sm border border-slate-600/50"
              >
                <Handshake className="w-5 h-5 mr-2" />
                Say Hi
              </Button>
              <Button 
                className="w-full bg-slate-700/60 hover:bg-slate-600/60 text-white rounded-2xl h-12 text-base font-medium backdrop-blur-sm border border-slate-600/50"
              >
                <Rocket className="w-5 h-5 mr-2" />
                Let's Build
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-md z-50">
        <nav className="relative overflow-hidden backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-[2rem] px-6 py-4 shadow-2xl">
          {/* Glow effect for active item */}
          <div className="absolute left-8 top-1/2 -translate-y-1/2 w-12 h-12 bg-blue-500/30 rounded-full blur-xl" />
          
          <div className="relative flex items-center justify-around">
            {/* Home - Active */}
            <button className="relative flex flex-col items-center gap-1 group">
              <div className="p-3 rounded-2xl bg-blue-500/20 border border-blue-500/30">
                <Home className="w-5 h-5 text-blue-400" />
              </div>
              <div className="absolute -bottom-1 w-1 h-1 rounded-full bg-blue-400" />
            </button>

            {/* Search */}
            <button className="flex flex-col items-center gap-1 group">
              <div className="p-3 rounded-2xl hover:bg-slate-700/40 transition-colors">
                <Search className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
              </div>
            </button>

            {/* Messages */}
            <button className="flex flex-col items-center gap-1 group">
              <div className="p-3 rounded-2xl hover:bg-slate-700/40 transition-colors">
                <MessageCircle className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
              </div>
            </button>

            {/* Profile */}
            <button className="flex flex-col items-center gap-1 group">
              <div className="p-3 rounded-2xl hover:bg-slate-700/40 transition-colors">
                <User className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
              </div>
            </button>

            {/* Notifications */}
            <button className="flex flex-col items-center gap-1 group">
              <div className="p-3 rounded-2xl hover:bg-slate-700/40 transition-colors">
                <Bell className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
              </div>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
};
