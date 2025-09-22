
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface VentureCardProps {
  venture: {
    id: string;
    venture_name: string;
    tagline?: string;
    industry?: string;
    logo_url?: string;
    image_url?: string;
    created_at: string;
    weather_status?: string;
  };
  onViewVenture?: (venture: any) => void;
  isUserCreated?: boolean;
}

export const VentureCard: React.FC<VentureCardProps> = ({ venture, onViewVenture, isUserCreated }) => {
  // Generate a gradient color based on venture name for consistency
  const getGradientColor = (name: string) => {
    const gradients = [
      'from-blue-500 to-green-400',
      'from-purple-500 to-pink-400',
      'from-green-500 to-blue-400',
      'from-orange-500 to-red-400',
      'from-indigo-500 to-purple-400',
      'from-teal-500 to-cyan-400',
    ];
    const index = name.length % gradients.length;
    return gradients[index];
  };

  // Generate initials from venture name
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Get weather emoji from status
  const getWeatherEmoji = (status: string) => {
    switch (status) {
      case 'sunny': return '☀️';
      case 'cloudy': return '☁️';
      case 'stormy': return '⛈️';
      case 'rainy': return '🌧️';
      default: return '🌤️'; // Default weather icon
    }
  };

  return (
    <Card className="bg-white rounded-2xl shadow-sm border-0 hover:shadow-lg transition-all duration-300 overflow-hidden">
      <CardContent className="p-0">
        {/* Header with Logo/Icon */}
        <div className={`relative w-full h-[8rem] flex items-center justify-center overflow-hidden bg-[#000]`}>
          {venture.image_url && (
            <img 
              src={venture.image_url} 
              alt={venture.venture_name}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          
          {/* Weather Status Badge - Always Visible */}
          <div className="absolute top-3 right-3 bg-white backdrop-blur-sm rounded-full w-12 h-12 flex items-center z-[1] justify-center shadow-xl border-2 border-white/50">
            <span className="text-xl">
              {getWeatherEmoji(venture.weather_status || '')}
            </span>
          </div>
          
          <div className="text-center">
            {/* Logo or placeholder - circular design */}
            <div className="w-16 h-16 backdrop-blur-sm !h-full !w-full !rounded-none flex items-center justify-center mx-auto mb-2 overflow-hidden">
               {venture.logo_url ? (
                <img 
                  src={venture.logo_url} 
                  alt={venture.venture_name}
                  className="w-full h-full object-cover"
                />
               ) : (
                <span className="text-white text-xl font-bold">
                  {getInitials(venture.venture_name)}
                </span>
              )}
            </div>
          </div>
        </div>
        
        {/* Card Content */}
        <div className="p-6 !text-white" style={{ backgroundColor: isUserCreated ? '#205CD3' : undefined }}> 
          {/* Industry/Category Tag */}
          {venture.industry && (
            <div className="mb-3">
              <span className="text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                {venture.industry}
              </span>
            </div>
          )}
          
          {/* Venture Name */}
          <h3 className={`font-bold text-xl mb-2 line-clamp-2 ${isUserCreated ? 'text-white' : 'text-black'}`}>
            {venture.venture_name}
          </h3>
        
          {/* View Venture Button */}
            <Button 
              onClick={() => onViewVenture?.(venture)}
              className="w-full bg-blue-600 text-white rounded-xl py-3 font-medium transition-colors duration-200 hover: hover:border-blue-600 bg-blue-600 text-black"
            >
              View Venture
            </Button>
        </div>
      </CardContent>
    </Card>
  );
};
