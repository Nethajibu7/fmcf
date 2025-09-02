
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Cloud } from 'lucide-react';

interface VentureCardProps {
  venture: {
    id: string;
    venture_name: string;
    tagline?: string;
    industry?: string;
    logo_url?: string;
    image_url?: string;
    created_at: string;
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

  return (
    <Card className="bg-white rounded-2xl shadow-sm border-0 hover:shadow-lg transition-all duration-300 overflow-hidden">
      <CardContent className="p-0">
        {/* Header with Logo/Icon */}
        <div className={`relative w-full h-[10rem] flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-500 to-blue-600`}>
          {venture.image_url && (
            <img 
              src={venture.image_url} 
              alt={venture.venture_name}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          
          {/* Weather Icon positioned at center-left */}
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
            <Cloud className="w-8 h-8 text-white opacity-80" />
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
        <div className="p-6 text-white" style={{ backgroundColor: isUserCreated ? '#205CD3' : undefined }}>
          {/* Industry/Category Tag */}
          {venture.industry && (
            <div className="mb-3">
              <span className="text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                {venture.industry}
              </span>
            </div>
          )}
          
          {/* Venture Name */}
          <h3 className="font-bold text-white text-xl mb-2 line-clamp-2">
            {venture.venture_name}
          </h3>
        
          {/* View Venture Button */}
          <Button 
            onClick={() => onViewVenture?.(venture)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 font-medium transition-colors duration-200"
          >
            View Venture
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
