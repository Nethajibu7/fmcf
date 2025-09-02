import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Cloud } from 'lucide-react';

interface WeatherCardProps {
  weather: {
    id: string;
    temperature: string;
    condition: string;
    location: string;
    humidity?: string;
    windSpeed?: string;
    created_at: string;
  };
  onViewWeather?: (weather: any) => void;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ weather, onViewWeather }) => {
  return (
    <Card className="bg-white rounded-2xl shadow-sm border-0 hover:shadow-lg transition-all duration-300 overflow-hidden">
      <CardContent className="p-0">
        {/* Header with Weather Icon */}
        <div className="relative w-full h-[10rem] flex items-center justify-center overflow-hidden bg-gradient-to-br from-sky-400 to-blue-500">
          <div className="text-center">
            <div className="w-16 h-16 backdrop-blur-sm flex items-center justify-center mx-auto mb-2 overflow-hidden">
              <Cloud className="w-12 h-12 text-white" />
            </div>
          </div>
        </div>
        
        {/* Card Content */}
        <div className="p-6">
          {/* Location */}
          <div className="mb-3">
            <span className="text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
              {weather.location}
            </span>
          </div>
          
          {/* Temperature & Condition */}
          <h3 className="font-bold text-gray-900 text-xl mb-2 line-clamp-2">
            {weather.temperature} - {weather.condition}
          </h3>
        
          {/* View Weather Button */}
          <Button 
            onClick={() => onViewWeather?.(weather)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 font-medium transition-colors duration-200"
          >
            View Weather
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};