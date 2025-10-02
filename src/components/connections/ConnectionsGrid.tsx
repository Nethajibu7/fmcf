import React, { useState, useMemo } from 'react';
import { EnhancedConnectionCard } from './EnhancedConnectionCard';
import { Button } from '@/components/ui/button';

interface Connection {
  id: string;
  name: string;
  country: string;
  bio: string;
  role: 'Investor' | 'Co-Founder' | 'Founder';
  profileImage: string;
  ventureCount: number;
  connectionCount: number;
  userId: string;
  isConnected: boolean;
  connectionStatus: 'none' | 'pending' | 'accepted' | 'rejected';
}

interface ConnectionsGridProps {
  connections: Connection[];
  onConnect: (connectionId: string) => void;
  onViewProfile: (connectionId: string) => void;
  matchScores?: Array<{
    userId: string;
    matchPercentage: number;
    explanation: string;
    keyStrengths: string[];
    suggestedNextStep: string;
  }>;
}

export const ConnectionsGrid: React.FC<ConnectionsGridProps> = ({
  connections,
  onConnect,
  onViewProfile,
  matchScores,
}) => {
  const [visibleCount, setVisibleCount] = useState(15);
  
  const visibleConnections = useMemo(() => {
    return connections.slice(0, visibleCount);
  }, [connections, visibleCount]);

  const hasMore = visibleCount < connections.length;

  const handleSeeMore = () => {
    setVisibleCount(prev => Math.min(prev + 15, connections.length));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
        {visibleConnections.map((connection) => {
          const matchScore = matchScores?.find(score => score.userId === connection.userId);
          return (
            <EnhancedConnectionCard
              key={connection.id}
              connection={connection}
              onConnect={onConnect}
              onViewProfile={onViewProfile}
              matchScore={matchScore}
            />
          );
        })}
      </div>
      
      {hasMore && (
        <div className="flex justify-center py-8">
          <Button 
            onClick={handleSeeMore}
            variant="outline"
            className="px-8 py-3 rounded-xl bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-700 font-semibold transition-all duration-200 hover:border-blue-500 hover:text-blue-600"
          >
            See More
          </Button>
        </div>
      )}
    </div>
  );
};