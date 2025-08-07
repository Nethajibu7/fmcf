import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft, Edit2, TrendingUp, Target, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';

interface PitchdeckSlide {
  id: string;
  venture_name: string;
  logo_url?: string;
}

const ViewVenture: React.FC = () => {
  const navigate = useNavigate();
  const [ventures, setVentures] = useState<PitchdeckSlide[]>([]);
  const [venture, setVenture] = useState<any>(null);
  const { id } = useParams();

  // Fetch actual venture data
  useEffect(() => {
    const fetchVenture = async () => {
      if (!id) return;
      
      try {
        const { data, error } = await supabase
          .from('pitchdeck_slides')
          .select('*')
          .eq('id', id)
          .single();
          
        if (error) {
          console.error('Error fetching venture:', error);
          return;
        }
        
        setVenture(data);
      } catch (error) {
        console.error('Error:', error);
      }
    };
    
    fetchVenture();
  }, [id]);

  // Fallback data if no venture is found
  const displayVenture = venture || {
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
  };

  const handleBack = () => {
    navigate('/dashboard/ventures');
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-card border-r border-border shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        <DashboardHeader />
        
        <div className="p-6">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            onClick={handleBack}
            className="mb-6 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Ventures
          </Button>

          {/* Hero Section */}
          <div className="relative bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 rounded-3xl p-8 mb-8 overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute right-0 top-0 w-96 h-96 bg-gradient-to-bl from-primary/20 to-transparent rounded-full transform translate-x-1/2 -translate-y-1/2"></div>
            </div>
            
            <div className="relative z-10 flex flex-col lg:flex-row items-start justify-between gap-8">
              {/* Left Side - Venture Info */}
              <div className="flex items-center gap-6 flex-1">
                 <div className="w-24 h-24 bg-card rounded-2xl flex items-center justify-center shadow-lg">
                   {displayVenture.logo_url ? (
                     <img 
                       src={displayVenture.logo_url} 
                       alt={displayVenture.venture_name || displayVenture.name}
                       className="w-full h-full object-contain"
                     />
                   ) : (
                     <span className="text-2xl font-bold text-primary">
                       {(displayVenture.venture_name || displayVenture.name).charAt(0)}
                     </span>
                   )}
                </div>
                
                 <div>
                   <div className="text-sm text-muted-foreground mb-1">{displayVenture.category}</div>
                   <h1 className="text-4xl font-bold text-foreground mb-2">{displayVenture.venture_name || displayVenture.name}</h1>
                   <p className="text-lg text-muted-foreground">{displayVenture.description || displayVenture.tagline}</p>
                 </div>
              </div>

              {/* Right Side - Funding Cards */}
              <div className="flex gap-4">
                 <Card className="bg-primary text-primary-foreground min-w-48">
                   <CardContent className="p-6">
                     <div className="text-sm opacity-90 mb-1">Raising {displayVenture.ask || displayVenture.fundingGoal}</div>
                     <div className="text-sm opacity-90 mb-2">{displayVenture.stage} stage venture</div>
                     <div className="text-sm opacity-90">Current Status:</div>
                     <div className="text-3xl font-bold">{displayVenture.stage}</div>
                   </CardContent>
                 </Card>

                <Button 
                  size="lg"
                  className="bg-foreground text-background hover:bg-foreground/90 px-8"
                >
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit Venture
                </Button>
              </div>
            </div>
          </div>

          {/* Content Tabs */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 max-w-md">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <Target className="h-4 w-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="progress" className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Progress Trends
              </TabsTrigger>
              <TabsTrigger value="metrics" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Performance Metrics
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Problem */}
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <h3 className="text-lg font-semibold">Problem:</h3>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      {venture.problem}
                    </p>
                  </CardContent>
                </Card>

                {/* Solution */}
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <h3 className="text-lg font-semibold">Solution</h3>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      {venture.solution}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="progress" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4">{venture.metrics.farmsOnboarded} paying farms onboarded across the U.S.</h3>
                    <div className="flex items-end gap-2 h-40 mb-4">
                      {venture.metrics.monthlyGrowth.map((value, index) => (
                        <div key={index} className="flex-1 bg-primary rounded-t-lg" style={{ height: `${value * 15}%` }}></div>
                      ))}
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      {['Dec2', 'Dec3', 'Dec4', 'Dec5', 'Dec6'].map((month) => (
                        <span key={month}>{month}</span>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4">{venture.metrics.customerRetention} customer retention rate.</h3>
                    <div className="flex items-center justify-center h-40">
                      <div className="w-32 h-32 bg-primary rounded-full flex items-center justify-center">
                        <span className="text-2xl font-bold text-primary-foreground">{venture.metrics.customerRetention}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="metrics" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-primary mb-2">{venture.metrics.farmsOnboarded}</div>
                    <div className="text-sm text-muted-foreground">Farms Onboarded</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">{venture.metrics.customerRetention}</div>
                    <div className="text-sm text-muted-foreground">Customer Retention</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">30%</div>
                    <div className="text-sm text-muted-foreground">Yield Increase</div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default ViewVenture;