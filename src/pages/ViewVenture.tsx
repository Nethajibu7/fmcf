import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, TrendingUp, Target, BarChart3, Camera, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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

  useEffect(() => {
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
            .maybeSingle();
          ventureData = data;
          error = slugError;
        } else if (id) {
          // Legacy route: search by ID
          const { data, error: idError } = await supabase
            .from('ventures')
            .select('*')
            .eq('id', id)
            .maybeSingle();
          ventureData = data;
          error = idError;
        } else {
          setLoading(false);
          return;
        }

        if (error) {
          console.error('Error fetching venture:', error);
          setVenture(null);
        } else if (!ventureData) {
          console.log('No venture found with the provided ID/slug');
          setVenture(null);
        } else {
          // Use Supabase data directly
          setVenture(ventureData);
          setEditedVenture(ventureData);
        }
      } catch (error) {
        console.error('Error in fetchVentureData:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVentureData();
  }, [user, id, ventureSlug]);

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
           venture_name: editedVenture.venture_name,
           tagline: editedVenture.tagline,
           industry: editedVenture.industry,
           funding_stage: editedVenture.funding_stage,
           target_market: editedVenture.target_market,
           competitive_advantage: editedVenture.competitive_advantage,
           revenue_model: editedVenture.revenue_model,
           logo_url: editedVenture.logo_url
         })
         .eq('id', venture.id);

      if (error) throw error;

      setVenture(editedVenture);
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

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${venture.id}/logo.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('venture-images')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('venture-images')
        .getPublicUrl(fileName);

      const newVenture = { ...editedVenture, logo_url: data.publicUrl };
      setEditedVenture(newVenture);
      
      toast({
        title: "Success",
        description: "Image uploaded successfully!",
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

  if (loading) {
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

  if (!venture) {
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
              <h2 className="text-2xl font-bold text-foreground mb-2">Venture not found</h2>
              <p className="text-muted-foreground mb-4">The venture you're looking for doesn't exist or you don't have access to it.</p>
              <Button onClick={handleBack} variant="outline">
                Back to Ventures
              </Button>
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
      <div className="flex-1 lg:ml-64 bg-gray-50">
        <div className="max-w-7xl mx-auto p-6">
          {/* Header Section */}
          <Card className="bg-white rounded-2xl shadow-sm border border-gray-200 mb-6">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  {/* Logo */}
                  <div className="relative">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center shadow-lg">
                      {(isEditMode ? editedVenture.logo_url : venture.logo_url) ? (
                        <img 
                          src={isEditMode ? editedVenture.logo_url : venture.logo_url} 
                          alt={isEditMode ? editedVenture.venture_name : venture.venture_name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-2xl font-bold text-white">
                          {(isEditMode ? editedVenture.venture_name : venture.venture_name)?.charAt(0) || 'V'}
                        </span>
                      )}
                      {isEditMode && (
                        <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                          <label htmlFor="logo-upload" className="cursor-pointer">
                            <Camera className="h-6 w-6 text-white" />
                            <input
                              id="logo-upload"
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="hidden"
                              disabled={uploading}
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Venture Info */}
                  <div>
                    {isEditMode ? (
                      <>
                        <Input
                          value={editedVenture.industry || ''}
                          onChange={(e) => setEditedVenture({...editedVenture, industry: e.target.value})}
                          className="text-sm text-blue-600 mb-2 font-medium border-none p-0 h-auto bg-transparent"
                          placeholder="Industry"
                        />
                        <Input
                          value={editedVenture.venture_name || ''}
                          onChange={(e) => setEditedVenture({...editedVenture, venture_name: e.target.value})}
                          className="text-3xl font-bold text-gray-900 mb-2 border-none p-0 h-auto bg-transparent"
                          placeholder="Venture name"
                        />
                        <Input
                          value={editedVenture.tagline || ''}
                          onChange={(e) => setEditedVenture({...editedVenture, tagline: e.target.value})}
                          className="text-gray-500 text-lg border-none p-0 h-auto bg-transparent"
                          placeholder="Smart Roots. Stronger Harvests."
                        />
                      </>
                    ) : (
                      <>
                        <div className="text-sm text-blue-600 mb-2 font-medium">{venture.industry || 'Agritech'}</div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">{venture.venture_name}</h2>
                        <p className="text-gray-500 text-lg">{venture.tagline || 'Smart Roots. Stronger Harvests.'}</p>
                      </>
                    )}
                  </div>
                </div>
                
                {/* Edit Button */}
                <div className="flex gap-3">
                  {isEditMode ? (
                    <>
                      <Button 
                        onClick={handleCancel}
                        variant="outline"
                        className="px-6 py-2 rounded-full border-gray-300"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleSave}
                        className="bg-black text-white hover:bg-gray-800 px-6 py-2 rounded-full"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                    </>
                  ) : (
                    <Button 
                      onClick={handleEdit}
                      className="bg-black text-white hover:bg-gray-800 px-6 py-2 rounded-full flex items-center gap-2"
                    >
                      <Edit2 className="h-4 w-4" />
                      Edit Venture
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tab Navigation */}
          <Tabs defaultValue="overview" className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-2">
              <TabsList className="bg-transparent border-0 p-0 h-auto w-full justify-start">
                <TabsTrigger 
                  value="overview" 
                  className="data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 px-6 py-3 rounded-xl font-medium text-gray-600 flex items-center gap-2 transition-all"
                >
                  <div className="w-2 h-2 bg-blue-600 rounded-full data-[state=active]:bg-blue-600"></div>
                  Overview
                </TabsTrigger>
                <TabsTrigger 
                  value="progress" 
                  className="data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 px-6 py-3 rounded-xl font-medium text-gray-600 flex items-center gap-2 transition-all"
                >
                  <TrendingUp className="h-4 w-4" />
                  Progress Trends
                </TabsTrigger>
                <TabsTrigger 
                  value="makers" 
                  className="data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 px-6 py-3 rounded-xl font-medium text-gray-600 flex items-center gap-2 transition-all"
                >
                  <div className="w-4 h-4 flex items-center">
                    <div className="w-2 h-2 bg-gray-600 rounded-full mr-1"></div>
                    <div className="w-2 h-2 bg-gray-600 rounded-full"></div>
                  </div>
                  Makers & Backers
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="overview" className="space-y-6">
              {/* Top Status Cards Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-white rounded-2xl shadow-sm border border-gray-200">
                  <CardContent className="p-8 text-center">
                    {isEditMode ? (
                      <Input
                        value={editedVenture.funding_stage || ''}
                        onChange={(e) => setEditedVenture({...editedVenture, funding_stage: e.target.value})}
                        className="text-3xl font-bold text-gray-900 mb-3 text-center border-none bg-transparent p-0 h-auto"
                        placeholder="Pre-seed"
                      />
                    ) : (
                      <div className="text-3xl font-bold text-gray-900 mb-3">{venture.funding_stage || 'Pre-seed'}</div>
                    )}
                    <div className="text-sm text-gray-500 font-medium">Funding Status</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-white rounded-2xl shadow-sm border border-gray-200">
                  <CardContent className="p-8 text-center">
                    <div className="text-3xl font-bold text-gray-900 mb-3">Live</div>
                    <div className="text-sm text-gray-500 font-medium">Stage of Venture</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-white rounded-2xl shadow-sm border border-gray-200">
                  <CardContent className="p-8 text-center">
                    {isEditMode ? (
                      <Input
                        value={editedVenture.equity_range || ''}
                        onChange={(e) => setEditedVenture({...editedVenture, equity_range: e.target.value})}
                        className="text-3xl font-bold text-gray-900 mb-3 text-center border-none bg-transparent p-0 h-auto"
                        placeholder="10 - 20%"
                      />
                    ) : (
                      <div className="text-3xl font-bold text-gray-900 mb-3">{venture.equity_range || '10 - 20%'}</div>
                    )}
                    <div className="text-sm text-gray-500 font-medium">Equity Offered</div>
                  </CardContent>
                </Card>
              </div>

              {/* Elevator Pitch Section */}
              <Card className="bg-white rounded-2xl shadow-sm border border-gray-200">
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Target className="h-4 w-4 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Elevator Pitch</h3>
                  </div>
                  {isEditMode ? (
                    <Textarea
                      value={editedVenture.competitive_advantage || ''}
                      onChange={(e) => setEditedVenture({...editedVenture, competitive_advantage: e.target.value})}
                      className="text-gray-700 leading-relaxed min-h-[120px] resize-none border-gray-200"
                      placeholder="Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience..."
                    />
                  ) : (
                    <div className="text-gray-700 leading-relaxed space-y-4">
                      <p>
                        {venture.competitive_advantage || 'Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or S'}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Bottom Metrics Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-white rounded-2xl shadow-sm border border-gray-200">
                  <CardContent className="p-8 text-center">
                    {isEditMode ? (
                      <Input
                        value={editedVenture.team_size || ''}
                        onChange={(e) => setEditedVenture({...editedVenture, team_size: e.target.value})}
                        className="text-3xl font-bold text-gray-900 mb-3 text-center border-none bg-transparent p-0 h-auto"
                        placeholder="<10"
                      />
                    ) : (
                      <div className="text-3xl font-bold text-gray-900 mb-3">{venture.team_size ? `${venture.team_size}` : '<10'}</div>
                    )}
                    <div className="text-sm text-gray-500 font-medium">Current Team Size</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-white rounded-2xl shadow-sm border border-gray-200">
                  <CardContent className="p-8 text-center">
                    {isEditMode ? (
                      <Input
                        value={editedVenture.revenue_model || ''}
                        onChange={(e) => setEditedVenture({...editedVenture, revenue_model: e.target.value})}
                        className="text-3xl font-bold text-gray-900 mb-3 text-center border-none bg-transparent p-0 h-auto"
                        placeholder="$10K-50K"
                      />
                    ) : (
                      <div className="text-3xl font-bold text-gray-900 mb-3">{venture.revenue_model || '$10K-50K'}</div>
                    )}
                    <div className="text-sm text-gray-500 font-medium">Revenue (if applicable)</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-white rounded-2xl shadow-sm border border-gray-200">
                  <CardContent className="p-8 text-center">
                    <div className="text-3xl font-bold text-gray-900 mb-3">Full time</div>
                    <div className="text-sm text-gray-500 font-medium">Commitment level</div>
                  </CardContent>
                </Card>
              </div>

              {/* Company Values Section */}
              <Card className="bg-white rounded-2xl shadow-sm border border-gray-200">
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <BarChart3 className="h-4 w-4 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Company Values / Deal Breakers</h3>
                  </div>
                  {isEditMode ? (
                    <Textarea
                      value={editedVenture.target_market || ''}
                      onChange={(e) => setEditedVenture({...editedVenture, target_market: e.target.value})}
                      className="text-gray-700 leading-relaxed min-h-[120px] resize-none border-gray-200"
                      placeholder="Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience..."
                    />
                  ) : (
                    <div className="text-gray-700 leading-relaxed space-y-4">
                      <p>
                        {venture.target_market || 'Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience. Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or S'}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="progress" className="space-y-6">
              <Card className="bg-white rounded-2xl shadow-sm border border-gray-200">
                <CardContent className="p-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Progress Trends</h3>
                  <p className="text-gray-700">Progress metrics and trends will be displayed here.</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="makers" className="space-y-6">
              <Card className="bg-white rounded-2xl shadow-sm border border-gray-200">
                <CardContent className="p-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Makers & Backers</h3>
                  <p className="text-gray-700">Team and investor information will be displayed here.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default ViewVenture;