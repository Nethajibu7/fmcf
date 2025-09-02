import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Edit } from 'lucide-react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { ImageUpload } from '@/components/ui/image-upload';
import { toast } from '@/components/ui/use-toast';

interface Venture {
  id: string;
  venture_name: string;
  industry?: string;
  business_model?: string[];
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

  useEffect(() => {
    const fetchVenture = async () => {
      if (!user || !id) return;

      try {
        const { data, error } = await supabase
          .from('ventures')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) {
          console.error('Error fetching venture:', error);
          navigate('/dashboard/ventures');
        } else {
          setVenture(data);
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
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('pitchdeck_slides')
          .select('*')
          .eq('user_id', user.id)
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
  }, [user]);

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
            className="px-8 py-6 border-b border-gray-200 bg-cover bg-center bg-no-repeat mt-[50px] rounded-t-[20px] rounded-b-[0px]" 
            style={{ backgroundImage: "url('/lovable-uploads/f241072d-2290-4f9d-874c-f28a67f7e03b.png')" }}
          >
            <div className="flex items-center gap-4">
              <Button onClick={handleBack} variant="outline" size="sm" className="!bg-transparent !text-white rounded-full pr-0">
                <ArrowLeft className="h-4 w-4 mr-2" />
              </Button>
            </div>
            
            <div className="flex items-center justify-between bg-white mt-[50px] p-[25px] !rounded-[10px]">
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
                  {/* Image Upload Overlay */}
                  <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-full flex items-center justify-center">
                    <ImageUpload
                      currentImage={venture.logo_url}
                      onImageChange={handleLogoUpload}
                      disabled={uploading}
                      uploading={uploading}
                      className="w-full h-full"
                    />
                  </div>
                </div>
                
                <div>
                  {/* Industry Tag */}
                  <div className="mb-1">
                    <span className="text-sm text-blue-600 font-medium">
                      {venture.industry || 'Agritech'}
                    </span>
                  </div>
                  
                  {/* Venture Name */}
                  <h1 className="text-2xl font-bold text-gray-900">
                    {venture.venture_name}
                  </h1>
                  
                  {/* Tagline */}
                  <p className="text-gray-600 mt-1">
                    {venture.tagline || venture.target_market || 'Smart Roots. Stronger Harvests.'}
                  </p>
                </div>
              </div>
              
              {/* Edit Button */}
              <Button className="bg-gray-900 hover:bg-gray-800 text-white px-6 py-2 rounded-lg">
                <Edit className="h-4 w-4 mr-2" />
                Edit Venture
              </Button>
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
          <div className="px-8 py-8 max-w-[85%] justify-self-center">
            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="p-6 text-center">
                <CardContent className="p-0">
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">
                    {venture.funding_stage || 'Pre-seed'}
                  </h3>
                  <p className="text-gray-600">Funding Status</p>
                  {pitchdeckSlides.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Pitch Deck Slides:</h4>
                      <div className="space-y-2">
                        {pitchdeckSlides.map((slide) => (
                          <div key={slide.id} className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">{slide.venture_name}</span>
                              <span className="text-xs text-gray-500">{slide.stage}</span>
                            </div>
                            <p className="text-xs text-gray-600 mt-1">{slide.description}</p>
                            <div className="flex justify-between items-center mt-2">
                              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">{slide.category}</span>
                              <span className="text-xs text-gray-500">{slide.ask}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              <Card className="p-6 text-center">
                <CardContent className="p-0">
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">Live</h3>
                  <p className="text-gray-600">Stage of Venture</p>
                </CardContent>
              </Card>
              
              <Card className="p-6 text-center">
                <CardContent className="p-0">
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">
                    {venture.equity_range || '10 - 20%'}
                  </h3>
                  <p className="text-gray-600">Equity Offered</p>
                </CardContent>
              </Card>
            </div>

            {/* Elevator Pitch Section */}
            <Card className="mb-8">
              <CardContent className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="text-blue-600">💡</span>
                  <h2 className="text-lg font-semibold text-gray-900">Elevator Pitch</h2>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  {venture.competitive_advantage || 
                   `Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience. ${venture.venture_name} offers an AI-powered crop management platform that combines satellite imagery, IoT soil sensors, and machine learning to optimize irrigation, nutrient cycles, and pest control—reducing waste and increasing yields by up to 30%.`}
                </p>
              </CardContent>
            </Card>

            {/* Bottom Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="p-6 text-center">
                <CardContent className="p-0">
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">
                    {venture.team_size ? `<${venture.team_size + 5}` : '<10'}
                  </h3>
                  <p className="text-gray-600">Current Team Size</p>
                </CardContent>
              </Card>
              
              <Card className="p-6 text-center">
                <CardContent className="p-0">
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">$10K-50K</h3>
                  <p className="text-gray-600">Revenue (if applicable)</p>
                </CardContent>
              </Card>
              
              <Card className="p-6 text-center">
                <CardContent className="p-0">
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">Full time</h3>
                  <p className="text-gray-600">Commitment level</p>
                </CardContent>
              </Card>
            </div>

            {/* Company Values / Deal Breakers */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="text-blue-600">💬</span>
                  <h2 className="text-lg font-semibold text-gray-900">Company Values / Deal Breakers</h2>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  {venture.growth_strategy || 
                   `Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience. We value innovation, sustainability, and data-driven decision making. Deal breakers include lack of commitment to environmental impact and unwillingness to embrace cutting-edge technology solutions.`}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewVenture;