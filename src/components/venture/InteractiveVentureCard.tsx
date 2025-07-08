
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Edit2, TrendingUp, BarChart3, Check, X, Settings } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface VentureData {
  venture_name: string;
  category: string;
  description: string;
  logo_url?: string;
  fundraising_text: string;
  amount_raised: string;
  problem: string;
  solution: string;
}

interface InteractiveVentureCardProps {
  venture: VentureData;
  onSave: (updatedVenture: VentureData) => void;
}

const InteractiveVentureCard: React.FC<InteractiveVentureCardProps> = ({ venture, onSave }) => {
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editData, setEditData] = useState<VentureData>(venture);
  const [hasChanges, setHasChanges] = useState(false);

  const handleEditModeToggle = () => {
    setIsEditMode(!isEditMode);
    if (!isEditMode) {
      setEditData(venture);
      setHasChanges(false);
      setEditingField(null);
    }
  };

  const handleEdit = (field: string) => {
    setEditingField(field);
  };

  const handleSave = (field: string) => {
    setEditingField(null);
    setHasChanges(true);
  };

  const handleCancel = (field: string) => {
    setEditData({ ...editData, [field]: venture[field as keyof VentureData] });
    setEditingField(null);
  };

  const handleSaveChanges = () => {
    onSave(editData);
    setHasChanges(false);
    setIsEditMode(false);
  };

  const handleCancelChanges = () => {
    setEditData(venture);
    setHasChanges(false);
    setIsEditMode(false);
    setEditingField(null);
  };

  const handleInputChange = (field: string, value: string) => {
    setEditData({ ...editData, [field]: value });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section with Farm Background */}
      <div 
        className="relative h-80 overflow-hidden"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1625246333195-78d9c38ad449?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/30"></div>
        
        {/* Content Container */}
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-7xl mx-auto">
            {/* Initial Edit Button - Only shown when not in edit mode */}
            {!isEditMode && (
              <div className="absolute top-6 right-6 z-10">
                <Button
                  onClick={handleEditModeToggle}
                  className="bg-black/70 hover:bg-black/80 text-white rounded-full px-6 py-3 shadow-lg transition-all duration-300 hover:shadow-xl"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Edit Venture
                </Button>
              </div>
            )}

            {/* Venture Info */}
            <div className="flex items-center space-x-6 mb-8">
              {/* Logo */}
              <div className="w-24 h-24 rounded-full bg-black flex items-center justify-center flex-shrink-0 border-4 border-white/20">
                {venture.logo_url ? (
                  <img 
                    src={venture.logo_url} 
                    alt={venture.venture_name}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <div className="text-center">
                    <div className="text-blue-400 text-lg font-bold mb-1">Agroptima</div>
                    <div className="w-8 h-1 bg-yellow-400 rounded mx-auto"></div>
                  </div>
                )}
              </div>

              {/* Venture Details */}
              <div className="text-white">
                <div className="flex items-center gap-2 mb-3">
                  <Badge className="bg-blue-600 text-white text-sm px-3 py-1">
                    {editingField === 'category' && isEditMode ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={editData.category}
                          onChange={(e) => handleInputChange('category', e.target.value)}
                          className="h-6 px-2 text-xs bg-white/20 border-white/30 text-white placeholder-white/70"
                          autoFocus
                        />
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => handleSave('category')}
                          className="h-6 w-6 p-0 hover:bg-white/20"
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => handleCancel('category')}
                          className="h-6 w-6 p-0 hover:bg-white/20"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        {editData.category}
                        {isEditMode && (
                          <Edit2 
                            className="w-3 h-3 cursor-pointer opacity-70 hover:opacity-100 transition-opacity" 
                            onClick={() => handleEdit('category')}
                          />
                        )}
                      </div>
                    )}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-2 mb-2">
                  {editingField === 'venture_name' && isEditMode ? (
                    <div className="flex items-center gap-2">
                      <Input
                        value={editData.venture_name}
                        onChange={(e) => handleInputChange('venture_name', e.target.value)}
                        className="text-4xl font-bold bg-transparent border-white/30 text-white placeholder-white/70"
                        autoFocus
                      />
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleSave('venture_name')}
                        className="hover:bg-white/20"
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleCancel('venture_name')}
                        className="hover:bg-white/20"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h1 className="text-4xl font-bold">{editData.venture_name}</h1>
                      {isEditMode && (
                        <Edit2 
                          className="w-4 h-4 cursor-pointer opacity-70 hover:opacity-100 ml-2 transition-opacity" 
                          onClick={() => handleEdit('venture_name')}
                        />
                      )}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  {editingField === 'description' && isEditMode ? (
                    <div className="flex items-center gap-2">
                      <Input
                        value={editData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        className="text-lg font-medium bg-transparent border-white/30 text-white placeholder-white/70"
                        autoFocus
                      />
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleSave('description')}
                        className="hover:bg-white/20"
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleCancel('description')}
                        className="hover:bg-white/20"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <p className="text-white/90 text-lg font-medium">{editData.description}</p>
                      {isEditMode && (
                        <Edit2 
                          className="w-4 h-4 cursor-pointer opacity-70 hover:opacity-100 transition-opacity" 
                          onClick={() => handleEdit('description')}
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Funding Cards */}
            <div className="flex space-x-4">
              <Card className="bg-blue-600 text-white border-0 min-w-[220px] rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl">
                <CardContent className="p-6 relative">
                  {isEditMode && (
                    <Edit2 
                      className="absolute top-3 right-3 w-4 h-4 cursor-pointer opacity-70 hover:opacity-100 transition-opacity" 
                      onClick={() => handleEdit('fundraising_text')}
                    />
                  )}
                  <div className="flex items-start justify-between">
                    <div className="text-white text-base font-medium leading-relaxed">
                      {editingField === 'fundraising_text' && isEditMode ? (
                        <div className="space-y-2">
                          <Textarea
                            value={editData.fundraising_text}
                            onChange={(e) => handleInputChange('fundraising_text', e.target.value)}
                            className="bg-white/20 border-white/30 text-white placeholder-white/70 resize-none"
                            rows={5}
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => handleSave('fundraising_text')}
                              className="h-6 text-xs hover:bg-white/20"
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => handleCancel('fundraising_text')}
                              className="h-6 text-xs hover:bg-white/20"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          {editData.fundraising_text.split('\n').map((line, i) => (
                            <div key={i}>{line}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-blue-600 to-blue-700 text-white border-0 min-w-[160px] rounded-2xl shadow-xl transition-all duration-300 hover:shadow-2xl">
                <CardContent className="p-6 text-center relative">
                  {isEditMode && (
                    <Edit2 
                      className="absolute top-3 right-3 w-4 h-4 cursor-pointer opacity-70 hover:opacity-100 transition-opacity" 
                      onClick={() => handleEdit('amount_raised')}
                    />
                  )}
                  <div className="text-white/80 text-sm mb-2">Amount Raised:</div>
                  <div className="flex items-center justify-center gap-2">
                    {editingField === 'amount_raised' && isEditMode ? (
                      <div className="flex flex-col items-center gap-2">
                        <Input
                          value={editData.amount_raised}
                          onChange={(e) => handleInputChange('amount_raised', e.target.value)}
                          className="text-2xl font-bold bg-white/20 border-white/30 text-white text-center w-20"
                          autoFocus
                        />
                        <div className="flex gap-1">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => handleSave('amount_raised')}
                            className="h-6 w-6 p-0 hover:bg-white/20"
                          >
                            <Check className="h-3 w-3" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => handleCancel('amount_raised')}
                            className="h-6 w-6 p-0 hover:bg-white/20"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-3xl font-bold">{editData.amount_raised}</div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-blue-600 text-white border-0 min-w-[220px] rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl">
                <CardContent className="p-6 relative">
                  {isEditMode && (
                    <Edit2 
                      className="absolute top-3 right-3 w-4 h-4 cursor-pointer opacity-70 hover:opacity-100 transition-opacity" 
                    />
                  )}
                  <div className="text-white text-base font-medium leading-relaxed">
                    <div>Raising $5M</div>
                    <div>Series A to</div>
                    <div>scale ops and</div>
                    <div>enhance AI</div>
                    <div>capabilities.</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Bar - Only shown when in edit mode and has changes */}
      {isEditMode && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 animate-fade-in">
          <div className="bg-white rounded-full shadow-2xl border border-gray-200 px-6 py-3 flex items-center gap-4">
            <Button 
              variant="outline" 
              onClick={handleCancelChanges}
              className="rounded-full px-6 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveChanges}
              className="bg-black hover:bg-gray-800 text-white rounded-full px-8 shadow-lg transition-all duration-200 hover:shadow-xl"
              disabled={!hasChanges}
            >
              Save Changes
            </Button>
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          {/* Tabs */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="bg-white mb-8 p-1 rounded-xl shadow-sm border-0">
              <TabsTrigger value="overview" className="flex items-center space-x-2 px-6 py-3 rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600">
                <span className="text-lg">📊</span>
                <span className="font-medium">Overview</span>
              </TabsTrigger>
              <TabsTrigger value="progress" className="flex items-center space-x-2 px-6 py-3 rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600">
                <TrendingUp className="w-5 h-5" />
                <span className="font-medium">Progress Trends</span>
              </TabsTrigger>
              <TabsTrigger value="metrics" className="flex items-center space-x-2 px-6 py-3 rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600">
                <BarChart3 className="w-5 h-5" />
                <span className="font-medium">Performance Metrics</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Problem & Solution */}
                <div className="lg:col-span-2 space-y-8">
                  <Card className="bg-white rounded-2xl shadow-sm border-0">
                    <CardContent className="p-8">
                      {/* Problem Section */}
                      <div className="flex items-start space-x-4 mb-8">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-blue-600 text-lg">ℹ️</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            <h3 className="font-bold text-gray-900 text-lg">Problem:</h3>
                            {isEditMode && editingField !== 'problem' && (
                              <Edit2 
                                className="w-4 h-4 cursor-pointer text-gray-400 hover:text-gray-600 transition-colors" 
                                onClick={() => handleEdit('problem')}
                              />
                            )}
                          </div>
                          {editingField === 'problem' && isEditMode ? (
                            <div className="space-y-2">
                              <Textarea
                                value={editData.problem}
                                onChange={(e) => handleInputChange('problem', e.target.value)}
                                className="text-gray-700 leading-relaxed resize-none"
                                rows={3}
                                autoFocus
                              />
                              <div className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  onClick={() => handleSave('problem')}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  Save
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  onClick={() => handleCancel('problem')}
                                >
                                  <X className="h-4 w-4 mr-1" />
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-gray-700 leading-relaxed">{editData.problem}</p>
                          )}
                        </div>
                      </div>

                      {/* Solution Section */}
                      <div className="flex items-start space-x-4">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-green-600 text-lg">✅</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            <h3 className="font-bold text-gray-900 text-lg">Solution</h3>
                            {isEditMode && editingField !== 'solution' && (
                              <Edit2 
                                className="w-4 h-4 cursor-pointer text-gray-400 hover:text-gray-600 transition-colors" 
                                onClick={() => handleEdit('solution')}
                              />
                            )}
                          </div>
                          {editingField === 'solution' && isEditMode ? (
                            <div className="space-y-2">
                              <Textarea
                                value={editData.solution}
                                onChange={(e) => handleInputChange('solution', e.target.value)}
                                className="text-gray-700 leading-relaxed resize-none"
                                rows={4}
                                autoFocus
                              />
                              <div className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  onClick={() => handleSave('solution')}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  Save
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  onClick={() => handleCancel('solution')}
                                >
                                  <X className="h-4 w-4 mr-1" />
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-gray-700 leading-relaxed">{editData.solution}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Right Sidebar Stats */}
                <div className="space-y-8">
                  <Card className="bg-white rounded-2xl shadow-sm border-0">
                    <CardContent className="p-8">
                      <h3 className="font-bold text-gray-900 text-lg mb-6 text-center">
                        1,200+ paying farms onboarded across the U.S.
                      </h3>
                      
                      {/* Bar Chart */}
                      <div className="space-y-4 mb-8">
                        <div className="flex items-end justify-between h-32 bg-gray-50 rounded-xl p-4">
                          <div className="flex flex-col items-center">
                            <div className="w-6 bg-blue-500 rounded-t" style={{ height: '60%' }}></div>
                            <span className="text-xs text-gray-500 mt-2">Dec2</span>
                          </div>
                          <div className="flex flex-col items-center">
                            <div className="w-6 bg-blue-600 rounded-t" style={{ height: '80%' }}></div>
                            <span className="text-xs text-gray-500 mt-2">Dec3</span>
                          </div>
                          <div className="flex flex-col items-center">
                            <div className="w-6 bg-blue-500 rounded-t" style={{ height: '70%' }}></div>
                            <span className="text-xs text-gray-500 mt-2">Dec4</span>
                          </div>
                          <div className="flex flex-col items-center">
                            <div className="w-6 bg-blue-400 rounded-t" style={{ height: '50%' }}></div>
                            <span className="text-xs text-gray-500 mt-2">Dec5</span>
                          </div>
                          <div className="flex flex-col items-center">
                            <div className="w-6 bg-blue-600 rounded-t" style={{ height: '90%' }}></div>
                            <span className="text-xs text-gray-500 mt-2">Dec6</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-center mb-8">
                        <p className="font-semibold text-gray-900">70% customer retention rate.</p>
                      </div>

                      {/* Circle Chart */}
                      <div className="text-center">
                        <div className="relative w-24 h-24 mx-auto mb-4">
                          <svg className="w-24 h-24 transform -rotate-90">
                            <circle
                              cx="48"
                              cy="48"
                              r="40"
                              stroke="#e5e7eb"
                              strokeWidth="8"
                              fill="none"
                            />
                            <circle
                              cx="48"
                              cy="48"
                              r="40"
                              stroke="#6366f1"
                              strokeWidth="8"
                              fill="none"
                              strokeDasharray={`${2 * Math.PI * 40 * 0.7} ${2 * Math.PI * 40}`}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-2xl font-bold text-gray-900">70%</span>
                          </div>
                        </div>
                        <p className="font-semibold text-gray-900">Avg. yield increase of 22% reported</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="progress">
              <div className="text-center py-16">
                <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Progress Trends</h3>
                <p className="text-gray-600">Progress tracking and analytics coming soon.</p>
              </div>
            </TabsContent>

            <TabsContent value="metrics">
              <div className="text-center py-16">
                <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Performance Metrics</h3>
                <p className="text-gray-600">Detailed performance metrics and KPIs coming soon.</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default InteractiveVentureCard;
