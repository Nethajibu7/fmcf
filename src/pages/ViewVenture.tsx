import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, TrendingUp, Target, BarChart3, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ImageUpload } from '@/components/ui/image-upload';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useMultiRoleAuth } from '@/hooks/useMultiRoleAuth';
import { slugify, deslugify } from '@/utils/slugify';
import { useToast } from '@/hooks/use-toast';

const ViewVenture: React.FC = () => {
  const navigate = useNavigate();
  const { id, role, mainPage, innerPage, ventureSlug } = useParams();
  const { user } = useAuth();
  const { currentRole } = useMultiRoleAuth();
  const { toast } = useToast();
  
  const [venture, setVenture] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedVenture, setEditedVenture] = useState<any>({});
  const [uploading, setUploading] = useState(false);
  const [creatorName] = useState('Nethaji');
  const [userId] = useState('nethaji-id-123');
  const [userProfileData] = useState<any>({
    avatar_url: '', // If avatar URL is empty, dicebear will be used
  });
  const [timestamp] = useState('2025-08-06T14:00:00Z');
  const [pitchdeckSlides, setPitchdeckSlides] = useState<any[]>([]);

  useEffect(() => {
    // Mark dashboard as visited to prevent onboarding redirect
    if (user) {
      localStorage.setItem(`dashboard_visited_${user.id}`, 'true');
    }

    const fetchVentureData = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        
        let ventureData = null;
        let error = null;
        
        // Check if we're using the new slug-based route or legacy ID route
        if (ventureSlug) {
          // New slug-based route: search by venture name
          const searchName = deslugify(ventureSlug);
          const { data, error: slugError } = await supabase
            .from('ventures')
            .select('*')
            .ilike('venture_name', `%${searchName}%`)
            .single();
          ventureData = data;
          error = slugError;
        } else if (id) {
          // Legacy route: search by ID
          const { data, error: idError } = await supabase
            .from('ventures')
            .select('*')
            .eq('id', id)
            .single();
          ventureData = data;
          error = idError;
        } else {
          return;
        }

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
          // Fetch equity range from pitchdeck slides
          const { data: pitchdeckData } = await supabase
            .from('pitchdeck_slides')
            .select('equity_range')
            .eq('venture_name', ventureData.venture_name)
            .eq('user_id', user.id)
            .single();

          // Map Supabase data to our venture format
          const mappedVenture = {
            id: ventureData.id,
            name: ventureData.venture_name || "Untitled Venture",
            tagline: ventureData.tagline || "Building the future",
            logo: ventureData.logo_url,
            category: ventureData.industry || "Technology",
            stage: ventureData.funding_stage || "Pre-seed",
            amountRaised: "0",
            fundingGoal: "TBD",
            problem: "Solving real-world problems with innovative solutions.",
            solution: ventureData.target_market || "Our innovative approach to market challenges.",
            teamSize: ventureData.team_size || "Growing",
            revenue: ventureData.revenue_model || "TBD",
            commitment: "Full time",
            values: ventureData.competitive_advantage || "Building with strong values",
            equity_range: pitchdeckData?.equity_range || ventureData.equity_range || "10 - 20%",
            metrics: {
              farmsOnboarded: "Growing",
              customerRetention: "High",
              monthlyGrowth: [3, 4, 5, 6, 7]
            }
          };
          setVenture(mappedVenture);
          setEditedVenture(mappedVenture);
        }
      } catch (error) {
        console.error('Error in fetchVentureData:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVentureData();
    fetchPitchdeckSlides();
  }, [user, id, ventureSlug]);

  const fetchPitchdeckSlides = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('pitchdeck_slides')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching pitchdeck slides:', error);
        return;
      }

      setPitchdeckSlides(data || []);
    } catch (error) {
      console.error('Error fetching pitchdeck slides:', error);
    }
  };

  const formatTimestamp = (timeString: string) => {
    const date = new Date(timeString);
    return formatDistanceToNow(date, { addSuffix: true });
  };

  const handleBack = () => {
    // Navigate back based on current role and route structure
    if (role && mainPage) {
      navigate(`/${role}-dashboard/${mainPage}`);
    } else {
      // Fallback to legacy route or based on current role
      const userRole = currentRole || 'founder';
      navigate(`/${userRole}/ventures`);
    }
  };

  const handleEdit = () => {
    setIsEditMode(true);
  };

  const handleSave = async () => {
    if (!user || !venture.id) return;
    
    try {
      const { error } = await supabase
        .from('ventures')
        .update({
          venture_name: editedVenture.name,
          tagline: editedVenture.tagline,
          industry: editedVenture.category,
          funding_stage: editedVenture.stage,
          target_market: editedVenture.solution,
          competitive_advantage: editedVenture.values,
          revenue_model: editedVenture.revenue,
          logo_url: editedVenture.logo,   // ✅ upload already sets editedVenture.logo
          team_size: parseInt(editedVenture.teamSize) || null
        })
        .eq('id', venture.id);

      if (error) throw error;

      // ✅ Fix: keep `logo` instead of `logo_url`
      const updatedVenture = {
        ...venture,
        name: editedVenture.name,
        tagline: editedVenture.tagline,
        category: editedVenture.category,
        stage: editedVenture.stage,
        solution: editedVenture.solution,
        values: editedVenture.values,
        revenue: editedVenture.revenue,
        teamSize: editedVenture.teamSize,
        logo: editedVenture.logo,   // ✅ fixed field
      };
      
      setVenture(updatedVenture);
      setIsEditMode(false);
      toast({
        title: "Success",
        description: "Venture updated successfully!",
      });
    } catch (error) {
      console.error('Error updating venture:', error);
      toast({
        title: "Error",
        description: "Failed to update venture. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    setEditedVenture(venture);
    setIsEditMode(false);
  };

  const handleImageUpload = async (file: File | null) => {
    if (!file || !user) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${venture.id || 'temp'}/logo.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('venture-images')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('venture-images')
        .getPublicUrl(fileName);

      const updatedVenture = { ...editedVenture, logo: data.publicUrl };
      setEditedVenture(updatedVenture);
      
      // Update the database immediately when image is uploaded
      if (venture.id) {
        const { error: updateError } = await supabase
          .from('ventures')
          .update({ logo_url: data.publicUrl })
          .eq('id', venture.id);

        if (updateError) throw updateError;

        // Update the main venture state as well
        setVenture(prev => ({ ...prev, logo: data.publicUrl }));
      }
      
      toast({
        title: "Success",
        description: "Image uploaded and saved successfully!",
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Error",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleImageRemove = async () => {
    const updatedVenture = { ...editedVenture, logo: null };
    setEditedVenture(updatedVenture);
    
    // Update the database immediately when image is removed
    if (venture.id) {
      try {
        const { error } = await supabase
          .from('ventures')
          .update({ logo_url: null })
          .eq('id', venture.id);

        if (error) throw error;

        // Update the main venture state as well
        setVenture(prev => ({ ...prev, logo: null }));
        
        toast({
          title: "Success",
          description: "Image removed successfully!",
        });
      } catch (error) {
        console.error('Error removing image:', error);
        toast({
          title: "Error",
          description: "Failed to remove image. Please try again.",
          variant: "destructive",
        });
      }
    }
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
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Full-width Banner */}
        <div 
          className="h-64 w-full bg-cover bg-center relative"
          style={{ 
            backgroundImage: "url('/lovable-uploads/0c2eff67-a3a6-485e-9627-df265c1fdf2c.png')"
          }}
        >
          <div className="absolute inset-0 bg-black/20"></div>
        </div>

        {/* Content Container */}
        <div className="bg-[#F7F5F6] rounded-t-3xl -mt-10 relative z-10 min-h-[calc(100vh-16rem)]">
          <div className="p-8">
            {/* Venture Info Section */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                {isEditMode ? (
                  <ImageUpload
                    currentImage={editedVenture.logo}
                    onImageChange={handleImageUpload}
                    onImageRemove={handleImageRemove}
                    className="w-20 h-20"
                    uploading={uploading}
                  />
                ) : (
                  <ImageUpload
                    currentImage={venture.logo}
                    onImageChange={handleImageUpload}
                    onImageRemove={handleImageRemove}
                    className="w-20 h-20"
                    uploading={uploading}
                  />
                )}
                <div>
                  {isEditMode ? (
                    <>
                      <Input
                        value={editedVenture.category || ""}
                        onChange={(e) => setEditedVenture({...editedVenture, category: e.target.value})}
                        className="text-sm text-blue-600 mb-1 font-medium border-none p-0 h-auto bg-transparent"
                        placeholder="Category"
                      />
                      <Input
                        value={editedVenture.venture_name || ""}
                        onChange={(e) => setEditedVenture({...editedVenture, venture_name: e.target.value})}
                        className="text-3xl font-bold text-gray-900 mb-1 border-none p-0 h-auto bg-transparent"
                        placeholder="Venture name"
                      />
                      <Input
                        value={editedVenture.tagline || ""}
                        onChange={(e) => setEditedVenture({...editedVenture, tagline: e.target.value})}
                        className="text-gray-600 text-lg border-none p-0 h-auto bg-transparent"
                        placeholder="Tagline"
                      />
                    </>
                  ) : (
                    <>
                      <div className="text-sm text-blue-600 mb-1 font-medium">{venture.category}</div>
                      <h1 className="text-3xl font-bold text-gray-900 mb-1">{venture.venture_name}</h1>
                      <p className="text-gray-600 text-lg">{venture.tagline}</p>
                    </>
                  )}
                </div>
              </div>
              
              <div className="flex gap-2">
                {isEditMode ? (
                  <>
                    <Button 
                      onClick={handleCancel}
                      variant="outline"
                      className="px-6 py-3 rounded-full font-medium"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleSave}
                      className="bg-green-600 text-white hover:bg-green-700 px-6 py-3 rounded-full font-medium"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </Button>
                  </>
                ) : (
                  <Button 
                    onClick={handleEdit}
                    className="bg-gray-900 text-white hover:bg-gray-800 px-6 py-3 rounded-full font-medium"
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit Venture
                  </Button>
                )}
              </div>
            </div>

            {/* Navigation Tabs */}
            <Tabs defaultValue="overview" className="space-y-8">
              <TabsList className="bg-gray-100 border-0 p-1 rounded-lg h-12">
                <TabsTrigger 
                  value="overview" 
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2 rounded-lg font-medium flex items-center gap-2"
                >
                  <div className="w-1 h-1 bg-blue-600 rounded-full"></div>
                  Overview
                </TabsTrigger>
                <TabsTrigger 
                  value="progress" 
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2 rounded-lg font-medium flex items-center gap-2"
                >
                  <TrendingUp className="h-4 w-4" />
                  Progress Trends
                </TabsTrigger>
                <TabsTrigger 
                  value="makers" 
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2 rounded-lg font-medium flex items-center gap-2"
                >
                  <div className="w-4 h-4 flex items-center">
                    <div className="w-2 h-2 bg-gray-600 rounded-full mr-1"></div>
                    <div className="w-2 h-2 bg-gray-600 rounded-full"></div>
                  </div>
                  Makers & Backers
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-8">
                {/* Status Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                    <CardContent className="p-8 text-center">
                      <p className="text-3xl font-bold text-gray-900 mb-3">{venture.funding_stage || "Pre-seed"}</p>
                      <p className="text-sm text-gray-500 font-medium">Funding Status</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                    <CardContent className="p-8 text-center">
                      <p className="text-3xl font-bold text-gray-900 mb-3">{venture.industry || "Live"}</p>
                      <p className="text-sm text-gray-500 font-medium">Stage of Venture</p> 
                    </CardContent>
                  </Card>
                  <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                    <CardContent className="p-8 text-center">
                      <div className="text-3xl font-bold text-gray-900 mb-3">{venture.equity_range || "10 - 20%"}</div>
                      <div className="text-sm text-gray-500 font-medium">Equity Offered</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Elevator Pitch */}
                <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                  <CardContent className="p-8">
                    <div className="flex items-center gap-2 mb-6">
                      <Target className="h-5 w-5 text-blue-600" />
                      <h3 className="text-xl font-bold text-gray-900">Elevator Pitch</h3>
                    </div>
                    {isEditMode ? (
                      <Textarea
                        value={editedVenture.solution || ""}
                        onChange={(e) => setEditedVenture({...editedVenture, solution: e.target.value})}
                        className="text-gray-700 leading-relaxed text-lg min-h-[120px]"
                        placeholder="Enter your elevator pitch..."
                      />
                    ) : (
                      <p className="text-gray-700 leading-relaxed text-lg">
                        {venture.solution}
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                    <CardContent className="p-8 text-center">
                      {isEditMode ? (
                        <Input
                          value={editedVenture.teamSize || ""}
                          onChange={(e) => setEditedVenture({...editedVenture, teamSize: e.target.value})}
                          className="text-3xl font-bold text-gray-900 mb-3 text-center border-none bg-transparent p-0 h-auto"
                          placeholder="Team size"
                        />
                      ) : (
                        <div className="text-3xl font-bold text-gray-900 mb-3">{venture.teamSize}</div>
                      )}
                      <div className="text-sm text-gray-500 font-medium">Current Team Size</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                    <CardContent className="p-8 text-center">
                      {isEditMode ? (
                        <Input
                          value={editedVenture.revenue || ""}
                          onChange={(e) => setEditedVenture({...editedVenture, revenue: e.target.value})}
                          className="text-3xl font-bold text-gray-900 mb-3 text-center border-none bg-transparent p-0 h-auto"
                          placeholder="Revenue"
                        />
                      ) : (
                        <div className="text-3xl font-bold text-gray-900 mb-3">{venture.revenue}</div>
                      )}
                      <div className="text-sm text-gray-500 font-medium">Revenue (if applicable)</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                    <CardContent className="p-8 text-center">
                      {isEditMode ? (
                        <Input
                          value={editedVenture.commitment || ""}
                          onChange={(e) => setEditedVenture({...editedVenture, commitment: e.target.value})}
                          className="text-3xl font-bold text-gray-900 mb-3 text-center border-none bg-transparent p-0 h-auto"
                          placeholder="Commitment"
                        />
                      ) : (
                        <div className="text-3xl font-bold text-gray-900 mb-3">{venture.commitment}</div>
                      )}
                      <div className="text-sm text-gray-500 font-medium">Commitment level</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Company Values */}
                <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                  <CardContent className="p-8">
                    <div className="flex items-center gap-2 mb-6">
                      <BarChart3 className="h-5 w-5 text-blue-600" />
                      <h3 className="text-xl font-bold text-gray-900">Company Values / Deal Breakers</h3>
                    </div>
                    {isEditMode ? (
                      <Textarea
                        value={editedVenture.values || ""}
                        onChange={(e) => setEditedVenture({...editedVenture, values: e.target.value})}
                        className="text-gray-700 leading-relaxed text-lg min-h-[120px]"
                        placeholder="Enter company values and deal breakers..."
                      />
                    ) : (
                      <p className="text-gray-700 leading-relaxed text-lg">
                        {venture.values}
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Pitchdeck Slides Section */}
                {pitchdeckSlides.length > 0 && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-900">Pitch Deck Slides</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {pitchdeckSlides.map((slide) => (
                        <Card key={slide.id} className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                          <CardContent className="p-6">
                            <div className="flex items-start gap-4 mb-4">
                              {slide.logo_url ? (
                                <img 
                                  src={slide.logo_url} 
                                  alt={slide.venture_name}
                                  className="w-12 h-12 object-contain rounded-lg"
                                />
                              ) : (
                                <div 
                                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-lg"
                                  style={{ backgroundColor: slide.background_color || '#4F46E5' }}
                                >
                                  {slide.venture_name.charAt(0)}
                                </div>
                              )}
                              <div className="flex-1">
                                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                  {slide.venture_name}
                                </h3>
                                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                                  {slide.category}
                                </span>
                              </div>
                            </div>
                            
                            {slide.description && (
                              <p className="text-gray-700 mb-4 leading-relaxed">
                                {slide.description}
                              </p>
                            )}
                            
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <span className="font-medium text-gray-500">Stage:</span>
                                <p className="text-gray-900 font-semibold">{slide.stage}</p>
                              </div>
                              <div>
                                <span className="font-medium text-gray-500">Ask:</span>
                                <p className="text-gray-900 font-semibold">{slide.ask}</p>
                              </div>
                              <div className="col-span-2">
                                <span className="font-medium text-gray-500">Market Share:</span>
                                <p className="text-gray-900 font-semibold">{slide.market_share}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="progress" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                    <CardContent className="p-8">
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

                  <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                    <CardContent className="p-8">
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
                <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                  <CardContent className="p-8">
                    <h3 className="text-xl font-bold mb-4">Team & Investors</h3>
                    <p className="text-gray-700 text-lg">Information about makers and backers will be displayed here.</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewVenture;
