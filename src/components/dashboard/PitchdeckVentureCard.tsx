
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, TrendingUp, Rocket, DollarSign } from 'lucide-react';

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
      className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 rounded-3xl overflow-hidden group cursor-pointer"
      style={{ backgroundColor }}
    >
      <CardContent className="p-0">
        {/* Logo/Image Section */}
        {logoUrl && (
          <div className="h-32 bg-gradient-to-b from-white/20 to-transparent flex items-center justify-center">
            <img 
              src={logoUrl} 
              alt={`${ventureName} logo`}
              className="h-20 w-20 object-cover rounded-2xl bg-white/90 p-2"
            />
          </div>
        )}
        
        {/* Content Section */}
        <div className="p-6 text-white">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold mb-1">{ventureName}</h3>
              <div className="flex items-center space-x-2">
                <Building2 className="h-4 w-4 opacity-80" />
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30 text-xs">
                  {category}
                </Badge>
              </div>
            </div>
          </div>

          {/* Description */}
          {description && (
            <p className="text-white/90 text-sm mb-4 line-clamp-2 leading-relaxed">
              {description}
            </p>
          )}

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 gap-3 mb-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 opacity-80" />
              <div>
                <p className="text-xs text-white/70">Market Share</p>
                <p className="text-sm font-semibold">{marketShare}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Rocket className="h-4 w-4 opacity-80" />
              <div>
                <p className="text-xs text-white/70">Stage</p>
                <p className="text-sm font-semibold">{stage}</p>
              </div>
            </div>
          </div>

          {/* Ask Section */}
          <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
            <div className="flex items-start space-x-2">
              <DollarSign className="h-4 w-4 opacity-80 mt-0.5" />
              <div>
                <p className="text-xs text-white/70 mb-1">Funding Ask</p>
                <p className="text-sm font-medium leading-relaxed">{ask}</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
