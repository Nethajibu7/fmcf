
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Edit2, TrendingUp, BarChart3 } from 'lucide-react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';

interface PitchdeckSlide {
  id: string;
  venture_name: string;
  logo_url?: string;
  category: string;
  description?: string;
  market_share: string;
  stage: string;
  ask: string;
  background_color: string;
  created_at: string;
}

const VentureDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [venture, setVenture] = useState<PitchdeckSlide | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVenture = async () => {
      if (!user || !id) return;

      try {
        const { data, error } = await supabase
          .from('pitchdeck_slides')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error fetching venture:', error);
        } else {
          setVenture(data);
        }
      } catch (error) {
        console.error('Error fetching venture:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVenture();
  }, [user, id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading venture details...</p>
        </div>
      </div>
    );
  }

  if (!venture) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Venture not found</h2>
          <p className="text-gray-600 mb-4">The venture you're looking for doesn't exist or you don't have access to it.</p>
          <Button onClick={() => navigate('/ventures')} className="bg-blue-600 hover:bg-blue-700">
            Back to Ventures
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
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
          
          {/* Back button */}
          <div className="absolute top-6 left-6 z-10">
            <Button
              onClick={() => navigate('/ventures')}
              variant="ghost"
              className="text-white hover:bg-white/20 border border-white/30 backdrop-blur-sm"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>

          {/* Content Container */}
          <div className="absolute bottom-0 left-0 right-0 p-8">
            <div className="max-w-7xl mx-auto">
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
                  <Badge className="bg-blue-600 text-white mb-3 text-sm px-3 py-1">
                    Agritech
                  </Badge>
                  <h1 className="text-4xl font-bold mb-2">Agroptima</h1>
                  <p className="text-white/90 text-lg font-medium">Smart Roots. Stronger Harvests.</p>
                </div>

                {/* Edit Button */}
                <div className="ml-auto">
                  <Button className="bg-black/70 hover:bg-black/80 text-white border border-white/30 backdrop-blur-sm px-6 py-3 rounded-full">
                    <Edit2 className="w-4 h-4 mr-2" />
                    Edit Venture
                  </Button>
                </div>
              </div>

              {/* Funding Cards */}
              <div className="flex space-x-4">
                <Card className="bg-blue-600 text-white border-0 min-w-[220px] rounded-2xl shadow-lg">
                  <CardContent className="p-6">
                    <div className="text-white text-base font-medium leading-relaxed">
                      <div>Raising $5M</div>
                      <div>Series A to</div>
                      <div>scale ops and</div>
                      <div>enhance AI</div>
                      <div>capabilities.</div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-blue-700 text-white border-0 min-w-[160px] rounded-2xl shadow-lg">
                  <CardContent className="p-6 text-center">
                    <div className="text-white/80 text-sm mb-2">Amount Raised:</div>
                    <div className="text-3xl font-bold">$2.1M</div>
                  </CardContent>
                </Card>

                <Card className="bg-blue-600 text-white border-0 min-w-[220px] rounded-2xl shadow-lg">
                  <CardContent className="p-6">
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
                        <div className="flex items-start space-x-4 mb-8">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-600 text-lg">ℹ️</span>
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg mb-3">Problem:</h3>
                            <p className="text-gray-700 leading-relaxed">
                              Small to mid-sized farms struggle with unpredictable yields due to outdated practices, limited data, and climate variability.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start space-x-4">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-green-600 text-lg">✅</span>
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg mb-3">Solution</h3>
                            <p className="text-gray-700 leading-relaxed">
                              Agroptima offers an AI-powered crop management platform that combines satellite imagery, IoT soil sensors, and machine learning to optimize irrigation, nutrient cycles, and pest control—reducing waste and increasing yields by up to 30%.
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-white rounded-2xl shadow-sm border-0">
                      <CardContent className="p-8">
                        <div className="flex items-start space-x-4">
                          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-purple-600 text-lg">🎯</span>
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg mb-4">Market Opportunity</h3>
                            <ul className="text-gray-700 space-y-3 leading-relaxed">
                              <li>• <strong>Target Market:</strong> Small and mid-sized farms in North America, LATAM, and East Africa.</li>
                              <li>• <strong>TAM (Total Addressable Market):</strong> $80B globally in precision agriculture.</li>
                              <li>• <strong>Growth Potential:</strong> 12.5% CAGR in AgTech sector (2024-2030).</li>
                              <li>• <strong>Initial Beachhead Market:</strong> 500,000 farms in the U.S. Midwest and Kenya's agricultural regions.</li>
                            </ul>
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
    </div>
  );
};

export default VentureDetail;
