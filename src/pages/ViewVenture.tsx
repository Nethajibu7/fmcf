import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Edit, Tv, MessageCircleHeart, Save, X, MessageCircle, UserPlus } from 'lucide-react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { ImageUpload } from '@/components/ui/image-upload';
import { toast } from '@/components/ui/use-toast';

interface Venture {
  id: string;
  user_id: string;
  venture_name: string;
  industry?: string;
  stage_of_venture?: string;
  current_team?: string;
  target_market?: string;
  funding_stage?: string;
  team_size?: number;
  location?: string;
  revenue_model?: string;
  competitive_advantage?: string;
  growth_strategy?: string;
  tagline?: string;
  logo_url?: string;
  image_url?: string;
  equity_range?: string;
  created_at: string;
}

const ViewVenture: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [venture, setVenture] = useState<Venture | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [uploading, setUploading] = useState(false);
  const [pitchdeckSlides, setPitchdeckSlides] = useState<any[]>([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedVenture, setEditedVenture] = useState<Venture | null>(null);
  const [saving, setSaving] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'none' | 'pending' | 'connected' | 'loading'>('loading');
  const [sendingConnection, setSendingConnection] = useState(false);

  useEffect(() => {
    const fetchVenture = async () => {
      if (!user || !id) return;

      try {
        const { data, error } = await supabase
          .from('ventures')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (error) {
          console.error('Error fetching venture:', error);
          navigate('/dashboard/ventures');
        } else {
          setVenture(data);
          setEditedVenture(data);
        }
      } catch (error) {
        console.error('Error fetching venture:', error);
        navigate('/dashboard/ventures');
      } finally {
        setLoading(false);
      }
    };

    fetchVenture();
  }, [user, id, navigate]);

  useEffect(() => {
    const fetchPitchdeckSlides = async () => {
      if (!venture) return;

      try {
        const { data, error } = await supabase
          .from('pitchdeck_slides')
          .select('*')
          .eq('user_id', venture.user_id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching pitchdeck slides:', error);
        } else {
          setPitchdeckSlides(data || []);
        }
      } catch (error) {
        console.error('Error fetching pitchdeck slides:', error);
      }
    };

    fetchPitchdeckSlides();
  }, [venture]);

  // Check connection status with venture owner
  useEffect(() => {
    const checkConnectionStatus = async () => {
      if (!user || !venture || venture.user_id === user.id) {
        setConnectionStatus('none');
        return;
      }

      try {
        const { data, error } = await supabase
          .from('connections')
          .select('status')
          .or(`and(requester_id.eq.${user.id},recipient_id.eq.${venture.user_id}),and(requester_id.eq.${venture.user_id},recipient_id.eq.${user.id})`)
          .maybeSingle();

        if (error) {
          console.error('Error checking connection status:', error);
          setConnectionStatus('none');
        } else if (data) {
          setConnectionStatus(data.status as 'pending' | 'connected');
        } else {
          setConnectionStatus('none');
        }
      } catch (error) {
        console.error('Error checking connection status:', error);
        setConnectionStatus('none');
      }
    };

    checkConnectionStatus();
  }, [user, venture]);

  // Handle back navigation
  const handleBack = () => {
    navigate('/dashboard/ventures');
  };

  // Handle logo upload
  const handleLogoUpload = async (file: File) => {
    if (!user || !id) return;
    
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${id}/logo-${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('venture-images')
        .upload(fileName, file, {
          upsert: true
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('venture-images')
        .getPublicUrl(fileName);

      const { error: updateError } = await supabase
        .from('ventures')
        .update({ logo_url: publicUrl })
        .eq('id', id)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      setVenture(prev => prev ? { ...prev, logo_url: publicUrl } : null);
      toast({ title: "Logo updated successfully!" });
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast({ title: "Failed to upload logo", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  // Handle main image upload
  const handleMainImageUpload = async (file: File) => {
    if (!user || !id) return;
    
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${id}/main-image-${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('venture-images')
        .upload(fileName, file, {
          upsert: true
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('venture-images')
        .getPublicUrl(fileName);

      const { error: updateError } = await supabase
        .from('ventures')
        .update({ image_url: publicUrl })
        .eq('id', id)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      setVenture(prev => prev ? { ...prev, image_url: publicUrl } : null);
      toast({ title: "Image updated successfully!" });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({ title: "Failed to upload image", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  // Handle edit mode toggle
  const handleEditToggle = () => {
    if (isEditMode) {
      setEditedVenture(venture);
    }
    setIsEditMode(!isEditMode);
  };

  // Handle input changes
  const handleInputChange = (field: keyof Venture, value: string | number) => {
    if (!editedVenture) return;
    setEditedVenture({
      ...editedVenture,
      [field]: value
    });
  };

  // Handle save changes
  const handleSave = async () => {
    if (!user || !id || !editedVenture) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('ventures')
        .update({
          venture_name: editedVenture.venture_name,
          industry: editedVenture.industry,
          stage_of_venture: editedVenture.stage_of_venture,
          current_team: editedVenture.current_team,
          target_market: editedVenture.target_market,
          funding_stage: editedVenture.funding_stage,
          team_size: editedVenture.team_size,
          location: editedVenture.location,
          revenue_model: editedVenture.revenue_model,
          competitive_advantage: editedVenture.competitive_advantage,
          growth_strategy: editedVenture.growth_strategy,
          tagline: editedVenture.tagline,
          equity_range: editedVenture.equity_range
        })
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      // Fetch the updated venture data from database to ensure UI reflects changes
      const { data: updatedVenture, error: fetchError } = await supabase
        .from('ventures')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (fetchError) throw fetchError;

      setVenture(updatedVenture);
      setEditedVenture(updatedVenture);
      setIsEditMode(false);
      toast({ title: "Venture updated successfully!" });
    } catch (error) {
      console.error('Error updating venture:', error);
      toast({ title: "Failed to update venture", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  // Handle sending connection request for venture opportunity
  const handleSendConnectionRequest = async () => {
    if (!user || !venture) return;

    setSendingConnection(true);
    try {
      // Insert into venture_requests table to track venture-specific requests
      const { error: ventureRequestError } = await supabase
        .from('venture_requests')
        .insert({
          requester_id: user.id,
          venture_id: venture.id,
          venture_owner_id: venture.user_id,
          status: 'pending'
        });

      if (ventureRequestError) throw ventureRequestError;

      // Also create a general connection if it doesn't exist
      const { error: connectionError } = await supabase
        .from('connections')
        .insert({
          requester_id: user.id,
          recipient_id: venture.user_id,
          status: 'pending'
        });

      // Ignore duplicate connection errors since venture request is what matters
      if (connectionError && !connectionError.message?.includes('duplicate')) {
        throw connectionError;
      }

      setConnectionStatus('pending');
      toast({ title: "Connection request sent for this venture opportunity!" });
    } catch (error) {
      console.error('Error sending connection request:', error);
      toast({ title: "Failed to send connection request", variant: "destructive" });
    } finally {
      setSendingConnection(false);
    }
  };

  // Handle sending message
  const handleSendMessage = () => {
    if (!venture) return;
    // Navigate to messages page with the venture owner pre-selected
    navigate(`/messages?user=${venture.user_id}`);
  };

  // Generate initials from venture name
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <div className="hidden lg:block">
          <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
            <DashboardSidebar />
          </div>
        </div>
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading venture details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!venture) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <div className="hidden lg:block">
          <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
            <DashboardSidebar />
          </div>
        </div>
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Venture not found</h2>
            <p className="text-gray-600 mb-4">The venture you're looking for doesn't exist or you don't have access to it.</p>
            <Button onClick={() => navigate('/dashboard/ventures')} className="bg-blue-600 hover:bg-blue-700">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Ventures
            </Button>
          </div>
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
        <div className="bg-[#F7F5F6]">
          {/* Header Section */}
          <div 
            className="px-8 py-6 border-b border-gray-200 bg-cover bg-center bg-no-repeat mt-[50px] rounded-t-[20px] rounded-b-[0px] mb-[90px]" 
            style={{ backgroundImage: "url('/lovable-uploads/f241072d-2290-4f9d-874c-f28a67f7e03b.png')" }}
          >
            <div className="flex items-center gap-4">
              <Button onClick={handleBack} variant="outline" size="sm" className="!bg-transparent !text-white rounded-full pr-0">
                <ArrowLeft className="h-4 w-4 mr-2" />
              </Button>
            </div>
            
            <div className="flex items-center justify-between bg-white mt-[50px] p-[25px] !rounded-[10px] w-[85%] justify-self-center -mb-[90px]">
              <div className="flex items-center space-x-4">
                {/* Logo */}
                <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center overflow-hidden relative group">
                  {venture.logo_url ? (
                    <img 
                      src={venture.logo_url} 
                      alt={venture.venture_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white text-lg font-bold">
                      {getInitials(venture.venture_name)}
                    </span>
                  )}
                  {/* Image Upload Overlay - Only show for venture owner */}
                  {user && venture.user_id === user.id && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-full flex items-center justify-center">
                      <ImageUpload
                        currentImage={venture.logo_url}
                        onImageChange={handleLogoUpload}
                        disabled={uploading}
                        uploading={uploading}
                        className="w-full h-full"
                      />
                    </div>
                  )}
                </div>
                
                <div>
                  {/* Industry Tag */}
                  <div className="mb-1">
                    {isEditMode ? (
                      <Input
                        value={editedVenture?.industry || ''}
                        onChange={(e) => handleInputChange('industry', e.target.value)}
                        className="text-sm text-blue-600 font-medium bg-transparent border-blue-200"
                        placeholder="Industry"
                      />
                    ) : (
                      <span className="text-sm text-blue-600 font-medium">
                        {venture.industry || 'Agritech'}
                      </span>
                    )}
                  </div>
                  
                  {/* Venture Name */}
                  {isEditMode ? (
                    <Input
                      value={editedVenture?.venture_name || ''}
                      onChange={(e) => handleInputChange('venture_name', e.target.value)}
                      className="text-2xl font-bold text-gray-900 bg-transparent border-gray-300"
                      placeholder="Venture Name"
                    />
                  ) : (
                    <h1 className="text-2xl font-bold text-gray-900">
                      {venture.venture_name}
                    </h1>
                  )}
                  
                  {/* Tagline */}
                  {isEditMode ? (
                    <Input
                      value={editedVenture?.tagline || ''}
                      onChange={(e) => handleInputChange('tagline', e.target.value)}
                      className="text-gray-600 mt-1 bg-transparent border-gray-200"
                      placeholder="Tagline"
                    />
                  ) : (
                    <p className="text-gray-600 mt-1">
                      {venture.tagline || venture.target_market || 'Smart Roots. Stronger Harvests.'}
                    </p>
                  )}
                </div>
              </div>
              
              {/* Action Buttons - Show different buttons based on relationship */}
              {user && (
                <div className="flex gap-2">
                  {venture.user_id === user.id ? (
                    // Own venture - Show Edit/Save/Cancel buttons
                    isEditMode ? (
                      <>
                        <Button 
                          onClick={handleEditToggle}
                          variant="outline"
                          className="px-6 py-2 rounded-lg"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleSave}
                          disabled={saving}
                          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg"
                        >
                          <Save className="h-4 w-4 mr-2" />
                          {saving ? 'Saving...' : 'Save'}
                        </Button>
                      </>
                    ) : (
                      <Button 
                        onClick={handleEditToggle}
                        className="bg-gray-900 hover:bg-gray-800 text-white px-6 py-2 rounded-lg"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Venture
                      </Button>
                    )
                  ) : connectionStatus === 'connected' ? (
                    // Connected user's venture - Show Send Message button
                    <Button 
                      onClick={handleSendMessage}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Send Message
                    </Button>
                  ) : connectionStatus === 'pending' ? (
                    // Pending connection - Show disabled button
                    <Button 
                      disabled
                      variant="outline"
                      className="px-6 py-2 rounded-lg opacity-50"
                    >
                      <UserPlus className="h-4 w-4 mr-2" />
                      Request Pending
                    </Button>
                  ) : connectionStatus === 'none' ? (
                    // No connection - Show Connect button
                    <Button 
                      onClick={handleSendConnectionRequest}
                      disabled={sendingConnection}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg"
                    >
                      <UserPlus className="h-4 w-4 mr-2" />
                      {sendingConnection ? 'Sending...' : 'Connect for Opportunity'}
                    </Button>
                  ) : (
                    // Loading state
                    <Button 
                      disabled
                      variant="outline"
                      className="px-6 py-2 rounded-lg opacity-50"
                    >
                      Loading...
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="px-8 border-b border-gray-200  max-w-[85%] justify-self-center">
            <nav className="flex space-x-8">
              {[
                { id: 'overview', label: 'Overview', icon: '📊' },
                { id: 'progress', label: 'Progress Trends', icon: '📈' },
                { id: 'makers', label: 'Makers & Backers', icon: '👥' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-gray-900 text-gray-900'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span className="font-medium">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Content Area */}
          <div className="px-8 py-8 w-[85%] justify-self-center">
            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="p-6 text-center">
                <CardContent className="p-0">
                  {isEditMode ? (
                    <Input
                      value={editedVenture?.funding_stage || ''}
                      onChange={(e) => handleInputChange('funding_stage', e.target.value)}
                      className="text-2xl font-bold text-gray-900 mb-1 text-center bg-transparent border-gray-200"
                      placeholder="Funding Status"
                    />
                  ) : (
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">
                     {pitchdeckSlides[0]?.stage || venture.funding_stage || 'Pre-seed'}
                    </h3>
                  )}
                  <h3 className="text-gray-600">Funding Status</h3>
                </CardContent>
              </Card>
              
              <Card className="p-6 text-center">
                <CardContent className="p-0">
                  {isEditMode ? (
                    <Input
                      value={editedVenture?.stage_of_venture || ''}
                      onChange={(e) => handleInputChange('stage_of_venture', e.target.value)}
                      className="text-2xl font-bold text-gray-900 mb-1 text-center bg-transparent border-gray-200"
                      placeholder="Stage of Venture"
                    />
                  ) : (
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">
                      {venture.stage_of_venture || 'Live'}
                    </h3>
                  )}
                  <h3 className="text-gray-600">Stage of Venture</h3>
                </CardContent>
              </Card>
              
              <Card className="p-6 text-center">
                <CardContent className="p-0">
                  {isEditMode ? (
                    <Input
                      value={editedVenture?.equity_range || ''}
                      onChange={(e) => handleInputChange('equity_range', e.target.value)}
                      className="text-2xl font-bold text-gray-900 mb-1 text-center bg-transparent border-gray-200"
                      placeholder="Equity Offered"
                    />
                  ) : (
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">
                      {pitchdeckSlides[0]?.equity_range || venture.equity_range || '10 - 20%'}
                    </h3>
                  )}
                  <h3 className="text-gray-600">Equity Offered</h3>
                </CardContent>
              </Card>
            </div>

            {/* Elevator Pitch Section */}
            <Card className="mb-8">
              <CardContent className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Tv className="w-5 h-5 text-blue-600" />
                  Elevator Pitch
                </h2>
                </div>
                {isEditMode ? (
                  <Textarea
                    value={editedVenture?.competitive_advantage || ''}
                    onChange={(e) => handleInputChange('competitive_advantage', e.target.value)}
                    className="text-gray-700 leading-relaxed min-h-[100px] bg-transparent border-gray-200"
                    placeholder="Enter your elevator pitch..."
                  />
                ) : (
                  <p className="text-gray-700 leading-relaxed">
                    {venture.competitive_advantage || 'Enter your elevator pitch...'}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Bottom Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="p-6 text-center">
                <CardContent className="p-0">
                  {isEditMode ? (
                    <Input
                      value={editedVenture?.current_team || ''}
                      onChange={(e) => handleInputChange('current_team', e.target.value)}
                      className="text-2xl font-bold text-gray-900 mb-1 text-center bg-transparent border-gray-200"
                      placeholder="Current Team Size"
                    />
                  ) : (
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">
                      {venture.current_team || '<10 people'}
                    </h3>
                  )}
                  <h3 className="text-gray-600">Current Team Size</h3>
                </CardContent>
              </Card>
              
              <Card className="p-6 text-center">
                <CardContent className="p-0">
                  {isEditMode ? (
                    <Input
                      value={editedVenture?.revenue_model || ''}
                      onChange={(e) => handleInputChange('revenue_model', e.target.value)}
                      className="text-2xl font-bold text-gray-900 mb-1 text-center bg-transparent border-gray-200"
                      placeholder="Revenue"
                    />
                  ) : (
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">
                      {venture.revenue_model || '$10K-50K'}
                    </h3>
                  )}
                  <h3 className="text-gray-600">Revenue (if applicable)</h3>
                </CardContent>
              </Card>
              
              <Card className="p-6 text-center">
                <CardContent className="p-0">
                  {isEditMode ? (
                    <Input
                      value={editedVenture?.location || ''}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className="text-2xl font-bold text-gray-900 mb-1 text-center bg-transparent border-gray-200"
                      placeholder="Commitment level"
                    />
                  ) : (
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">
                      {venture.location || 'Full time'}
                    </h3>
                  )}
                  <h3 className="text-gray-600">Commitment level</h3>
                </CardContent>
              </Card>
            </div>

            {/* Company Values / Deal Breakers */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <MessageCircleHeart className="w-5 h-5 text-blue-600" />
                  Company Values / Deal Breakers
                </h2>
                </div>
                {isEditMode ? (
                  <Textarea
                    value={editedVenture?.growth_strategy || ''}
                    onChange={(e) => handleInputChange('growth_strategy', e.target.value)}
                    className="text-gray-700 leading-relaxed min-h-[100px] bg-transparent border-gray-200"
                    placeholder="Enter company values and deal breakers..."
                  />
                ) : (
                  <p className="text-gray-700 leading-relaxed">
                    {venture.growth_strategy || 'Enter company values and deal breakers...'}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewVenture;