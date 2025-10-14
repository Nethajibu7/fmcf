
import React from 'react';
import { ModernWeatherCard } from './ModernWeatherCard';
import { WeatherUpdateCard } from './WeatherUpdateCard';

export const WeatherShowcase: React.FC = () => {
  const handleCelebrate = () => {
    console.log('Celebrating weather update...');
  };

  const handleConnect = () => {
    // Connection logic handled by parent component
  };

  const handleRefresh = () => {
    console.log('Refreshing weather data...');
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Weather Updates</h2>
      
      {/* Modern Weather Cards Row */}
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
          onCelebrate={handleCelebrate}
          onConnect={handleConnect}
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
          onCelebrate={handleCelebrate}
          onConnect={handleConnect}
        />
      </div>

      {/* New Weather Update Cards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WeatherUpdateCard
          userName="Alex Rivera"
          location="Barcelona"
          timestamp="30 minutes ago"
          description="Gentle breeze and clear skies create the perfect atmosphere for creative thinking."
          temperature={23}
          humidity={58}
          windSpeed={6}
          weatherIcon="🌤️"
          onRefresh={handleRefresh}
        />
        
        <WeatherUpdateCard
          userName="Emma Thompson"
          location="Amsterdam"
          timestamp="45 minutes ago"
          description="Light drizzle brings a cozy mood—ideal for focused deep work sessions."
          temperature={18}
          humidity={78}
          windSpeed={4}
          weatherIcon="🌦️"
          onRefresh={handleRefresh}
        />
      </div>
    </div>
  );
};
