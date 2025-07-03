
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface VentureOpportunityCardProps {
  variant?: 'blue' | 'dark' | 'purple';
}

export const VentureOpportunityCard: React.FC<VentureOpportunityCardProps> = ({ variant = 'blue' }) => {
  const getCardStyles = () => {
    switch (variant) {
      case 'dark':
        return 'bg-gradient-to-br from-gray-800 to-gray-900 text-white';
      case 'purple':
        return 'bg-gradient-to-br from-purple-600 to-purple-700 text-white';
      default:
        return 'bg-gradient-to-br from-blue-600 to-blue-700 text-white';
    }
  };

  const getBadgeStyles = () => {
    switch (variant) {
      case 'dark':
        return 'bg-gray-700 text-gray-200';
      case 'purple':
        return 'bg-purple-500 text-purple-100';
      default:
        return 'bg-blue-500 text-blue-100';
    }
  };

  return (
    <Card className={`min-w-[300px] max-w-[300px] border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer ${getCardStyles()}`}>
      <CardContent className="p-6">
        {/* Company Logo/Name */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
            <div className="w-8 h-8 bg-green-400 rounded-md flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
          </div>
          <div>
            <h3 className="font-bold text-lg">Agroptima</h3>
          </div>
        </div>

        {/* Company Details */}
        <div className="mb-4">
          <h4 className="font-semibold text-lg mb-2">AgroTech Solutions</h4>
          <p className="text-sm opacity-90 leading-relaxed">
            Revolutionizing agriculture with AI-powered crop monitoring and precision farming tools for sustainable food production
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="secondary" className={`text-xs ${getBadgeStyles()}`}>
            Category
          </Badge>
          <Badge variant="secondary" className={`text-xs ${getBadgeStyles()}`}>
            Market Share
          </Badge>
          <Badge variant="secondary" className={`text-xs ${getBadgeStyles()}`}>
            Stage
          </Badge>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mb-4 text-center">
          <div>
            <div className="text-xs opacity-75">Startup</div>
            <div className="font-semibold">Early</div>
          </div>
          <div>
            <div className="text-xs opacity-75">$2.1 Billion</div>
            <div className="font-semibold">Market</div>
          </div>
          <div>
            <div className="text-xs opacity-75">Beta</div>
            <div className="font-semibold">Stage</div>
          </div>
        </div>

        {/* Funding Ask */}
        <div className="text-center">
          <p className="text-sm opacity-90">Raising $250000 to reach milestones</p>
        </div>
      </CardContent>
    </Card>
  );
};
