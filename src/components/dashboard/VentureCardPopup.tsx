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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
      <Card
        className="border-0 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.4)] rounded-3xl overflow-hidden max-w-sm w-full animate-scale-in transform transition-all duration-500 relative"
        style={{ backgroundColor }}
      >
        <CardContent className="p-3 relative">
          {/* Close Button - Bottom Left */}
          <button
            onClick={onClose}
            className="absolute bottom-4 left-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-700 hover:bg-white hover:scale-105 transition-all duration-200 shadow-md hover:shadow-lg z-10"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Connect Button - Bottom Right */}
          <button
            onClick={onConnect}
            className="absolute bottom-4 right-4 bg-white/20 backdrop-blur-sm rounded-full px-3 py-2 flex items-center space-x-2 text-white hover:bg-white/30 transition-all duration-200 shadow-lg hover:shadow-xl z-10"
          >
            <div className="flex -space-x-1">
              <Avatar className="w-5 h-5 border border-white">
                <AvatarFallback className="bg-blue-500 text-white text-xs">U</AvatarFallback>
              </Avatar>
              <Avatar className="w-5 h-5 border border-white">
                <AvatarFallback className="bg-purple-500 text-white text-xs">F</AvatarFallback>
              </Avatar>
            </div>
            <Badge className="bg-yellow-400 text-black text-xs px-1 py-0.5 rounded-full">
              Founder
            </Badge>
          </button>

          {/* Image Section */}
          <div className="w-full h-48 bg-gradient-to-b from-white/10 to-white/5 relative overflow-hidden rounded-[15px]">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`${ventureName} logo`}
                className="w-full h-full object-cover"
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
              className="w-full h-full flex items-center justify-center bg-white/20"
              style={{ display: logoUrl ? 'none' : 'flex' }}
            >
              <Building2 className="h-16 w-16 text-white/60" />
            </div>
          </div>

          {/* Content Section */}
          <div className="p-3 text-white mb-16">
            {/* Header */}
            <div className="mb-4">
              <h3 className="text-xl font-bold mb-2 leading-tight">{ventureName}</h3>
            </div>

            {/* Description */}
            {description && (
              <p className="text-white/90 text-sm mb-6 line-clamp-3 leading-relaxed">
                {description}
              </p>
            )}

            {/* Horizontal Metadata Row */}
            <div className="flex justify-between gap-[1rem] mb-6 flex-wrap">
              {/* Category */}
              <div className="flex items-start space-x-2 min-w-[100px]">
                <Briefcase className="h-4 w-4 text-white/70 mt-0.5" />
                <div>
                  <p className="text-xs text-white/70 mb-1">Category</p>
                  <p className="text-sm font-semibold text-white">{category}</p>
                </div>
              </div>

              {/* Market Share */}
              <div className="flex items-start space-x-2 min-w-[100px]">
                <BarChart className="h-4 w-4 text-white/70 mt-0.5" />
                <div>
                  <p className="text-xs text-white/70 mb-1">Market Share</p>
                  <p className="text-sm font-semibold text-white">{marketShare}</p>
                </div>
              </div>

              {/* Stage */}
              <div className="flex items-start space-x-2 min-w-[100px]">
                <Proportions className="h-4 w-4 text-white/70 mt-0.5" />
                <div>
                  <p className="text-xs text-white/70 mb-1">Stage</p>
                  <p className="text-sm font-semibold text-white">{stage}</p>
                </div>
              </div>
            </div>

            {/* Ask Section */}
            <div>
              <div className="flex items-start space-x-3">
                <HandCoins className="h-4 w-4 text-white/80 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-white/70 mb-1">Ask</p>
                  <p className="text-sm font-medium leading-relaxed">{ask}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};