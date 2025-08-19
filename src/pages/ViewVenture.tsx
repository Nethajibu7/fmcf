import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, TrendingUp, Target, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

const ViewVenture: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  
  const [venture, setVenture] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [creatorName] = useState('Nethaji');
  const [userId] = useState('nethaji-id-123');
  const [userProfileData] = useState<any>({
    avatar_url: '', // If avatar URL is empty, dicebear will be used
  });
  const [timestamp] = useState('2025-08-06T14:00:00Z');

  useEffect(() => {
    const fetchVentureData = async () => {
      if (!user || !id) return;
      
      try {
        setLoading(true);
        
        // Fetch venture data from pitchdeck_slides table
        const { data: ventureData, error } = await supabase
          .from('pitchdeck_slides')
          .select('*')
          .eq('id', id)
          .single();

        if (error) {
          console.error('Error fetching venture:', error);
          // Fallback to default data if not found
          setVenture({
            name: "Agroptima",
            tagline: "Smart Roots. Stronger Harvests.",
            logo: "/lovable-uploads/186c18b5-2e84-4703-93a4-c9ab35d047a1.png",
            category: "Agritech",
            stage: "Series A",
            amountRaised: "$2.1M",
            fundingGoal: "$5M",
            problem: "Small to mid-sized farms struggle with unpredictable yields due to outdated practices, limited data, and climate variability.",
            solution: "Agroptima offers an AI-powered crop management platform that combines satellite imagery, IoT soil sensors, and machine learning to optimize irrigation, nutrient cycles, and pest control—reducing waste and increasing yields by up to 30%.",
            metrics: {
              farmsOnboarded: "1,200+",
              customerRetention: "70%",
              monthlyGrowth: [6, 8, 7, 5, 8]
            }
          });
        } else {
          // Map Supabase data to our venture format
          setVenture({
            name: ventureData.venture_name || "Untitled Venture",
            tagline: ventureData.description || "Building the future",
            logo: ventureData.logo_url || null,
            category: ventureData.category || "Technology",
            stage: ventureData.stage || "Pre-seed",
            amountRaised: "0",
            fundingGoal: ventureData.ask || "TBD",
            problem: "Solving real-world problems with innovative solutions.",
            solution: ventureData.description || "Our innovative approach to market challenges.",
            metrics: {
              farmsOnboarded: "Growing",
              customerRetention: "High",
              monthlyGrowth: [3, 4, 5, 6, 7]
            }
          });
        }
      } catch (error) {
        console.error('Error in fetchVentureData:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVentureData();
  }, [user, id]);

  const formatTimestamp = (timeString: string) => {
    const date = new Date(timeString);
    return formatDistanceToNow(date, { addSuffix: true });
  };

  const handleBack = () => {
    navigate('/dashboard/ventures');
  };

  if (loading || !venture) {
    return (
      <div className="min-h-screen bg-background flex">
        <div className="hidden lg:block">
          <div className="fixed top-0 left-0 h-full w-64 bg-card border-r border-border shadow-sm z-20">
            <DashboardSidebar />
          </div>
        </div>
        <div className="flex-1 lg:ml-64">
          <div className="p-6 flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading venture details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 p-8">
        {/* Header Section */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm border">
              {venture.logo ? (
                <img 
                  src={venture.logo} 
                  alt={venture.name}
                  className="w-12 h-12 object-contain"
                />
              ) : (
                <span className="text-xl font-bold text-primary">
                  {venture.name.charAt(0)}
                </span>
              )}
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">{venture.category}</div>
              <h1 className="text-2xl font-bold text-gray-900">{venture.name}</h1>
              <p className="text-gray-600">{venture.tagline}</p>
            </div>
          </div>
          
          <Button 
            className="bg-gray-900 text-white hover:bg-gray-800 px-6"
          >
            Edit Venture
          </Button>
        </div>

        {/* Navigation Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white border border-gray-200 p-1 rounded-lg">
            <TabsTrigger value="overview" className="data-[state=active]:bg-gray-100">
              Overview
            </TabsTrigger>
            <TabsTrigger value="progress" className="data-[state=active]:bg-gray-100">
              Progress Trends
            </TabsTrigger>
            <TabsTrigger value="makers" className="data-[state=active]:bg-gray-100">
              Makers & Backers
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-white border border-gray-200">
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-gray-900 mb-2">Pre-seed</div>
                  <div className="text-sm text-gray-500">Funding Status</div>
                </CardContent>
              </Card>
              <Card className="bg-white border border-gray-200">
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-gray-900 mb-2">Live</div>
                  <div className="text-sm text-gray-500">Stage of Venture</div>
                </CardContent>
              </Card>
              <Card className="bg-white border border-gray-200">
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-gray-900 mb-2">10 - 20%</div>
                  <div className="text-sm text-gray-500">Equity Offered</div>
                </CardContent>
              </Card>
            </div>

            {/* Elevator Pitch */}
            <Card className="bg-white border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Target className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Elevator Pitch</h3>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS 
                  experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS 
                  experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS 
                  experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS 
                  experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS 
                  experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or S
                </p>
              </CardContent>
            </Card>

            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-white border border-gray-200">
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-gray-900 mb-2">&lt;10</div>
                  <div className="text-sm text-gray-500">Current Team Size</div>
                </CardContent>
              </Card>
              <Card className="bg-white border border-gray-200">
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-gray-900 mb-2">$10K-50K</div>
                  <div className="text-sm text-gray-500">Revenue (if applicable)</div>
                </CardContent>
              </Card>
              <Card className="bg-white border border-gray-200">
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-gray-900 mb-2">Full time</div>
                  <div className="text-sm text-gray-500">Commitment level</div>
                </CardContent>
              </Card>
            </div>

            {/* Company Values */}
            <Card className="bg-white border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Company Values / Deal Breakers</h3>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS 
                  experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS 
                  Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS 
                  experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS 
                  Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS 
                  experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or S
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="progress" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white border border-gray-200">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">{venture.metrics.farmsOnboarded} paying farms onboarded across the U.S.</h3>
                  <div className="flex items-end gap-2 h-40 mb-4">
                    {venture.metrics.monthlyGrowth.map((value, index) => (
                      <div key={index} className="flex-1 bg-blue-600 rounded-t-lg" style={{ height: `${value * 15}%` }}></div>
                    ))}
                  </div>
                  <div className="flex justify-between text-sm text-gray-500">
                    {['Dec2', 'Dec3', 'Dec4', 'Dec5', 'Dec6'].map((month) => (
                      <span key={month}>{month}</span>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">{venture.metrics.customerRetention} customer retention rate.</h3>
                  <div className="flex items-center justify-center h-40">
                    <div className="w-32 h-32 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-2xl font-bold text-white">{venture.metrics.customerRetention}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="makers" className="space-y-6">
            <Card className="bg-white border border-gray-200">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Team & Investors</h3>
                <p className="text-gray-600">Information about makers and backers will be displayed here.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ViewVenture;
