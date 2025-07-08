
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Settings } from 'lucide-react';

interface VentureBannerProps {
  venture: {
    id: string;
    venture_name: string;
    category: string;
    description: string;
    logo_url?: string;
    amount_raised: string;
    fundraising_text: string;
  };
  onEditClick: () => void;
}

export const VentureBanner: React.FC<VentureBannerProps> = ({ venture, onEditClick }) => {
  return (
    <div className="relative h-80 overflow-hidden rounded-t-3xl">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1625246333195-78d9c38ad449?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80")',
        }}
      >
        {/* Overlay for better readability */}
        <div className="absolute inset-0 bg-black/20"></div>
      </div>

      {/* Content Container */}
      <div className="relative z-10 flex items-center justify-between h-full p-8">
        {/* Left Side - Venture Info Card */}
        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl rounded-2xl max-w-md">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              {/* Logo */}
              <div className="w-16 h-16 rounded-full bg-black flex items-center justify-center flex-shrink-0 overflow-hidden">
                {venture.logo_url ? (
                  <img 
                    src={venture.logo_url} 
                    alt={venture.venture_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center">
                    <div className="text-blue-400 text-sm font-bold mb-1">Agroptima</div>
                    <div className="w-6 h-0.5 bg-yellow-400 rounded mx-auto"></div>
                  </div>
                )}
              </div>

              {/* Venture Details */}
              <div className="flex-1">
                <Badge className="bg-blue-100 text-blue-600 text-sm px-3 py-1 mb-3 border-0">
                  {venture.category}
                </Badge>
                
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {venture.venture_name}
                </h2>
                
                <p className="text-gray-600 text-sm leading-relaxed">
                  {venture.description}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Side - Info Boxes and Edit Button */}
        <div className="flex items-center space-x-4">
          {/* Info Boxes */}
          <div className="flex space-x-4">
            {/* Left Box */}
            <Card className="bg-blue-600 text-white border-0 min-w-[200px] rounded-2xl shadow-xl">
              <CardContent className="p-6">
                <div className="text-white text-sm font-medium leading-relaxed">
                  {venture.fundraising_text.split('\n').map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Center Box (Highlighted) */}
            <Card className="bg-gradient-to-br from-blue-600 to-blue-700 text-white border-0 min-w-[160px] rounded-2xl shadow-2xl ring-2 ring-blue-300/50">
              <CardContent className="p-6 text-center">
                <div className="text-white/80 text-xs mb-2">Amount Raised:</div>
                <div className="text-2xl font-bold">{venture.amount_raised}</div>
              </CardContent>
            </Card>

            {/* Right Box */}
            <Card className="bg-blue-600 text-white border-0 min-w-[200px] rounded-2xl shadow-xl">
              <CardContent className="p-6">
                <div className="text-white text-sm font-medium leading-relaxed">
                  {venture.fundraising_text.split('\n').map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Edit Button */}
          <Button
            onClick={onEditClick}
            className="bg-black hover:bg-gray-800 text-white rounded-full px-8 py-4 shadow-2xl transition-all duration-300 hover:shadow-3xl flex items-center space-x-2"
          >
            <Settings className="w-4 h-4" />
            <span className="font-medium">Edit Venture</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
