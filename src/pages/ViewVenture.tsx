import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Edit2, TrendingUp, Target, BarChart3, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ImageUpload } from '@/components/ui/image-upload';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useMultiRoleAuth } from '@/hooks/useMultiRoleAuth';
import { deslugify } from '@/utils/slugify';
import { useToast } from '@/hooks/use-toast';

const ViewVenture: React.FC = () => {
  const navigate = useNavigate();
  const { id, role, mainPage, ventureSlug } = useParams();
  const { user } = useAuth();
  const { currentRole } = useMultiRoleAuth();
  const { toast } = useToast();

  const [venture, setVenture] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedVenture, setEditedVenture] = useState<any>({});
  const [uploading, setUploading] = useState(false);
  const [pitchdeckSlides, setPitchdeckSlides] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(`dashboard_visited_${user.id}`, 'true');
    }

    const fetchVentureData = async () => {
      if (!user) return;

      try {
        setLoading(true);
        let ventureData = null;

        if (ventureSlug) {
          const searchName = deslugify(ventureSlug);
          const { data, error } = await supabase
            .from('ventures')
            .select('*')
            .ilike('venture_name', `%${searchName}%`)
            .single();
          if (error) throw error;
          ventureData = data;
        } else if (id) {
          const { data, error } = await supabase
            .from('ventures')
            .select('*')
            .eq('id', id)
            .single();
          if (error) throw error;
          ventureData = data;
        }

        if (ventureData) {
          setVenture(ventureData);
          setEditedVenture(ventureData);
        }
      } catch (error) {
        console.error('Error fetching venture data:', error);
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

      if (error) throw error;
      setPitchdeckSlides(data || []);
    } catch (error) {
      console.error('Error fetching pitchdeck slides:', error);
    }
  };

  const handleSave = async () => {
    if (!user || !venture?.id) return;

    try {
      const { data, error } = await supabase
        .from('ventures')
        .update({
          venture_name: editedVenture.venture_name,
          tagline: editedVenture.tagline,
          industry: editedVenture.category,
          funding_stage: editedVenture.stage,
          target_market: editedVenture.solution,
          competitive_advantage: editedVenture.values,
          revenue_model: editedVenture.revenue,
          logo_url: editedVenture.logo,
          team_size: parseInt(editedVenture.teamSize) || null,
        })
        .eq('id', venture.id)
        .select()
        .single();

      if (error) throw error;

      setVenture(data);
      setEditedVenture(data);
      setIsEditMode(false);

      toast({
        title: "Success",
        description: "Venture updated successfully!",
      });
    } catch (error) {
      console.error('Error updating venture:', error);
      toast({
        title: "Error",
        description: "Failed to update venture.",
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    setEditedVenture(venture);
    setIsEditMode(false);
  };

  const handleImageUpload = async (file: File | null) => {
    if (!file || !user || !venture?.id) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${venture.id}/logo.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('venture-images')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('venture-images').getPublicUrl(fileName);

      const newLogo = data.publicUrl;
      setEditedVenture((prev: any) => ({ ...prev, logo: newLogo }));
      setVenture((prev: any) => ({ ...prev, logo: newLogo }));

      await supabase.from('ventures').update({ logo_url: newLogo }).eq('id', venture.id);

      toast({
        title: "Success",
        description: "Image uploaded successfully!",
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Error",
        description: "Image upload failed.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleImageRemove = async () => {
    if (!venture?.id) return;

    try {
      await supabase.from('ventures').update({ logo_url: null }).eq('id', venture.id);
      setEditedVenture((prev: any) => ({ ...prev, logo: null }));
      setVenture((prev: any) => ({ ...prev, logo: null }));

      toast({
        title: "Success",
        description: "Image removed successfully!",
      });
    } catch (error) {
      console.error('Error removing image:', error);
      toast({
        title: "Error",
        description: "Failed to remove image.",
        variant: "destructive",
      });
    }
  };

  if (loading || !venture) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading venture details...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      <div className="flex-1 lg:ml-64">
        {/* Banner */}
        <div className="h-64 w-full bg-cover bg-center relative" style={{ backgroundImage: "url('/lovable-uploads/banner.png')" }}>
          <div className="absolute inset-0 bg-black/20"></div>
        </div>

        <div className="bg-[#F7F5F6] rounded-t-3xl -mt-10 relative z-10 min-h-[calc(100vh-16rem)]">
          <div className="p-8">
            {/* Venture Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <ImageUpload
                  currentImage={isEditMode ? editedVenture.logo : venture.logo}
                  onImageChange={handleImageUpload}
                  onImageRemove={handleImageRemove}
                  className="w-20 h-20"
                  uploading={uploading}
                />
                <div>
                  {isEditMode ? (
                    <>
                      <Input
                        value={editedVenture.category || ""}
                        onChange={(e) => setEditedVenture({ ...editedVenture, category: e.target.value })}
                        placeholder="Category"
                        className="text-sm text-blue-600 mb-1 font-medium bg-transparent border-none"
                      />
                      <Input
                        value={editedVenture.venture_name || ""}
                        onChange={(e) => setEditedVenture({ ...editedVenture, venture_name: e.target.value })}
                        placeholder="Venture name"
                        className="text-3xl font-bold mb-1 bg-transparent border-none"
                      />
                      <Input
                        value={editedVenture.tagline || ""}
                        onChange={(e) => setEditedVenture({ ...editedVenture, tagline: e.target.value })}
                        placeholder="Tagline"
                        className="text-lg text-gray-600 bg-transparent border-none"
                      />
                    </>
                  ) : (
                    <>
                      <div className="text-sm text-blue-600 mb-1">{venture.category}</div>
                      <h1 className="text-3xl font-bold mb-1">{venture.venture_name}</h1>
                      <p className="text-lg text-gray-600">{venture.tagline}</p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                {isEditMode ? (
                  <>
                    <Button onClick={handleCancel} variant="outline">
                      <X className="h-4 w-4 mr-2" /> Cancel
                    </Button>
                    <Button onClick={handleSave} className="bg-green-600 text-white">
                      <Save className="h-4 w-4 mr-2" /> Save
                    </Button>
                  </>
                ) : (
                  <Button onClick={() => setIsEditMode(true)} className="bg-gray-900 text-white">
                    <Edit2 className="h-4 w-4 mr-2" /> Edit Venture
                  </Button>
                )}
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="overview">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="progress">Progress Trends</TabsTrigger>
                <TabsTrigger value="makers">Makers & Backers</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-8">
                {/* Funding, Stage, Equity */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card><CardContent className="p-6 text-center">{venture.funding_stage || "Pre-seed"}</CardContent></Card>
                  <Card><CardContent className="p-6 text-center">{venture.industry || "Live"}</CardContent></Card>
                  <Card><CardContent className="p-6 text-center">{venture.equity_range || "10 - 20%"}</CardContent></Card>
                </div>

                {/* Elevator Pitch */}
                <Card>
                  <CardContent className="p-6">
                    <h3 className="font-bold mb-2">Elevator Pitch</h3>
                    {isEditMode ? (
                      <Textarea
                        value={editedVenture.solution || ""}
                        onChange={(e) => setEditedVenture({ ...editedVenture, solution: e.target.value })}
                      />
                    ) : (
                      <p>{venture.solution}</p>
                    )}
                  </CardContent>
                </Card>

                {/* Pitchdeck Slides */}
                {pitchdeckSlides.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="font-bold text-xl">Pitch Deck Slides</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {pitchdeckSlides.map((slide) => (
                        <Card key={slide.id}>
                          <CardContent className="p-4">
                            <h3 className="font-semibold">{slide.venture_name}</h3>
                            <p className="text-sm text-gray-600">{slide.category}</p>
                            {slide.description && <p className="mt-2">{slide.description}</p>}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="progress">
                <Card><CardContent className="p-6">Progress charts will be displayed here.</CardContent></Card>
              </TabsContent>

              <TabsContent value="makers">
                <Card><CardContent className="p-6">Team & Investors info goes here.</CardContent></Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewVenture;
