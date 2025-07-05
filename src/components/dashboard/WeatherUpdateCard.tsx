
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Sun, Cloud, CloudRain } from 'lucide-react';

interface WeatherUpdateCardProps {
  id: string;
  ventureName: string;
  caption: string;
  weatherStatus: 'sunny' | 'cloudy' | 'stormy';
  createdAt: string;
}

const weatherConfig = {
  sunny: {
    icon: Sun,
    emoji: '☀️',
    label: 'Going Well',
    bgColor: 'bg-gradient-to-r from-yellow-400 to-orange-400',
    textColor: 'text-white',
  },
  cloudy: {
    icon: Cloud,
    emoji: '☁️',
    label: 'Uncertain',
    bgColor: 'bg-gradient-to-r from-gray-400 to-gray-500',
    textColor: 'text-white',
  },
  stormy: {
    icon: CloudRain,
    emoji: '⛈️',
    label: 'Challenging',
    bgColor: 'bg-gradient-to-r from-blue-500 to-blue-600',
    textColor: 'text-white',
  },
};

export const WeatherUpdateCard: React.FC<WeatherUpdateCardProps> = ({
  ventureName,
  caption,
  weatherStatus,
  createdAt,
}) => {
  const config = weatherConfig[weatherStatus];
  const Icon = config.icon;
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} days ago`;
    }
  };

  return (
    <Card className={`border-0 shadow-sm hover:shadow-md transition-shadow ${config.bgColor} ${config.textColor}`}>
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <span className="text-2xl">{config.emoji}</span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="font-semibold text-white truncate">{ventureName}</h3>
              <span className="text-sm bg-white bg-opacity-20 px-2 py-1 rounded-full whitespace-nowrap">
                {config.label}
              </span>
            </div>
            <p className="text-sm text-white text-opacity-90 mb-2 leading-relaxed">
              {caption}
            </p>
            <p className="text-xs text-white text-opacity-75">
              {formatDate(createdAt)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
