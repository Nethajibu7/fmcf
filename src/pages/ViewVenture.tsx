import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, Camera, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useMultiRoleAuth } from '@/hooks/useMultiRoleAuth';
import { slugify, deslugify } from '@/utils/slugify';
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
              .eq('user_id', user.id)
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
            .eq('user_id', user.id)
            .maybeSingle();
          ventureData = data;
          error = idError;
        } else {
          return;
        }

        if (error) {
          console.error("Supabase fetch error:", error);
          setVenture(null);
        } else if (ventureData) {
          console.log("Fetched venture data:", ventureData);
          setVenture(ventureData);
          setEditedVenture(ventureData);
        } else {
          console.log("No venture found");
          setVenture(null);
        }
      } catch (error) {
        console.error('Error in fetchVentureData:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVentureData();
  }, [user, id, ventureSlug]);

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
           growth_strategy: editedVenture.growth_strategy,
           location: editedVenture.location,
           team_size: editedVenture.team_size,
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
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Back
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-card border-r border-border shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Header */}
        <div className="bg-card border-b border-border">
          <div className="p-6">
            <div className="flex items-center gap-4">
              <Button onClick={handleBack} variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <h1 className="text-2xl font-bold text-foreground">Venture Details</h1>
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className="p-6 space-y-6">
          {/* Venture Header Card */}
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="relative w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                    {(isEditMode ? editedVenture.logo_url : venture.logo_url) ? (
                      <img 
                        src={isEditMode ? editedVenture.logo_url : venture.logo_url} 
                        alt={isEditMode ? editedVenture.venture_name : venture.venture_name}
                        className="w-12 h-12 object-contain rounded"
                      />
                    ) : (
                      <span className="text-xl font-bold text-muted-foreground">
                        {(isEditMode ? editedVenture.venture_name : venture.venture_name)?.charAt(0) || 'V'}
                      </span>
                    )}
                    {isEditMode && (
                      <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                        <label htmlFor="logo-upload" className="cursor-pointer">
                          <Camera className="h-4 w-4 text-white" />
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
                  <div className="flex-1">
                    {isEditMode ? (
                      <div className="space-y-2">
                        <Input
                          value={editedVenture.venture_name || ''}
                          onChange={(e) => setEditedVenture({...editedVenture, venture_name: e.target.value})}
                          className="text-2xl font-bold"
                          placeholder="Venture name"
                        />
                        <Input
                          value={editedVenture.tagline || ''}
                          onChange={(e) => setEditedVenture({...editedVenture, tagline: e.target.value})}
                          className="text-muted-foreground"
                          placeholder="Tagline"
                        />
                        <Input
                          value={editedVenture.industry || ''}
                          onChange={(e) => setEditedVenture({...editedVenture, industry: e.target.value})}
                          className="text-sm"
                          placeholder="Industry"
                        />
                      </div>
                    ) : (
                      <div>
                        <h2 className="text-2xl font-bold text-foreground mb-1">{venture.venture_name}</h2>
                        <p className="text-muted-foreground mb-2">{venture.tagline}</p>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                          {venture.industry}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {isEditMode ? (
                    <>
                      <Button onClick={handleCancel} variant="outline" size="sm">
                        <X className="h-4 w-4 mr-1" />
                        Cancel
                      </Button>
                      <Button onClick={handleSave} size="sm">
                        <Save className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                    </>
                  ) : (
                    <Button onClick={handleEdit} variant="outline" size="sm">
                      <Edit2 className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Venture Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Basic Info Card */}
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-4">Basic Information</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-muted-foreground">Funding Stage</label>
                    {isEditMode ? (
                      <Input
                        value={editedVenture.funding_stage || ''}
                        onChange={(e) => setEditedVenture({...editedVenture, funding_stage: e.target.value})}
                        className="mt-1"
                        placeholder="e.g., Seed, Series A"
                      />
                    ) : (
                      <p className="text-foreground font-medium">{venture.funding_stage || 'Not specified'}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Team Size</label>
                    {isEditMode ? (
                      <Input
                        type="number"
                        value={editedVenture.team_size || ''}
                        onChange={(e) => setEditedVenture({...editedVenture, team_size: parseInt(e.target.value)})}
                        className="mt-1"
                        placeholder="Number of team members"
                      />
                    ) : (
                      <p className="text-foreground font-medium">{venture.team_size || 'Not specified'}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Location</label>
                    {isEditMode ? (
                      <Input
                        value={editedVenture.location || ''}
                        onChange={(e) => setEditedVenture({...editedVenture, location: e.target.value})}
                        className="mt-1"
                        placeholder="Company location"
                      />
                    ) : (
                      <p className="text-foreground font-medium">{venture.location || 'Not specified'}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Target Market Card */}
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-4">Target Market</h3>
                {isEditMode ? (
                  <Textarea
                    value={editedVenture.target_market || ''}
                    onChange={(e) => setEditedVenture({...editedVenture, target_market: e.target.value})}
                    className="min-h-[120px]"
                    placeholder="Describe your target market..."
                  />
                ) : (
                  <p className="text-muted-foreground leading-relaxed">
                    {venture.target_market || 'Target market not specified'}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Revenue Model Card */}
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-4">Revenue Model</h3>
                {isEditMode ? (
                  <Textarea
                    value={editedVenture.revenue_model || ''}
                    onChange={(e) => setEditedVenture({...editedVenture, revenue_model: e.target.value})}
                    className="min-h-[120px]"
                    placeholder="Describe your revenue model..."
                  />
                ) : (
                  <p className="text-muted-foreground leading-relaxed">
                    {venture.revenue_model || 'Revenue model not specified'}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Competitive Advantage Card */}
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <h3 className="font-semibold text-foreground mb-4">Competitive Advantage</h3>
              {isEditMode ? (
                <Textarea
                  value={editedVenture.competitive_advantage || ''}
                  onChange={(e) => setEditedVenture({...editedVenture, competitive_advantage: e.target.value})}
                  className="min-h-[120px]"
                  placeholder="What makes your venture unique?"
                />
              ) : (
                <p className="text-muted-foreground leading-relaxed">
                  {venture.competitive_advantage || 'Competitive advantage not specified'}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Growth Strategy Card */}
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <h3 className="font-semibold text-foreground mb-4">Growth Strategy</h3>
              {isEditMode ? (
                <Textarea
                  value={editedVenture.growth_strategy || ''}
                  onChange={(e) => setEditedVenture({...editedVenture, growth_strategy: e.target.value})}
                  className="min-h-[120px]"
                  placeholder="Describe your growth strategy..."
                />
              ) : (
                <p className="text-muted-foreground leading-relaxed">
                  {venture.growth_strategy || 'Growth strategy not specified'}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ViewVenture;