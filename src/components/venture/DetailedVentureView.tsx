import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FounderLayout } from '@/layouts/FounderLayout';
import { Target, TrendingUp, Users, DollarSign, Edit, Save, X } from 'lucide-react';

interface DetailedVentureViewProps {
  venture: any;
  onBack: () => void;
}

export const DetailedVentureView: React.FC<DetailedVentureViewProps> = ({ venture, onBack }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedVenture, setEditedVenture] = useState(venture);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    // Here you would typically save to database
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedVenture(venture);
    setIsEditing(false);
  };

  const handleInputChange = (field: string, value: string) => {
    setEditedVenture(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        {/* Hero Section with Banner */}
        <div className="relative mb-8">
          <div 
            className="h-64 rounded-2xl flex items-center justify-center text-white relative overflow-hidden"
            style={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              backgroundImage: `url('/lovable-uploads/27af6170-40b5-4144-ab60-4d002f148019.png')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className="absolute inset-0 bg-black bg-opacity-40"></div>
            
            {/* Content overlay */}
            <div className="relative z-10 flex items-center justify-between w-full px-8">
              <div className="flex items-center gap-6">
                {/* Logo */}
                <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center">
                  <div className="text-green-400 font-bold text-lg">A</div>
                </div>
                
                {/* Company Info */}
                <div>
                  {isEditing ? (
                    <Input
                      value={editedVenture.venture_name || 'Agroptima'}
                      onChange={(e) => handleInputChange('venture_name', e.target.value)}
                      className="text-4xl font-bold mb-2 bg-white/20 text-white border-white/30"
                    />
                  ) : (
                    <h1 className="text-4xl font-bold mb-2">{editedVenture.venture_name || 'Agroptima'}</h1>
                  )}
                  <p className="text-xl opacity-90">Smart Roots. Stronger Harvests.</p>
                </div>
              </div>
              
              {/* Funding Cards */}
              <div className="flex gap-4">
                <Card className="bg-blue-600 border-0 text-white">
                  <CardContent className="p-4">
                    <div className="text-sm opacity-90 mb-1">Raising $5M</div>
                    <div className="text-lg font-semibold mb-1">Series A to</div>
                    <div className="text-sm">scale ops and</div>
                    <div className="text-sm">enhance AI</div>
                    <div className="text-sm">capabilities.</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-blue-700 border-0 text-white">
                  <CardContent className="p-4">
                    <div className="text-sm opacity-90 mb-1">Amount Raised:</div>
                    <div className="text-3xl font-bold mb-1">$2.1M</div>
                    <div className="text-sm opacity-90">Raising $5M</div>
                    <div className="text-sm opacity-90">Series A to</div>
                    <div className="text-sm opacity-90">scale ops and</div>
                    <div className="text-sm opacity-90">enhance AI</div>
                    <div className="text-sm opacity-90">capabilities.</div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Edit Button */}
              {!isEditing ? (
                <Button onClick={handleEdit} className="bg-black text-white hover:bg-gray-800">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Venture
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button onClick={handleSave} className="bg-green-600 text-white hover:bg-green-700">
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                  <Button onClick={handleCancel} variant="outline" className="bg-white text-gray-800 hover:bg-gray-100">
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <Tabs defaultValue="overview" className="mb-8">
          <TabsList className="bg-white rounded-lg p-2 shadow-sm">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="progress" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Progress Trends
            </TabsTrigger>
            <TabsTrigger value="metrics" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Performance Metrics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Problem and Solution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 text-sm font-bold">!</span>
                    </div>
                    Problem:
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      value="Small to mid-sized farms struggle with unpredictable yields due to outdated practices, limited data, and climate variability."
                      onChange={(e) => handleInputChange('problem', e.target.value)}
                      className="min-h-[100px]"
                    />
                  ) : (
                    <p className="text-gray-700">
                      Small to mid-sized farms struggle with unpredictable yields due to outdated 
                      practices, limited data, and climate variability.
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 text-sm font-bold">✓</span>
                    </div>
                    Solution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      value="Agroptima offers an AI-powered crop management platform that combines satellite imagery, IoT soil sensors, and machine learning to optimize irrigation, nutrient cycles, and pest control—reducing waste and increasing yields by up to 30%."
                      onChange={(e) => handleInputChange('solution', e.target.value)}
                      className="min-h-[100px]"
                    />
                  ) : (
                    <p className="text-gray-700">
                      Agroptima offers an AI-powered crop management platform that combines satellite 
                      imagery, IoT soil sensors, and machine learning to optimize irrigation, nutrient 
                      cycles, and pest control—reducing waste and increasing yields by up to 30%.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Market Opportunity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                    <DollarSign className="w-4 h-4 text-purple-600" />
                  </div>
                  Market Opportunity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Target Market:</h4>
                    {isEditing ? (
                      <Input
                        value="Small and mid-sized farms in North America, LATAM, and East Africa."
                        onChange={(e) => handleInputChange('target_market', e.target.value)}
                      />
                    ) : (
                      <p className="text-gray-700">Small and mid-sized farms in North America, LATAM, and East Africa.</p>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">TAM (Total Addressable Market):</h4>
                    {isEditing ? (
                      <Input
                        value="$80B globally in precision agriculture."
                        onChange={(e) => handleInputChange('tam', e.target.value)}
                      />
                    ) : (
                      <p className="text-gray-700">$80B globally in precision agriculture.</p>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Growth Potential:</h4>
                    {isEditing ? (
                      <Input
                        value="12.5% CAGR in AgTech sector (2024-2030)."
                        onChange={(e) => handleInputChange('growth_potential', e.target.value)}
                      />
                    ) : (
                      <p className="text-gray-700">12.5% CAGR in AgTech sector (2024-2030).</p>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Initial Beachhead Market:</h4>
                    {isEditing ? (
                      <Input
                        value="500,000 small to mid-sized farms in the U.S. Northeast."
                        onChange={(e) => handleInputChange('beachhead_market', e.target.value)}
                      />
                    ) : (
                      <p className="text-gray-700">500,000 small to mid-sized farms in the U.S. Northeast.</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="progress" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>1,200+ paying farms onboarded across the U.S.</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center mb-6">
                      {['Dec2', 'Dec3', 'Dec4', 'Dec5', 'Dec6'].map((month, index) => (
                        <div key={month} className="text-center">
                          <div className="text-xs text-gray-500 mb-2">{month}</div>
                          <div 
                            className="w-12 bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg"
                            style={{ height: `${[6, 10, 7, 5, 8][index] * 10}px` }}
                          ></div>
                          <div className="text-xs text-gray-500 mt-2">{[6, 10, 7, 5, 8][index]}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>70% customer retention rate.</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center h-32">
                    <div className="relative w-24 h-24">
                      <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
                      <div 
                        className="absolute inset-0 rounded-full border-8 border-blue-600"
                        style={{
                          clipPath: 'polygon(50% 50%, 50% 0%, 100% 0%, 100% 70%, 50% 50%)',
                          transform: 'rotate(-90deg)'
                        }}
                      ></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-bold text-blue-600">70%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Avg. yield increase of 22% reported
                  </h3>
                  <p className="text-gray-600">Across all participating farms in 2024</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="metrics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">1,200+</div>
                  <div className="text-gray-600">Active Farms</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">30%</div>
                  <div className="text-gray-600">Yield Increase</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-2">70%</div>
                  <div className="text-gray-600">Retention Rate</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Growth Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Customer Acquisition</span>
                    <span className="font-semibold">+150 farms/month</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Revenue Growth</span>
                    <span className="font-semibold">+25% MoM</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Churn Rate</span>
                    <span className="font-semibold">3.2%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};