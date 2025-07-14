import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  BarChart,
  HandCoins,
  Briefcase,
  Proportions,
  X,
  Heart,
  Share2,
  Bookmark,
  Sparkles,
} from 'lucide-react';

interface FloatingDashboardPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: () => void;
  onLike: () => void;
  onShare: () => void;
  onBookmark: () => void;
  venture?: {
    id: string;
    ventureName: string;
    logoUrl?: string;
    category: string;
    description?: string;
    marketShare: string;
    stage: string;
    ask: string;
    backgroundColor: string;
    founderName?: string;
    founderAvatar?: string;
  };
}

export const FloatingDashboardPopup: React.FC<FloatingDashboardPopupProps> = ({
  isOpen,
  onClose,
  onConnect,
  onLike,
  onShare,
  onBookmark,
  venture = {
    id: '1',
    ventureName: 'Agroptima',
    category: 'AgroTech Solutions',
    description: 'Revolutionizing agriculture with AI-powered crop monitoring and precision farming tools for sustainable food production.',
    marketShare: '$2.1 Billion',
    stage: 'Beta',
    ask: 'Raising $250000 to reach milestones',
    backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    founderName: 'Alex Rodriguez',
    founderAvatar: '',
  }
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xl z-[100] flex items-center justify-center p-4 animate-fade-in">
      <div className="relative">
        {/* Floating sparkles animation */}
        <div className="absolute -top-8 -left-8 animate-bounce">
          <Sparkles className="h-6 w-6 text-yellow-400 opacity-60" />
        </div>
        <div className="absolute -top-4 -right-6 animate-bounce" style={{ animationDelay: '0.5s' }}>
          <Sparkles className="h-4 w-4 text-blue-400 opacity-40" />
        </div>
        <div className="absolute -bottom-6 -left-4 animate-bounce" style={{ animationDelay: '1s' }}>
          <Sparkles className="h-5 w-5 text-purple-400 opacity-50" />
        </div>

        {/* Main popup card */}
        <div
          className="bg-gradient-to-br from-blue-500 via-purple-500 to-purple-600 rounded-[28px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.4)] max-w-md w-full animate-scale-in transform transition-all duration-700 relative overflow-hidden border border-white/10"
          style={{ 
            background: venture.backgroundColor || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            boxShadow: '0 32px 64px -12px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05), inset 0 1px 0 rgba(255,255,255,0.1)'
          }}
        >
          {/* Close button - floating outside */}
          <button
            onClick={onClose}
            className="absolute -top-4 -right-4 w-12 h-12 bg-white/95 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-700 hover:bg-white hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-xl z-10 border border-gray-200"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Founder info bar */}
          <div className="bg-black/20 backdrop-blur-sm p-4 flex items-center space-x-3 border-b border-white/10">
            <Avatar className="w-8 h-8 ring-2 ring-white/30">
              <AvatarImage src={venture.founderAvatar} />
              <AvatarFallback className="bg-white/20 text-white text-sm font-medium">
                {venture.founderName?.split(' ').map(n => n[0]).join('') || 'AR'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="text-white/90 text-sm font-medium">{venture.founderName || 'Alex Rodriguez'}</p>
              <p className="text-white/60 text-xs">Founder & CEO</p>
            </div>
            <Badge className="bg-yellow-400/90 text-black text-xs px-2 py-1 rounded-full font-medium">
              Founder
            </Badge>
          </div>

          {/* Logo section */}
          <div className="bg-black/80 p-8 flex flex-col items-center justify-center">
            {venture.logoUrl ? (
              <img
                src={venture.logoUrl}
                alt={`${venture.ventureName} logo`}
                className="w-20 h-20 object-contain mb-3 drop-shadow-lg"
              />
            ) : (
              <div className="w-20 h-20 flex items-center justify-center mb-3">
                <Building2 className="h-16 w-16 text-green-400 drop-shadow-lg" />
              </div>
            )}
            <h1 className="text-white text-2xl font-bold tracking-tight">{venture.ventureName}</h1>
          </div>

          {/* Content section */}
          <div className="p-6 text-white">
            {/* Company tagline */}
            <div className="mb-5">
              <h2 className="text-lg font-semibold mb-2 text-white/95">{venture.category}</h2>
              {venture.description && (
                <p className="text-white/80 text-sm leading-relaxed">
                  {venture.description}
                </p>
              )}
            </div>

            {/* Metrics grid */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                <Briefcase className="h-5 w-5 text-white/70 mx-auto mb-2" />
                <p className="text-xs text-white/60 mb-1">Category</p>
                <p className="text-sm font-semibold text-white truncate">Startup</p>
              </div>

              <div className="text-center bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                <BarChart className="h-5 w-5 text-white/70 mx-auto mb-2" />
                <p className="text-xs text-white/60 mb-1">Market</p>
                <p className="text-sm font-semibold text-white truncate">{venture.marketShare}</p>
              </div>

              <div className="text-center bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                <Proportions className="h-5 w-5 text-white/70 mx-auto mb-2" />
                <p className="text-xs text-white/60 mb-1">Stage</p>
                <p className="text-sm font-semibold text-white truncate">{venture.stage}</p>
              </div>
            </div>

            {/* Ask section */}
            <div className="mb-6 bg-white/5 rounded-xl p-4 backdrop-blur-sm border border-white/10">
              <div className="flex items-center space-x-2 mb-2">
                <HandCoins className="h-4 w-4 text-green-400" />
                <p className="text-xs text-white/70 font-medium uppercase tracking-wide">Funding Ask</p>
              </div>
              <p className="text-sm font-medium leading-relaxed text-white/95">{venture.ask}</p>
            </div>

            {/* Action buttons */}
            <div className="flex justify-between items-center">
              {/* Interaction buttons */}
              <div className="flex space-x-2">
                <button
                  onClick={onLike}
                  className="w-10 h-10 bg-white/15 hover:bg-white/25 backdrop-blur-sm rounded-xl flex items-center justify-center text-white transition-all duration-200 hover:scale-105"
                >
                  <Heart className="h-4 w-4" />
                </button>
                <button
                  onClick={onShare}
                  className="w-10 h-10 bg-white/15 hover:bg-white/25 backdrop-blur-sm rounded-xl flex items-center justify-center text-white transition-all duration-200 hover:scale-105"
                >
                  <Share2 className="h-4 w-4" />
                </button>
                <button
                  onClick={onBookmark}
                  className="w-10 h-10 bg-white/15 hover:bg-white/25 backdrop-blur-sm rounded-xl flex items-center justify-center text-white transition-all duration-200 hover:scale-105"
                >
                  <Bookmark className="h-4 w-4" />
                </button>
              </div>

              {/* Connect button */}
              <button
                onClick={onConnect}
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full px-6 py-3 flex items-center space-x-3 text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20"
              >
                <div className="flex -space-x-1">
                  <Avatar className="w-6 h-6 border border-white">
                    <AvatarFallback className="bg-blue-500 text-white text-xs">U</AvatarFallback>
                  </Avatar>
                  <Avatar className="w-6 h-6 border border-white">
                    <AvatarFallback className="bg-purple-500 text-white text-xs">F</AvatarFallback>
                  </Avatar>
                </div>
                <span className="text-sm font-medium">Connect</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};