
import React from 'react';
import { ModernWeatherCard } from './ModernWeatherCard';

export const WeatherShowcase: React.FC = () => {
  const handleRefresh = () => {
    console.log('Refreshing weather data...');
  };

  const handleForecast = () => {
    console.log('Opening forecast...');
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Weather Updates</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ModernWeatherCard
          userName="Mike Chen"
          location="Chennai"
          timestamp="2 hours ago"
          description="Sunny and warm! Perfect weather to boost productivity."
          temperature={28}
          humidity={65}
          windSpeed={12}
          weatherIcon="☀️"
          onRefresh={handleRefresh}
          onForecast={handleForecast}
        />
        
        <ModernWeatherCard
          userName="Sarah Johnson"
          location="Mumbai"
          timestamp="1 hour ago"
          description="Partly cloudy with a chance of inspiration! Great day for brainstorming."
          temperature={26}
          humidity={72}
          windSpeed={8}
          weatherIcon="⛅"
          onRefresh={handleRefresh}
          onForecast={handleForecast}
        />
      </div>
    </div>
  );
};
