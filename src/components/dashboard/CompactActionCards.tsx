
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Lightbulb, 
  CloudSun, 
  MessageSquare
} from 'lucide-react';

interface CompactActionCardsProps {
  onCreateVenture?: () => void;
  onWeatherUpdate?: () => void;
  onShareConfession?: () => void;
  className?: string;
}

export const CompactActionCards: React.FC<CompactActionCardsProps> = ({
  onCreateVenture,
  onWeatherUpdate,
  onShareConfession,
  className = ""
}) => {
  return (
    <div className={`space-y-3 ${className}`}>
      {/* Create New Venture */}
      <Card 
        className="border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 rounded-2xl"
        onClick={onCreateVenture}
      >
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500 rounded-lg group-hover:bg-blue-600 transition-colors duration-200">
              <Lightbulb className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 text-sm truncate">Create New Venture</h4>
              <p className="text-xs text-gray-600 truncate">Launch your innovative idea</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Post Weather Update */}
      <Card 
        className="border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group bg-gradient-to-r from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 rounded-2xl"
        onClick={onWeatherUpdate}
      >
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-orange-500 rounded-lg group-hover:bg-orange-600 transition-colors duration-200">
              <CloudSun className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 text-sm truncate">Post Weather Update</h4>
              <p className="text-xs text-gray-600 truncate">Share progress insights</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Share Confession */}
      <Card 
        className="border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 rounded-2xl"
        onClick={onShareConfession}
      >
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-500 rounded-lg group-hover:bg-purple-600 transition-colors duration-200">
              <MessageSquare className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 text-sm truncate">Share Confession</h4>
              <p className="text-xs text-gray-600 truncate">Honest reflections</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
