import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  BarChart,
  HandCoins,
  Briefcase,
  Proportions,
  X,
  Users,
  Crown,
} from 'lucide-react';

interface VentureCardPopupProps {
  id: string;
  ventureName: string;
  logoUrl?: string;
  category: string;
  description?: string;
  marketShare: string;
  stage: string;
  ask: string;
  backgroundColor: string;
  createdAt: string;
  isOpen: boolean;
  onClose: () => void;
  onConnect: () => void;
}

export const VentureCardPopup: React.FC<VentureCardPopupProps> = ({
  ventureName,
  logoUrl,
  category,
  description,
  marketShare,
  stage,
  ask,
  backgroundColor,
  isOpen,
  onClose,
  onConnect,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="relative w-full max-w-md mx-auto animate-scale-in">
        {/* Close Button - Top Right */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/50 hover:bg-black/70 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Main Card */}
        <div
          className="rounded-[32px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.4)] w-full relative overflow-hidden"
          style={{ backgroundColor }}
        >
          {/* Logo Section - Dark overlay at top */}
          <div className="bg-black/40 backdrop-blur-sm rounded-t-[32px] p-8 flex flex-col items-center justify-center min-h-[200px]">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`${ventureName} logo`}
                className="w-20 h-20 object-contain mb-4 rounded-2xl"
                onError={(e) => {
                  console.error('Failed to load image:', logoUrl);
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
            ) : null}
            <div
              className="w-20 h-20 flex items-center justify-center mb-4 bg-white/10 rounded-2xl"
              style={{ display: logoUrl ? 'none' : 'flex' }}
            >
              <Building2 className="h-12 w-12 text-white/80" />
            </div>
            <h1 className="text-white text-2xl font-bold mb-2">{ventureName}</h1>
            <Badge 
              className="bg-white/20 text-white border-white/30 text-sm px-3 py-1"
            >
              {category}
            </Badge>
          </div>

          {/* Content Section */}
          <div className="p-8 text-white">
            {/* Description */}
            {description && (
              <div className="mb-6">
                <p className="text-white/90 text-base leading-relaxed">
                  {description}
                </p>
              </div>
            )}

            {/* Metadata Grid */}
            <div className="grid grid-cols-3 gap-6 mb-8">
              {/* Market Share */}
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <BarChart className="h-5 w-5 text-white/70" />
                </div>
                <p className="text-xs text-white/70 mb-1">Market Share</p>
                <p className="text-base font-semibold text-white">{marketShare}</p>
              </div>

              {/* Stage */}
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Proportions className="h-5 w-5 text-white/70" />
                </div>
                <p className="text-xs text-white/70 mb-1">Stage</p>
                <p className="text-base font-semibold text-white">{stage}</p>
              </div>

              {/* Category */}
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Briefcase className="h-5 w-5 text-white/70" />
                </div>
                <p className="text-xs text-white/70 mb-1">Category</p>
                <p className="text-base font-semibold text-white truncate">{category}</p>
              </div>
            </div>

            {/* Ask Section */}
            <div className="mb-8">
              <div className="flex items-center space-x-2 mb-3">
                <HandCoins className="h-5 w-5 text-white/80" />
                <p className="text-sm text-white/70 font-medium">Ask</p>
              </div>
              <p className="text-base font-medium leading-relaxed text-white/95">{ask}</p>
            </div>

            {/* Connect Button */}
            <div className="flex justify-center">
              <button
                onClick={onConnect}
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-2xl px-8 py-4 flex items-center space-x-3 text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 border border-white/20"
              >
                <div className="flex -space-x-2">
                  <Avatar className="w-8 h-8 border-2 border-white">
                    <AvatarFallback className="bg-blue-500 text-white text-sm">U</AvatarFallback>
                  </Avatar>
                  <Avatar className="w-8 h-8 border-2 border-white">
                    <AvatarFallback className="bg-purple-500 text-white text-sm">F</AvatarFallback>
                  </Avatar>
                </div>
                <span className="font-medium">Connect</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};