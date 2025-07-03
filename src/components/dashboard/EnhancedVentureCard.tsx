
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Lightbulb, Users, Calendar, TrendingUp } from 'lucide-react';

interface VentureCardProps {
  title: string;
  description: string;
  founder: string;
  founderInitials: string;
  status: 'Active' | 'Pending' | 'Completed';
  category: string;
  timeAgo: string;
  metrics?: {
    users?: number;
    revenue?: string;
  };
  gradient?: string;
}

export const EnhancedVentureCard: React.FC<VentureCardProps> = ({
  title,
  description,
  founder,
  founderInitials,
  status,
  category,
  timeAgo,
  metrics,
  gradient = "from-blue-600 to-purple-600"
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Pending':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Completed':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <Card className="group relative overflow-hidden border-0 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer bg-white rounded-2xl">
      <div className={`absolute inset-0 bg-gradient-to-r ${gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
      
      <CardContent className="p-6 relative z-10">
        {/* Header with Avatar and Status */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Avatar className="h-12 w-12 border-2 border-gray-100">
              <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold text-sm">
                {founderInitials}
              </AvatarFallback>
            </Avatar>
            <div>
              <h4 className="font-semibold text-gray-900 text-sm">{founder}</h4>
              <p className="text-xs text-gray-500">{timeAgo}</p>
            </div>
          </div>
          <Badge variant="secondary" className={`${getStatusColor(status)} text-xs font-medium border rounded-full px-3 py-1`}>
            {status}
          </Badge>
        </div>

        {/* Venture Info */}
        <div className="mb-4">
          <div className="flex items-center space-x-2 mb-2">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <h3 className="font-bold text-lg text-gray-900 line-clamp-1">{title}</h3>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed line-clamp-2 mb-3">
            {description}
          </p>
          <Badge variant="outline" className="text-xs text-blue-600 bg-blue-50 border-blue-200 rounded-full">
            {category}
          </Badge>
        </div>

        {/* Metrics */}
        {metrics && (
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            {metrics.users && (
              <div className="flex items-center space-x-1">
                <Users className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">{metrics.users}</span>
                <span className="text-xs text-gray-500">users</span>
              </div>
            )}
            {metrics.revenue && (
              <div className="flex items-center space-x-1">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium text-gray-700">{metrics.revenue}</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
