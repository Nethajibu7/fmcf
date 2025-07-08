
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
        {/* Header with Hero Image */}
        <div className="relative h-64 bg-gradient-to-r from-blue-600 to-purple-700 overflow-hidden">
          {/* Background cityscape effect */}
          <div className="absolute inset-0 bg-black/20"></div>
          <div 
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 1200 400\'%3E%3Cpath d=\'M0,400 L0,200 L100,180 L200,160 L300,140 L400,120 L500,100 L600,80 L700,100 L800,120 L900,140 L1000,160 L1100,180 L1200,200 L1200,400 Z\' fill=\'%23ffffff\' fill-opacity=\'0.1\'/%3E%3C/svg%3E")',
              backgroundRepeat: 'no-repeat',
              backgroundSize: 'cover',
              backgroundPosition: 'bottom'
            }}
          ></div>
          
          {/* Back button */}
          <div className="absolute top-6 left-6 z-10">
            <Button
              onClick={() => navigate('/ventures')}
              variant="ghost"
              className="text-white hover:bg-white/20 border border-white/30"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Ventures
            </Button>
          </div>

          {/* Edit button */}
          <div className="absolute top-6 right-6 z-10">
            <Button className="bg-white/20 hover:bg-white/30 text-white border border-white/30">
              <Edit2 className="w-4 h-4 mr-2" />
              Edit Venture
            </Button>
          </div>

          {/* Venture Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
            <div className="flex items-center space-x-4">
              {/* Logo */}
              <div className="w-20 h-20 bg-green-500 rounded-2xl flex items-center justify-center flex-shrink-0">
                {venture.logo_url ? (
                  <img 
                    src={venture.logo_url} 
                    alt={venture.venture_name}
                    className="w-full h-full object-cover rounded-2xl"
                  />
                ) : (
                  <span className="text-white text-2xl font-bold">
                    {venture.venture_name.substring(0, 2).toUpperCase()}
                  </span>
                )}
              </div>

              {/* Venture Details */}
              <div className="text-white">
                <Badge className="bg-blue-600 text-white mb-2 text-xs">
                  {venture.category}
                </Badge>
                <h1 className="text-3xl font-bold mb-1">{venture.venture_name}</h1>
                <p className="text-white/80 text-sm">Smart Roots. Stronger Harvests.</p>
              </div>
            </div>

            {/* Funding Cards */}
            <div className="flex space-x-4 mt-6">
              <Card className="bg-blue-600 text-white border-0 min-w-[200px]">
                <CardContent className="p-4">
                  <div className="text-xs text-blue-200 mb-1">Raising $5M</div>
                  <div className="text-xs text-blue-200 mb-1">Series A to</div>
                  <div className="text-xs text-blue-200 mb-1">scale opsand</div>
                  <div className="text-xs text-blue-200">enhance AI</div>
                  <div className="text-xs text-blue-200">capabilities.</div>
                </CardContent>
              </Card>
              
              <Card className="bg-blue-700 text-white border-0 min-w-[120px]">
                <CardContent className="p-4 text-center">
                  <div className="text-xs text-blue-200 mb-1">Amount Raised:</div>
                  <div className="text-2xl font-bold">$2.1M</div>
                </CardContent>
              </Card>

              <Card className="bg-blue-600 text-white border-0 min-w-[200px]">
                <CardContent className="p-4">
                  <div className="text-xs text-blue-200 mb-1">Raising $5M</div>
                  <div className="text-xs text-blue-200 mb-1">Series A to</div>
                  <div className="text-xs text-blue-200 mb-1">scale opsand</div>
                  <div className="text-xs text-blue-200 mb-1">enhance AI</div>
                  <div className="text-xs text-blue-200">capabilities.</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6">
          {/* Tabs */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="bg-gray-100 mb-6">
              <TabsTrigger value="overview" className="flex items-center space-x-2">
                <span>📊</span>
                <span>Overview</span>
              </TabsTrigger>
              <TabsTrigger value="progress" className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4" />
                <span>Progress Trends</span>
              </TabsTrigger>
              <TabsTrigger value="metrics" className="flex items-center space-x-2">
                <BarChart3 className="w-4 h-4" />
                <span>Performance Metrics</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Problem & Solution */}
                <div className="lg:col-span-2 space-y-6">
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-3 mb-4">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-blue-600 text-sm">💡</span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-2">Problem:</h3>
                          <p className="text-gray-700 text-sm leading-relaxed">
                            Small to mid-sized farms struggle with unpredictable yields due to outdated practices, limited data, and climate variability.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-green-600 text-sm">✅</span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-2">Solution:</h3>
                          <p className="text-gray-700 text-sm leading-relaxed">
                            Agroptima offers an AI-powered crop management platform that combines satellite imagery, IoT soil sensors, and machine learning to optimize irrigation, nutrient cycles, and pest control—reducing waste and increasing yields by up to 30%.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-purple-600 text-sm">🎯</span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-3">Market Opportunity</h3>
                          <ul className="text-gray-700 text-sm space-y-2">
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
                <div className="space-y-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="font-semibold text-gray-900 mb-4 text-center">
                        1,200+ paying farms onboarded across the U.S.
                      </h3>
                      
                      {/* Bar Chart */}
                      <div className="space-y-3 mb-6">
                        <div className="flex items-end justify-between h-32">
                          <div className="flex flex-col items-center">
                            <div className="w-8 bg-blue-500 rounded-t" style={{ height: '60%' }}></div>
                            <span className="text-xs text-gray-500 mt-1">Dec 2</span>
                          </div>
                          <div className="flex flex-col items-center">
                            <div className="w-8 bg-blue-600 rounded-t" style={{ height: '80%' }}></div>
                            <span className="text-xs text-gray-500 mt-1">Dec 3</span>
                          </div>
                          <div className="flex flex-col items-center">
                            <div className="w-8 bg-blue-500 rounded-t" style={{ height: '70%' }}></div>
                            <span className="text-xs text-gray-500 mt-1">Dec 4</span>
                          </div>
                          <div className="flex flex-col items-center">
                            <div className="w-8 bg-blue-400 rounded-t" style={{ height: '50%' }}></div>
                            <span className="text-xs text-gray-500 mt-1">Dec 5</span>
                          </div>
                          <div className="flex flex-col items-center">
                            <div className="w-8 bg-blue-600 rounded-t" style={{ height: '90%' }}></div>
                            <span className="text-xs text-gray-500 mt-1">Dec 6</span>
                          </div>
                        </div>
                        <p className="text-sm font-medium text-center">70% customer retention rate.</p>
                      </div>

                      {/* Circle Chart */}
                      <div className="text-center">
                        <div className="relative w-24 h-24 mx-auto mb-3">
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
                        <p className="text-sm font-medium">Avg. yield increase of 22% reported</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="progress">
              <div className="text-center py-12">
                <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Progress Trends</h3>
                <p className="text-gray-600">Progress tracking and analytics coming soon.</p>
              </div>
            </TabsContent>

            <TabsContent value="metrics">
              <div className="text-center py-12">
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

export default VentureDetail;
