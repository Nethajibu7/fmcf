
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, TrendingUp, Rocket, HandCoins, } from 'lucide-react';
import { Briefcase, ChartNoAxesCombined, Proportions  } from 'lucide-react';

interface PitchdeckVentureCardProps {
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
}

export const PitchdeckVentureCard: React.FC<PitchdeckVentureCardProps> = ({
  ventureName,
  logoUrl,
  category,
  description,
  marketShare,
  stage,
  ask,
  backgroundColor,
}) => {
  return (
    <Card 
      className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 rounded-3xl overflow-hidden group cursor-pointer max-w-sm"
      style={{ backgroundColor }}
    >
      <CardContent className="p-0">
        {/* Fixed-Size Image Section */}
        <div className="w-full h-48 bg-gradient-to-b from-white/10 to-white/5 relative overflow-hidden">
          {logoUrl ? (
            <img 
              src={logoUrl} 
              alt={`${ventureName} logo`}
              className="w-full h-full object-cover"
              onError={(e) => {
                console.error('Failed to load image:', logoUrl);
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                // Show fallback icon
                const fallback = target.nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
          ) : null}
          {/* Fallback placeholder */}
          <div 
            className="w-full h-full flex items-center justify-center bg-white/20"
            style={{ display: logoUrl ? 'none' : 'flex' }}
          >
            <Building2 className="h-16 w-16 text-white/60" />
          </div>
        </div>
        
        {/* Content Section */}
        <div className="p-6 text-white">
          {/* Header */}
          <div className="mb-4">
            <h3 className="text-xl font-bold mb-2 leading-tight">{ventureName}</h3>
            {/* <Badge variant="secondary" className="bg-white/20 text-white border-white/30 text-xs">
              {category}
            </Badge> */}
          </div>

          {/* Description */}
          {description && (
            <p className="text-white/90 text-sm mb-6 line-clamp-3 leading-relaxed">
              {description}
            </p>
          )}

          {/* Metadata Grid */}
          <div className="space-y-4 mb-6">
            <div className="flex items-start space-x-3">
              <div className="flex flex-col">
                <p className="text-xs text-white/70 mb-1 flex items-center space-x-1">
                  <Briefcase className="h-3.5 w-3.5 text-white/70" />
                  <span>Category</span>
                </p>
                <p className="text-sm font-semibold text-white">{category}</p>
              </div>
            </div>

             <div className="flex items-start space-x-3">
              <div className="flex flex-col">
                <p className="text-xs text-white/70 mb-1 flex items-center space-x-1">
                  <ChartNoAxesCombined className="h-3.5 w-3.5 text-white/70" />
                  <span>Market Share</span>
                </p>
                <p className="text-sm font-semibold text-white">{marketShare}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex flex-col">
                <p className="text-xs text-white/70 mb-1 flex items-center space-x-1">
                  <Proportions  className="h-3.5 w-3.5 text-white/70" />
                  <span>Stage</span>
                </p>
                <p className="text-sm font-semibold text-white">{stage}</p>
              </div>
            </div>

          {/* Ask Section */}
          <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
            <div className="flex items-start space-x-3">
              <HandCoins  className="h-4 w-4 text-white/80 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-white/70 mb-1">Ask</p>
                <p className="text-sm font-medium leading-relaxed">{ask}</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
