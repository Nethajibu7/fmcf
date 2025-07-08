
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Settings, FileText, TrendingUp, BarChart3, Edit } from 'lucide-react';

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Banner */}
      <div className="relative h-80 overflow-hidden rounded-t-3xl">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url("https://images.unsplash.com/photo-1625246333195-78d9c38ad449?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80")',
          }}
        >
          {/* Overlay for better readability */}
          <div className="absolute inset-0 bg-black/20"></div>
        </div>

        {/* Content Container */}
        <div className="relative z-10 flex items-center justify-center h-full p-8">
          {/* Horizontal White Card */}
          <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl rounded-2xl max-w-6xl w-full">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                {/* Left Side - Venture Info */}
                <div className="flex items-center space-x-6">
                  {/* Logo */}
                  <div className="w-20 h-20 rounded-full bg-black flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {venture.logo_url ? (
                      <img 
                        src={venture.logo_url} 
                        alt={venture.venture_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center">
                        <div className="text-blue-400 text-lg font-bold mb-1">Agroptima</div>
                        <div className="w-8 h-0.5 bg-yellow-400 rounded mx-auto"></div>
                      </div>
                    )}
                  </div>

                  {/* Venture Details */}
                  <div>
                    <div className="flex items-center space-x-2 mb-3">
                      <Badge className="bg-blue-100 text-blue-600 text-sm px-3 py-1 border-0">
                        {isEditMode ? (
                          <Input
                            value={editedVenture.category}
                            onChange={(e) => handleInputChange('category', e.target.value)}
                            className="h-6 text-sm bg-transparent border-none p-0 text-blue-600 font-medium"
                          />
                        ) : (
                          venture.category
                        )}
                      </Badge>
                      {isEditMode && <Edit className="w-4 h-4 text-gray-400" />}
                    </div>
                    
                    <div className="flex items-center space-x-2 mb-2">
                      <h1 className="text-3xl font-bold text-gray-900">
                        {isEditMode ? (
                          <Input
                            value={editedVenture.venture_name}
                            onChange={(e) => handleInputChange('venture_name', e.target.value)}
                            className="text-3xl font-bold bg-transparent border-none p-0 text-gray-900"
                          />
                        ) : (
                          venture.venture_name
                        )}
                      </h1>
                      {isEditMode && <Edit className="w-4 h-4 text-gray-400" />}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <p className="text-gray-600 text-lg leading-relaxed">
                        {isEditMode ? (
                          <Input
                            value={editedVenture.description}
                            onChange={(e) => handleInputChange('description', e.target.value)}
                            className="text-lg bg-transparent border-none p-0 text-gray-600"
                            placeholder="Smart Roots. Stronger Harvests."
                          />
                        ) : (
                          venture.description
                        )}
                      </p>
                      {isEditMode && <Edit className="w-4 h-4 text-gray-400" />}
                    </div>
                  </div>
                </div>

                {/* Right Side - Info Boxes and Edit Button */}
                <div className="flex items-center space-x-4">
                  {/* Info Boxes */}
                  <div className="flex items-center space-x-4">
                    {/* Left Box */}
                    <Card className="bg-blue-600 text-white border-0 min-w-[180px] rounded-2xl shadow-xl relative">
                      <CardContent className="p-4">
                        {isEditMode && (
                          <Edit className="absolute top-2 right-2 w-4 h-4 text-white/70" />
                        )}
                        <div className="text-white text-sm font-medium leading-relaxed">
                          {isEditMode ? (
                            <Textarea
                              value={editedVenture.fundraising_text}
                              onChange={(e) => handleInputChange('fundraising_text', e.target.value)}
                              className="bg-transparent border-none text-white text-sm p-0 resize-none h-20"
                            />
                          ) : (
                            venture.fundraising_text.split('\n').map((line, i) => (
                              <div key={i}>{line}</div>
                            ))
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Center Box (Highlighted) */}
                    <Card className="bg-gradient-to-br from-blue-600 to-blue-700 text-white border-0 min-w-[140px] rounded-2xl shadow-2xl ring-2 ring-blue-300/50 relative">
                      <CardContent className="p-4 text-center">
                        {isEditMode && (
                          <Edit className="absolute top-2 right-2 w-4 h-4 text-white/70" />
                        )}
                        <div className="text-white/80 text-xs mb-2">Amount Raised:</div>
                        <div className="text-xl font-bold">
                          {isEditMode ? (
                            <Input
                              value={editedVenture.amount_raised}
                              onChange={(e) => handleInputChange('amount_raised', e.target.value)}
                              className="bg-transparent border-none text-white text-xl font-bold text-center p-0"
                            />
                          ) : (
                            venture.amount_raised
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Right Box */}
                    <Card className="bg-blue-600 text-white border-0 min-w-[180px] rounded-2xl shadow-xl relative">
                      <CardContent className="p-4">
                        {isEditMode && (
                          <Edit className="absolute top-2 right-2 w-4 h-4 text-white/70" />
                        )}
                        <div className="text-white text-sm font-medium leading-relaxed">
                          {venture.fundraising_text.split('\n').map((line, i) => (
                            <div key={i}>{line}</div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Action Buttons */}
                  <div className="ml-4 flex space-x-3">
                    {isEditMode ? (
                      <>
                        <Button
                          onClick={handleCancel}
                          variant="outline"
                          className="rounded-full px-6 py-3 border-gray-300 text-gray-700 hover:bg-gray-50"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleSave}
                          className="bg-black hover:bg-gray-800 text-white rounded-full px-6 py-3 shadow-2xl transition-all duration-300 hover:shadow-3xl"
                        >
                          Save Changes
                        </Button>
                      </>
                    ) : (
                      <Button
                        onClick={handleEdit}
                        className="bg-black hover:bg-gray-800 text-white rounded-full px-6 py-3 shadow-2xl transition-all duration-300 hover:shadow-3xl flex items-center space-x-2"
                      >
                        <Settings className="w-4 h-4" />
                        <span className="font-medium">Edit Venture</span>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 px-8 py-4">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-3 bg-gray-100 rounded-lg p-1">
            <TabsTrigger 
              value="overview" 
              className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md px-4 py-2"
            >
              <FileText className="w-4 h-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger 
              value="progress" 
              className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md px-4 py-2"
            >
              <TrendingUp className="w-4 h-4" />
              <span>Progress Trends</span>
            </TabsTrigger>
            <TabsTrigger 
              value="metrics" 
              className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md px-4 py-2"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Performance Metrics</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="bg-white rounded-2xl shadow-sm border-0 relative">
                <CardContent className="p-6">
                  {isEditMode && (
                    <Edit className="absolute top-4 right-4 w-4 h-4 text-gray-400" />
                  )}
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Problem Statement</h3>
                  {isEditMode ? (
                    <Textarea
                      value={editedVenture.problem || 'Small to mid-sized farms struggle with unpredictable yields due to outdated practices, limited data, and climate variability.'}
                      onChange={(e) => handleInputChange('problem', e.target.value)}
                      className="text-gray-600 leading-relaxed resize-none h-24"
                    />
                  ) : (
                    <p className="text-gray-600 leading-relaxed">
                      {venture.problem || 'Small to mid-sized farms struggle with unpredictable yields due to outdated practices, limited data, and climate variability.'}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-white rounded-2xl shadow-sm border-0 relative">
                <CardContent className="p-6">
                  {isEditMode && (
                    <Edit className="absolute top-4 right-4 w-4 h-4 text-gray-400" />
                  )}
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Solution</h3>
                  {isEditMode ? (
                    <Textarea
                      value={editedVenture.solution || 'Agroptima offers an AI-powered crop management platform that combines satellite imagery, IoT soil sensors, and machine learning to optimize irrigation, nutrient cycles, and pest control—reducing waste and increasing yields by up to 30%.'}
                      onChange={(e) => handleInputChange('solution', e.target.value)}
                      className="text-gray-600 leading-relaxed resize-none h-24"
                    />
                  ) : (
                    <p className="text-gray-600 leading-relaxed">
                      {venture.solution || 'Agroptima offers an AI-powered crop management platform that combines satellite imagery, IoT soil sensors, and machine learning to optimize irrigation, nutrient cycles, and pest control—reducing waste and increasing yields by up to 30%.'}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="progress" className="mt-8">
            <Card className="bg-white rounded-2xl shadow-sm border-0">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress Trends</h3>
                <p className="text-gray-600">Progress tracking and analytics will be displayed here.</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="metrics" className="mt-8">
            <Card className="bg-white rounded-2xl shadow-sm border-0">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
                <p className="text-gray-600">Key performance indicators and metrics will be displayed here.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default InteractiveVentureCard;
