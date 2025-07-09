
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, MapPin, Thermometer, Droplets, Wind, Clock } from 'lucide-react';

interface WeatherUpdateCardProps {
  userName: string;
  location: string;
  timestamp: string;
  description: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherIcon: string;
  onRefresh?: () => void;
}

export const WeatherUpdateCard: React.FC<WeatherUpdateCardProps> = ({
  userName,
  location,
  timestamp,
  description,
  temperature,
  humidity,
  windSpeed,
  weatherIcon,
  onRefresh,
}) => {
  const formatTimestamp = (timeString: string) => {
    return `Updated ${timeString}`;
  };

  return (
    <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-500 rounded-2xl overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 backdrop-blur-sm">
      <CardContent className="p-8 relative">
        {/* Animated Weather Icon - Top Right */}
        <div className="absolute top-6 right-6">
          <div className="w-20 h-20 bg-white bg-opacity-60 rounded-full flex items-center justify-center backdrop-blur-md shadow-lg animate-pulse">
            <span className="text-4xl animate-bounce" style={{ animationDuration: '3s' }}>
              {weatherIcon}
            </span>
          </div>
        </div>

        {/* User Name - Soft Typography */}
        <div className="mb-4">
          <h3 className="text-lg font-medium text-slate-600 opacity-80">
            {userName}
          </h3>
        </div>

        {/* Location with Pin Icon */}
        <div className="mb-4 flex items-center space-x-2">
          <MapPin className="h-5 w-5 text-slate-500" />
          <h2 className="text-2xl font-bold text-slate-800 leading-tight">
            {location}
          </h2>
        </div>

        {/* Timestamp */}
        <div className="mb-6 flex items-center space-x-2">
          <Clock className="h-4 w-4 text-slate-400" />
          <p className="text-sm text-slate-500">
            {formatTimestamp(timestamp)}
          </p>
        </div>

        {/* Weather Description */}
        <div className="mb-8">
          <p className="text-lg text-slate-700 leading-relaxed font-light">
            {description}
          </p>
        </div>

        {/* Weather Stats - Clean Grid Layout */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="flex flex-col items-center space-y-2 p-4 bg-white bg-opacity-40 rounded-xl backdrop-blur-sm hover:bg-opacity-60 transition-all duration-300">
            <Thermometer className="h-6 w-6 text-orange-400" />
            <span className="text-2xl font-semibold text-slate-800">{temperature}°</span>
            <span className="text-xs text-slate-500 font-medium">Temperature</span>
          </div>
          
          <div className="flex flex-col items-center space-y-2 p-4 bg-white bg-opacity-40 rounded-xl backdrop-blur-sm hover:bg-opacity-60 transition-all duration-300">
            <Droplets className="h-6 w-6 text-blue-400" />
            <span className="text-2xl font-semibold text-slate-800">{humidity}%</span>
            <span className="text-xs text-slate-500 font-medium">Humidity</span>
          </div>
          
          <div className="flex flex-col items-center space-y-2 p-4 bg-white bg-opacity-40 rounded-xl backdrop-blur-sm hover:bg-opacity-60 transition-all duration-300">
            <Wind className="h-6 w-6 text-emerald-400" />
            <span className="text-2xl font-semibold text-slate-800">{windSpeed}</span>
            <span className="text-xs text-slate-500 font-medium">km/h</span>
          </div>
        </div>

        {/* Action Button - Minimal Design */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={onRefresh}
            className="bg-white bg-opacity-50 border-slate-200 text-slate-700 hover:bg-white hover:bg-opacity-80 hover:border-slate-300 rounded-full px-8 py-3 font-medium transition-all duration-300 backdrop-blur-sm shadow-sm hover:shadow-md"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Weather
          </Button>
        </div>

        {/* Subtle Background Animation */}
        <div className="absolute inset-0 -z-10 overflow-hidden rounded-2xl">
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-blue-200 to-indigo-200 rounded-full opacity-20 animate-pulse" style={{ animationDuration: '4s' }}></div>
          <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-gradient-to-tr from-slate-200 to-blue-200 rounded-full opacity-15 animate-pulse" style={{ animationDuration: '6s' }}></div>
        </div>
      </CardContent>
    </Card>
  );
};
