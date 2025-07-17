import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface PitchdeckSlide {
  id: string;
  venture_name: string;
  logo_url?: string;
  category: string;
  description?: string;
  market_share: string;
  stage: string;
  ask: string;
  background_color: string;
  created_at: string;
  user_id: string;
}

interface MobileVentureCarouselProps {
  slides: PitchdeckSlide[];
}

export const MobileVentureCarousel: React.FC<MobileVentureCarouselProps> = ({ slides }) => {
  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex space-x-3" style={{ width: 'max-content' }}>
        {slides.map((slide) => (
          <Card 
            key={slide.id} 
            className="flex-shrink-0 w-56 sm:w-64 rounded-2xl shadow-sm border-0 overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${slide.background_color}, #6366f1)` }}
          >
            <CardContent className="p-4 text-white">
              {/* Logo Section */}
              <div className="flex items-center justify-center mb-3">
                {slide.logo_url ? (
                  <img 
                    src={slide.logo_url} 
                    alt={slide.venture_name}
                    className="h-12 w-12 rounded-lg object-cover bg-white p-1"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-lg bg-white/20 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">
                      {slide.venture_name.charAt(0)}
                    </span>
                  </div>
                )}
              </div>

              {/* Company Name */}
              <h3 className="font-bold text-center text-white mb-2 text-sm">
                {slide.venture_name}
              </h3>

              {/* Category Badge */}
              <div className="flex justify-center mb-3">
                <Badge 
                  variant="secondary" 
                  className="bg-white/20 text-white border-white/30 text-xs px-2 py-1"
                >
                  {slide.category}
                </Badge>
              </div>

              {/* Description */}
              {slide.description && (
                <p className="text-white/90 text-xs text-center mb-3 line-clamp-2">
                  {slide.description}
                </p>
              )}

              {/* Info Grid */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-white/80 text-xs">Stage:</span>
                  <span className="text-white font-medium text-xs">{slide.stage}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-white/80 text-xs">Ask:</span>
                  <span className="text-white font-medium text-xs">{slide.ask}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-white/80 text-xs">Market:</span>
                  <span className="text-white font-medium text-xs">{slide.market_share}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};