
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, CheckCircle, Edit } from 'lucide-react';

interface VentureOverviewProps {
  venture: {
    problem?: string;
    solution?: string;
  };
  isEditMode: boolean;
  onInputChange: (field: string, value: string) => void;
}

export const VentureOverview: React.FC<VentureOverviewProps> = ({
  venture,
  isEditMode,
  onInputChange
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Problem Card */}
      <Card className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 relative group">
        <CardContent className="p-6">
          {isEditMode && (
            <Edit className="absolute top-4 right-4 w-4 h-4 text-gray-400" />
          )}
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Problem</h3>
          </div>
          {isEditMode ? (
            <Textarea
              value={venture.problem || 'Small to mid-sized farms struggle with unpredictable yields due to outdated practices, limited data, and climate variability.'}
              onChange={(e) => onInputChange('problem', e.target.value)}
              className="text-gray-600 leading-relaxed resize-none h-24 border-gray-200 focus:border-blue-500"
            />
          ) : (
            <p className="text-gray-600 leading-relaxed">
              {venture.problem || 'Small to mid-sized farms struggle with unpredictable yields due to outdated practices, limited data, and climate variability.'}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Solution Card */}
      <Card className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 relative group">
        <CardContent className="p-6">
          {isEditMode && (
            <Edit className="absolute top-4 right-4 w-4 h-4 text-gray-400" />
          )}
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Solution</h3>
          </div>
          {isEditMode ? (
            <Textarea
              value={venture.solution || 'Agroptima offers an AI-powered crop management platform that combines satellite imagery, IoT soil sensors, and machine learning to optimize irrigation, nutrient cycles, and pest control—reducing waste and increasing yields by up to 30%.'}
              onChange={(e) => onInputChange('solution', e.target.value)}
              className="text-gray-600 leading-relaxed resize-none h-24 border-gray-200 focus:border-blue-500"
            />
          ) : (
            <p className="text-gray-600 leading-relaxed">
              {venture.solution || 'Agroptima offers an AI-powered crop management platform that combines satellite imagery, IoT soil sensors, and machine learning to optimize irrigation, nutrient cycles, and pest control—reducing waste and increasing yields by up to 30%.'}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
