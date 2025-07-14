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
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <Card
        className="border-0 shadow-2xl rounded-3xl overflow-hidden max-w-md w-full animate-scale-in transform transition-all duration-300"
        style={{ backgroundColor }}
      >
        <CardContent className="p-6 relative">
          {/* Close Button - Bottom Left */}
          <button
            onClick={onClose}
            className="absolute bottom-6 left-6 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Connect Button - Bottom Right */}
          <button
            onClick={onConnect}
            className="absolute bottom-6 right-6 bg-white/20 backdrop-blur-sm rounded-full px-4 py-3 flex items-center space-x-2 text-white hover:bg-white/30 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <div className="flex -space-x-2">
              <Avatar className="w-6 h-6 border-2 border-white">
                <AvatarFallback className="bg-blue-500 text-white text-xs">U</AvatarFallback>
              </Avatar>
              <Avatar className="w-6 h-6 border-2 border-white">
                <AvatarFallback className="bg-purple-500 text-white text-xs">F</AvatarFallback>
              </Avatar>
            </div>
            <Crown className="h-4 w-4 text-yellow-300" />
            <span className="text-sm font-medium">Connect</span>
          </button>

          {/* Image Section */}
          <div className="w-full h-56 bg-gradient-to-b from-white/10 to-white/5 relative overflow-hidden rounded-[20px] mb-6">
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
              <Building2 className="h-20 w-20 text-white/60" />
            </div>
          </div>

          {/* Content Section */}
          <div className="text-white mb-20">
            {/* Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-3 leading-tight">{ventureName}</h2>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30 text-sm">
                {category}
              </Badge>
            </div>

            {/* Description */}
            {description && (
              <p className="text-white/90 text-base mb-8 leading-relaxed">
                {description}
              </p>
            )}

            {/* Metadata Grid */}
            <div className="grid grid-cols-1 gap-6 mb-8">
              {/* Category */}
              <div className="flex items-start space-x-3">
                <Briefcase className="h-5 w-5 text-white/70 mt-1" />
                <div>
                  <p className="text-sm text-white/70 mb-1">Category</p>
                  <p className="text-base font-semibold text-white">{category}</p>
                </div>
              </div>

              {/* Market Share */}
              <div className="flex items-start space-x-3">
                <BarChart className="h-5 w-5 text-white/70 mt-1" />
                <div>
                  <p className="text-sm text-white/70 mb-1">Market Share</p>
                  <p className="text-base font-semibold text-white">{marketShare}</p>
                </div>
              </div>

              {/* Stage */}
              <div className="flex items-start space-x-3">
                <Proportions className="h-5 w-5 text-white/70 mt-1" />
                <div>
                  <p className="text-sm text-white/70 mb-1">Stage</p>
                  <p className="text-base font-semibold text-white">{stage}</p>
                </div>
              </div>

              {/* Ask Section */}
              <div className="flex items-start space-x-3">
                <HandCoins className="h-5 w-5 text-white/80 mt-1" />
                <div>
                  <p className="text-sm text-white/70 mb-1">Ask</p>
                  <p className="text-base font-medium leading-relaxed">{ask}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};