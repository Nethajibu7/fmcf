
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, TrendingUp, BarChart3 } from 'lucide-react';
import { VentureBanner } from './VentureBanner';
import { VentureOverview } from './VentureOverview';
import { VentureMetrics } from './VentureMetrics';

interface InteractiveVentureCardProps {
  venture: {
    venture_name: string;
    category: string;
    description: string;
    logo_url?: string;
    fundraising_text: string;
    amount_raised: string;
    problem?: string;
    solution?: string;
  };
  onSave?: (updatedVenture: any) => void;
}

const InteractiveVentureCard: React.FC<InteractiveVentureCardProps> = ({ venture, onSave }) => {
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedVenture, setEditedVenture] = useState(venture);

  const handleEdit = () => {
    setIsEditMode(true);
  };

  const handleSave = () => {
    if (onSave) {
      onSave(editedVenture);
    }
    setIsEditMode(false);
  };

  const handleCancel = () => {
    setEditedVenture(venture);
    setIsEditMode(false);
  };

  const handleInputChange = (field: string, value: string) => {
    setEditedVenture(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBack = () => {
    window.history.back();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Banner Section */}
      <VentureBanner
        venture={editedVenture}
        isEditMode={isEditMode}
        onEdit={handleEdit}
        onBack={handleBack}
        onInputChange={handleInputChange}
      />

      {/* Edit Mode Controls */}
      {isEditMode && (
        <div className="bg-white px-8 py-4 border-b border-gray-200">
          <div className="flex justify-end space-x-3">
            <Button
              onClick={handleCancel}
              variant="outline"
              className="rounded-full px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2"
            >
              Save Changes
            </Button>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 px-8 py-4">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-3 bg-gray-100 rounded-lg p-1">
            <TabsTrigger 
              value="overview" 
              className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md px-4 py-2 transition-all duration-200"
            >
              <FileText className="w-4 h-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger 
              value="progress" 
              className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md px-4 py-2 transition-all duration-200"
            >
              <TrendingUp className="w-4 h-4" />
              <span>Progress Trends</span>
            </TabsTrigger>
            <TabsTrigger 
              value="metrics" 
              className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md px-4 py-2 transition-all duration-200"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Performance Metrics</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab Content */}
          <div className="mt-8">
            <TabsContent value="overview" className="mt-0">
              <VentureOverview
                venture={editedVenture}
                isEditMode={isEditMode}
                onInputChange={handleInputChange}
              />
            </TabsContent>

            <TabsContent value="progress" className="mt-0">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress Trends</h3>
                <p className="text-gray-600">Progress tracking and analytics will be displayed here.</p>
              </div>
            </TabsContent>

            <TabsContent value="metrics" className="mt-0">
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-gray-900">Performance Metrics</h3>
                <VentureMetrics />
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
};

export default InteractiveVentureCard;
