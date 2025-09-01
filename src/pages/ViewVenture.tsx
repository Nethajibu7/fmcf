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
import { deslugify } from '@/utils/slugify';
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

  useEffect(() => {
    const fetchVentureData = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        
        let ventureData = null;
        let error = null;
        
        if (ventureSlug) {
          // Slug route
          const searchName = deslugify(ventureSlug);
          const { data, error: slugError } = await supabase
            .from('ventures')
            .select('*')
            .ilike('venture_name', `%${searchName}%`)
            .single();
          ventureData = data;
          error = slugError;
        } else if (id) {
          // Legacy ID route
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

        if (error || !ventureData) {
          console.error('Error fetching venture:', error);
          setVenture({
            venture_name: "Not Found",
            tagline: "",
            industry: "",
            solution: "",
            values: "",
            teamSize: "",
            revenue: "",
            commitment: "",
            metrics: { farmsOnboarded: "", customerRetention: "", monthlyGrowth: [] }
          });
        } else {
          setVenture(ventureData);
          setEditedVenture(ventureData);
        }
      } catch (error) {
        console.error('Error in fetchVentureData:', error);
        setVenture({
          venture_name: "Not Found",
          tagline: "",
          industry: "",
          solution: "",
          values: "",
          teamSize: "",
          revenue: "",
          commitment: "",
          metrics: { farmsOnboarded: "", customerRetention: "", monthlyGrowth: [] }
        });
      } finally {
        setLoading(false);
      }
    };

    fetchVentureData();
  }, [user, id, ventureSlug]);

  const handleBack = () => {
    if (role && mainPage) {
      navigate(`/${role}-dashboard/${mainPage}`);
    } else {
      const userRole = currentRole || 'founder';
      navigate(`/${userRole}/ventures`);
    }
  };

  const handleEdit = () => {
    setIsEditMode(true);
  };

  const handleSave = async () => {
    if (!user || !venture?.id) return;
    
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
        {/* Banner */}
        <div 
          className="h-64 w-full bg-cover bg-center relative"
          style={{ backgroundImage: "url('/lovable-uploads/0c2eff67-a3a6-485e-9627-df265c1fdf2c.png')" }}
        >
          <div className="absolute inset-0 bg-black/20"></div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-t-3xl -mt-8 relative z-10 min-h-[calc(100vh-16rem)]">
          <div className="p-8">
            {/* Venture Info */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-20 bg-gray-900 rounded-2xl flex items-center justify-center shadow-sm">
                   {(isEditMode ? editedVenture.logo_url : venture.logo_url) ? (
                     <img 
                       src={isEditMode ? editedVenture.logo_url : venture.logo_url} 
                       alt={isEditMode ? editedVenture.venture_name : venture.venture_name}
                       className="w-14 h-14 object-contain"
                     />
                   ) : (
                     <span className="text-2xl font-bold text-white">
                       {(isEditMode ? editedVenture.venture_name : venture.venture_name)?.charAt(0) || 'V'}
                     </span>
                   )}
                  {isEditMode && (
                    <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">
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
                <div>
                  {isEditMode ? (
                    <>
                       <Input
                         value={editedVenture.industry}
                         onChange={(e) => setEditedVenture({...editedVenture, industry: e.target.value})}
                         className="text-sm text-blue-600 mb-1 font-medium border-none p-0 h-auto bg-transparent"
                         placeholder="Industry"
                       />
                       <Input
                         value={editedVenture.venture_name}
                         onChange={(e) => setEditedVenture({...editedVenture, venture_name: e.target.value})}
                         className="text-3xl font-bold text-gray-900 mb-1 border-none p-0 h-auto bg-transparent"
                         placeholder="Venture name"
                       />
                       <Input
                         value={editedVenture.tagline}
                         onChange={(e) => setEditedVenture({...editedVenture, tagline: e.target.value})}
                         className="text-gray-600 text-lg border-none p-0 h-auto bg-transparent"
                         placeholder="Tagline"
                       />
                    </>
                  ) : (
                    <>
                       <div className="text-sm text-blue-600 mb-1 font-medium">{venture.industry}</div>
                       <h2 className="text-3xl font-bold text-gray-900 mb-1">{venture.venture_name}</h2>
                       <p className="text-gray-600 text-lg">{venture.tagline}</p>
                    </>
                  )}
                </div>
              </div>
              
              <div className="flex gap-2">
                {isEditMode ? (
                  <>
                    <Button onClick={handleCancel} variant="outline" className="px-6 py-3 rounded-full font-medium">
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                    <Button onClick={handleSave} className="bg-green-600 text-white hover:bg-green-700 px-6 py-3 rounded-full font-medium">
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </Button>
                  </>
                ) : (
                  <Button onClick={handleEdit} className="bg-gray-900 text-white hover:bg-gray-800 px-6 py-3 rounded-full font-medium">
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit Venture
                  </Button>
                )}
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="overview" className="space-y-8">
              <TabsList className="bg-gray-100 border-0 p-1 rounded-lg h-12">
                <TabsTrigger value="overview" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2 rounded-lg font-medium flex items-center gap-2">
                  <div className="w-1 h-1 bg-blue-600 rounded-full"></div>
                  Overview
                </TabsTrigger>
                <TabsTrigger value="progress" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2 rounded-lg font-medium flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Progress Trends
                </TabsTrigger>
                <TabsTrigger value="makers" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2 rounded-lg font-medium flex items-center gap-2">
                  <div className="w-4 h-4 flex items-center">
                    <div className="w-2 h-2 bg-gray-600 rounded-full mr-1"></div>
                    <div className="w-2 h-2 bg-gray-600 rounded-full"></div>
                  </div>
                  Makers & Backers
                </TabsTrigger>
              </TabsList>

              {/* --- Overview Tab --- */}
              <TabsContent value="overview" className="space-y-8">
                {/* Elevator Pitch */}
                <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                  <CardContent className="p-8">
                    <div className="flex items-center gap-2 mb-6">
                      <Target className="h-5 w-5 text-blue-600" />
                      <h3 className="text-xl font-bold text-gray-900">Elevator Pitch</h3>
                    </div>
                    {isEditMode ? (
                      <Textarea
                        value={editedVenture.solution}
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
              </TabsContent>

              {/* --- Progress Tab --- */}
              <TabsContent value="progress" className="space-y-6">
                <Card className="bg-white border border-gray-200 rounded-2xl shadow-sm">
                  <CardContent className="p-8">
                    <h3 className="text-xl font-bold mb-4">Metrics</h3>
                    <pre>{JSON.stringify(venture.metrics, null, 2)}</pre>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* --- Makers Tab --- */}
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
