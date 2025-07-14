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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-lg z-50 flex items-center justify-center p-4 animate-fade-in">
      <div
        className="bg-gradient-to-br from-blue-500 via-purple-500 to-purple-600 rounded-[24px] shadow-[0_20px_40px_-12px_rgba(0,0,0,0.3)] max-w-sm w-full animate-scale-in transform transition-all duration-500 relative overflow-hidden"
      >
        {/* Logo Section - Dark overlay at top */}
        <div className="bg-black/80 rounded-t-[24px] p-6 flex flex-col items-center justify-center h-32">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={`${ventureName} logo`}
              className="w-16 h-16 object-contain mb-2"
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
            className="w-16 h-16 flex items-center justify-center mb-2"
            style={{ display: logoUrl ? 'none' : 'flex' }}
          >
            <Building2 className="h-12 w-12 text-green-400" />
          </div>
          <h1 className="text-white text-xl font-bold">{ventureName}</h1>
        </div>

        {/* Content Section */}
        <div className="p-6 text-white">
          {/* Company Name and Tagline */}
          <div className="mb-4">
            <h2 className="text-lg font-semibold mb-1">{category}</h2>
            {description && (
              <p className="text-white/90 text-sm leading-relaxed mb-4">
                {description}
              </p>
            )}
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            {/* Category */}
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Briefcase className="h-4 w-4 text-white/70" />
              </div>
              <p className="text-xs text-white/70 mb-1">Category</p>
              <p className="text-sm font-semibold text-white truncate">{category}</p>
            </div>

            {/* Market Share */}
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <BarChart className="h-4 w-4 text-white/70" />
              </div>
              <p className="text-xs text-white/70 mb-1">Market Share</p>
              <p className="text-sm font-semibold text-white truncate">{marketShare}</p>
            </div>

            {/* Stage */}
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Proportions className="h-4 w-4 text-white/70" />
              </div>
              <p className="text-xs text-white/70 mb-1">Stage</p>
              <p className="text-sm font-semibold text-white truncate">{stage}</p>
            </div>
          </div>

          {/* Ask Section */}
          <div className="mb-8">
            <div className="flex items-center space-x-2 mb-2">
              <HandCoins className="h-4 w-4 text-white/80" />
              <p className="text-xs text-white/70">Ask</p>
            </div>
            <p className="text-sm font-medium leading-relaxed">{ask}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center">
            {/* Close Button */}
            <button
              onClick={onClose}
              className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Connect Button */}
            <button
              onClick={onConnect}
              className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-3 flex items-center space-x-2 text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105"
            >
              <div className="flex -space-x-1">
                <Avatar className="w-6 h-6 border border-white">
                  <AvatarFallback className="bg-blue-500 text-white text-xs">U</AvatarFallback>
                </Avatar>
                <Avatar className="w-6 h-6 border border-white">
                  <AvatarFallback className="bg-purple-500 text-white text-xs">F</AvatarFallback>
                </Avatar>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};