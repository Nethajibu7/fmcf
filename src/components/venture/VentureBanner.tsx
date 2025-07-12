
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface VentureBannerProps {
  venture: {
    venture_name: string;
    category: string;
    description: string;
    logo_url?: string;
  };
  isEditMode: boolean;
  onEdit: () => void;
  onBack: () => void;
  onInputChange: (field: string, value: string) => void;
}

export const VentureBanner: React.FC<VentureBannerProps> = ({
  venture,
  isEditMode,
  onEdit,
  onBack,
  onInputChange
}) => {
  return (
    <div className="relative h-80 overflow-hidden rounded-t-3xl">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1625246333195-78d9c38ad449?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80")',
        }}
      >
        <div className="absolute inset-0 bg-black/40"></div>
      </div>

      {/* Back Button */}
      <div className="absolute top-6 left-6 z-20">
        <Button
          onClick={onBack}
          variant="ghost"
          className="text-white hover:bg-white/20 border border-white/30 backdrop-blur-sm rounded-full"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </div>

      {/* Edit Button */}
      {!isEditMode && (
        <div className="absolute top-6 right-6 z-20">
          <Button
            onClick={onEdit}
            variant="ghost"
            className="text-white hover:bg-white/20 border border-white/30 backdrop-blur-sm rounded-full"
          >
            <Edit className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Venture Info Overlay */}
      <div className="absolute bottom-6 left-6 z-10 text-white">
        <div className="flex items-center space-x-4">
          {/* Logo */}
          <div className="w-20 h-20 rounded-full bg-black flex items-center justify-center flex-shrink-0 overflow-hidden border-4 border-white/20">
            {venture.logo_url ? (
              <img 
                src={venture.logo_url} 
                alt={venture.venture_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center">
                <div className="text-blue-400 text-lg font-bold mb-1">Agroptima</div>
                <div className="w-8 h-0.5 bg-yellow-400 rounded mx-auto"></div>
              </div>
            )}
          </div>

          {/* Venture Details */}
          <div>
            <div className="mb-3">  
              <Badge className="bg-blue-500/80 text-white text-sm px-3 py-1 border-0 backdrop-blur-sm">
                {isEditMode ? (
                  <Input
                    value={venture.category}
                    onChange={(e) => onInputChange('category', e.target.value)}
                    className="h-6 text-sm bg-transparent border-none p-0 text-white font-medium"
                  />
                ) : (
                  venture.category
                )}
              </Badge>
            </div>
            
            <h1 className="text-4xl font-bold text-white mb-2">
              {isEditMode ? (
                <Input
                  value={venture.venture_name}
                  onChange={(e) => onInputChange('venture_name', e.target.value)}
                  className="text-4xl font-bold bg-transparent border-none p-0 text-white"
                />
              ) : (
                venture.venture_name
              )}
            </h1>
            
            <p className="text-white/90 text-lg">
              {isEditMode ? (
                <Input
                  value={venture.description}
                  onChange={(e) => onInputChange('description', e.target.value)}
                  className="text-lg bg-transparent border-none p-0 text-white/90"
                  placeholder="Smart Roots. Stronger Harvests."
                />
              ) : (
                venture.description
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
