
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
    created_at: string;
  };
  onViewVenture: (venture: any) => void;
}

export const VentureCard: React.FC<VentureCardProps> = ({ venture, onViewVenture }) => {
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

  return (
    <Card className="bg-white rounded-2xl shadow-sm border-0 hover:shadow-lg transition-all duration-300 overflow-hidden">
      <CardContent className="p-0">
        {/* Header with Logo/Icon */}
        <div className={`relative w-full h-32 bg-gradient-to-br ${getGradientColor(venture.venture_name)} flex items-center justify-center`}>
          <div className="text-center">
            {/* Logo or placeholder - circular design */}
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-2 border-2 border-white/30 overflow-hidden">
              <div>
                <img 
                  src={venture.logo_url || "/placeholder.svg"} 
                  alt={venture.venture_name}
                  className="w-full h-full object-cover rounded-full"
                  onError={(e) => {
                    // Hide image and show initials on error
                    e.currentTarget.style.display = 'none';
                    const initialsSpan = e.currentTarget.nextElementSibling as HTMLElement;
                    if (initialsSpan) initialsSpan.style.display = 'block';
                  }}
                />
                <span 
                  className="text-white text-xl font-bold"
                  style={{ display: venture.logo_url ? 'none' : 'block' }}
                >
                  {getInitials(venture.venture_name)}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Card Content */}
        <div className="p-6">
          {/* Industry/Category Tag */}
          {venture.industry && (
            <div className="mb-3">
              <span className="text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                {venture.industry}
              </span>
            </div>
          )}
          
          {/* Venture Name */}
          <h3 className="font-bold text-gray-900 text-xl mb-2 line-clamp-2">
            {venture.venture_name}
          </h3>
          
          {/* Tagline */}
          {venture.tagline && (
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">
              {venture.tagline}
            </p>
          )}
          
          {/* View Venture Button */}
          <Button 
            onClick={() => onViewVenture(venture)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 font-medium transition-colors duration-200"
          >
            View Venture
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
