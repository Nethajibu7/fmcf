
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ProfileImageUpload } from '@/components/ProfileImageUpload';
import { FounderLayout } from '@/layouts/FounderLayout';
import { 
  Search, 
  Globe, 
  Eye, 
  Plus, 
  Star, 
  MapPin, 
  ArrowLeft,
  Edit,
  Save,
  X,
  PenTool
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ProfileData {
  full_name: string;
  tagline: string;
  looking_for: string;
  venture_status: string[];
  what_i_look_for: string[];
  value_i_add: string[];
  portfolio_highlights: Array<{ title: string; subtitle: string }>;
  equity_expectations: string;
  location_city: string;
  remote_preference: string;
  avatar_url?: string;
}

const ProfileSettings: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData>({
    full_name: '',
    tagline: '',
    looking_for: '',
    venture_status: [],
    what_i_look_for: [],
    value_i_add: [],
    portfolio_highlights: [],
    equity_expectations: '',
    location_city: '',
    remote_preference: '',
    avatar_url: ''
  });

  useEffect(() => {
    const fetchProfileData = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching profile:', error);
          return;
        }

        if (data) {
          let portfolioHighlights: Array<{ title: string; subtitle: string }> = [];
          if (data.portfolio_highlights) {
            try {
              if (Array.isArray(data.portfolio_highlights)) {
                portfolioHighlights = data.portfolio_highlights.filter(
                  (item): item is { title: string; subtitle: string } =>
                    typeof item === 'object' && 
                    item !== null && 
                    'title' in item && 
                    'subtitle' in item
                );
              }
            } catch (e) {
              console.error('Error parsing portfolio highlights:', e);
            }
          }

          setProfileData({
            full_name: data.full_name || '',
            tagline: data.tagline || 'Your professional tagline',
            looking_for: data.looking_for || '',
            venture_status: data.venture_status || [],
            what_i_look_for: data.what_i_look_for || [],
            value_i_add: data.value_i_add || [],
            portfolio_highlights: portfolioHighlights,
            equity_expectations: data.equity_expectations || '',
            location_city: data.location_city || '',
            remote_preference: data.remote_preference || '',
            avatar_url: data.avatar_url || ''
          });
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    try {
      // Update profiles table
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          ...profileData,
          updated_at: new Date().toISOString()
        });

      if (profileError) throw profileError;

      // Also update onboarding_data table to ensure name sync across the app
      const { error: onboardingError } = await supabase
        .from('onboarding_data')
        .upsert({
          user_id: user.id,
          full_name: profileData.full_name,
          email: user.email || '',
          updated_at: new Date().toISOString()
        });

      if (onboardingError) {
        console.log('Note: onboarding_data update failed, but profile updated successfully');
      }

      setIsEditing(false);
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated and will reflect across the site.",
      });
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset any unsaved changes if needed
  };

  const handleImageUploadSuccess = (newAvatarUrl: string) => {
    setProfileData(prev => ({
      ...prev,
      avatar_url: newAvatarUrl
    }));
  };

  const addListItem = (field: keyof ProfileData, value: string) => {
    if (!value.trim()) return;
    
    setProfileData(prev => ({
      ...prev,
      [field]: [...(prev[field] as string[]), value.trim()]
    }));
  };

  const removeListItem = (field: keyof ProfileData, index: number) => {
    setProfileData(prev => ({
      ...prev,
      [field]: (prev[field] as string[]).filter((_, i) => i !== index)
    }));
  };

  const addPortfolioItem = (title: string, subtitle: string) => {
    if (!title.trim()) return;
    
    setProfileData(prev => ({
      ...prev,
      portfolio_highlights: [...prev.portfolio_highlights, { title: title.trim(), subtitle: subtitle.trim() }]
    }));
  };

  if (loading) {
    return (
      <FounderLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </FounderLayout>
    );
  }

  return (
    <FounderLayout>
      {/* Background Image Header */}
      <div 
        className="w-full h-64 bg-cover bg-center relative"
        style={{ 
          backgroundImage: 'url(/lovable-uploads/207f36f8-441a-46d0-8efc-1cab80bfe8ad.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div className="absolute bottom-6 left-6 text-white">
          <h1 className="text-3xl font-bold">Profile Settings</h1>
          <p className="text-lg opacity-90">Manage your profile information</p>
        </div>
      </div>

      {/* Content Container */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/dashboard')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          </div>
          
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} className="flex items-center space-x-2">
              <Edit className="w-4 h-4" />
              <span>Edit Profile</span>
            </Button>
          ) : (
            <div className="flex items-center space-x-2">
              <Button onClick={handleSave} disabled={saving} className="flex items-center space-x-2">
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </Button>
              <Button variant="outline" onClick={handleCancel} className="flex items-center space-x-2">
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </Button>
            </div>
          )}
        </div>

        {/* Profile Header Card */}
        <Card className="mb-6 border-0 shadow-sm bg-white">
          <CardContent className="p-8">
            <div className="flex items-start space-x-8">
              <ProfileImageUpload
                currentAvatarUrl={profileData.avatar_url}
                fullName={profileData.full_name}
                onUploadSuccess={handleImageUploadSuccess}
              />
              <div className="flex-1 space-y-6">
                <div className="relative">
                  <div className="flex items-center space-x-2 mb-2">
                    <label className="block text-sm font-medium text-gray-700">Full Name</label>
                    {isEditing && <PenTool className="w-3 h-3 text-blue-500" />}
                  </div>
                  {isEditing ? (
                    <Input
                      id="input-field-220"
                      value={profileData.full_name}
                      onChange={(e) => setProfileData(prev => ({ ...prev, full_name: e.target.value }))}
                      className="text-2xl font-bold border-2 border-blue-200 focus:border-blue-500"
                    />
                  ) : (
                    <h2 className="text-2xl font-bold text-gray-900">{profileData.full_name || 'Your Name'}</h2>
                  )}
                </div>
                
                <div className="relative">
                  <div className="flex items-center space-x-2 mb-2">
                    <label className="block text-sm font-medium text-gray-700">Professional Tagline</label>
                    {isEditing && <PenTool className="w-3 h-3 text-blue-500" />}
                  </div>
                  {isEditing ? (
                    <Input
                      value={profileData.tagline}
                      onChange={(e) => setProfileData(prev => ({ ...prev, tagline: e.target.value }))}
                      placeholder="Your professional tagline"
                      className="border-2 border-blue-200 focus:border-blue-500"
                    />
                  ) : (
                    <p className="text-gray-600">{profileData.tagline}</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Looking For */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2 text-lg">
                <Search className="w-5 h-5 text-blue-600" />
                <span>Looking For</span>
                {isEditing && <PenTool className="w-3 h-3 text-blue-500" />}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <Textarea
                  value={profileData.looking_for}
                  onChange={(e) => setProfileData(prev => ({ ...prev, looking_for: e.target.value }))}
                  placeholder="Describe what you're looking for..."
                  className="min-h-[100px] border-2 border-blue-200 focus:border-blue-500"
                />
              ) : (
                <p className="text-gray-700">{profileData.looking_for || 'No information provided'}</p>
              )}
            </CardContent>
          </Card>

          {/* Current Venture Status */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2 text-lg">
                <Globe className="w-5 h-5 text-green-600" />
                <span>Current Venture Status</span>
                {isEditing && <PenTool className="w-3 h-3 text-blue-500" />}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {profileData.venture_status.map((status, index) => (
                    <Badge 
                      key={index} 
                      variant="secondary" 
                      className={`cursor-pointer ${isEditing ? 'hover:bg-red-100' : ''}`}
                      onClick={() => isEditing && removeListItem('venture_status', index)}
                    >
                      {status} {isEditing && '×'}
                    </Badge>
                  ))}
                </div>
                {isEditing && (
                  <Input
                    placeholder="Add location/status..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addListItem('venture_status', e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                    className="border-2 border-blue-200 focus:border-blue-500"
                  />
                )}
              </div>
            </CardContent>
          </Card>

          {/* What I Look For */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2 text-lg">
                <Eye className="w-5 h-5 text-purple-600" />
                <span>What I Look For</span>
                {isEditing && <PenTool className="w-3 h-3 text-blue-500" />}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <ul className="space-y-2">
                  {profileData.what_i_look_for.map((item, index) => (
                    <li key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm">• {item}</span>
                      {isEditing && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeListItem('what_i_look_for', index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          ×
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
                {isEditing && (
                  <Input
                    placeholder="Add what you look for..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addListItem('what_i_look_for', e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                    className="border-2 border-blue-200 focus:border-blue-500"
                  />
                )}
              </div>
            </CardContent>
          </Card>

          {/* Value I Add */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2 text-lg">
                <Plus className="w-5 h-5 text-orange-600" />
                <span>Value I Add</span>
                {isEditing && <PenTool className="w-3 h-3 text-blue-500" />}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <ul className="space-y-2">
                  {profileData.value_i_add.map((item, index) => (
                    <li key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm">• {item}</span>
                      {isEditing && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeListItem('value_i_add', index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          ×
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
                {isEditing && (
                  <Input
                    placeholder="Add value you provide..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addListItem('value_i_add', e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                    className="border-2 border-blue-200 focus:border-blue-500"
                  />
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Full-width cards */}
        <div className="mt-6 space-y-6">
          {/* Portfolio Highlights */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2 text-lg">
                <Star className="w-5 h-5 text-yellow-600" />
                <span>Portfolio Highlights</span>
                {isEditing && <PenTool className="w-3 h-3 text-blue-500" />}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4">
                  {profileData.portfolio_highlights.map((item, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-gray-900">{item.title}</h4>
                          <p className="text-sm text-gray-600">{item.subtitle}</p>
                        </div>
                        {isEditing && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setProfileData(prev => ({
                              ...prev,
                              portfolio_highlights: prev.portfolio_highlights.filter((_, i) => i !== index)
                            }))}
                            className="text-red-500 hover:text-red-700"
                          >
                            ×
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {isEditing && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        placeholder="Company/Project name"
                        id="portfolio-title"
                        className="border-2 border-blue-200 focus:border-blue-500"
                      />
                      <Input
                        placeholder="Description"
                        id="portfolio-subtitle"
                        className="border-2 border-blue-200 focus:border-blue-500"
                      />
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const title = (document.getElementById('portfolio-title') as HTMLInputElement)?.value;
                        const subtitle = (document.getElementById('portfolio-subtitle') as HTMLInputElement)?.value;
                        if (title) {
                          addPortfolioItem(title, subtitle);
                          (document.getElementById('portfolio-title') as HTMLInputElement).value = '';
                          (document.getElementById('portfolio-subtitle') as HTMLInputElement).value = '';
                        }
                      }}
                      className="w-full"
                    >
                      Add Portfolio Item
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Bottom row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Equity Expectations */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center space-x-2 text-lg">
                  <span>Equity Expectations</span>
                  {isEditing && <PenTool className="w-3 h-3 text-blue-500" />}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <Input
                    value={profileData.equity_expectations}
                    onChange={(e) => setProfileData(prev => ({ ...prev, equity_expectations: e.target.value }))}
                    placeholder="e.g., Open, based on stage and responsibilities"
                    className="border-2 border-blue-200 focus:border-blue-500"
                  />
                ) : (
                  <p className="text-gray-700">{profileData.equity_expectations || 'No information provided'}</p>
                )}
              </CardContent>
            </Card>

            {/* Location Flexibility */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center space-x-2 text-lg">
                  <MapPin className="w-5 h-5 text-red-600" />
                  <span>Location Flexibility</span>
                  {isEditing && <PenTool className="w-3 h-3 text-blue-500" />}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Based in</label>
                    {isEditing ? (
                      <Input
                        value={profileData.location_city}
                        onChange={(e) => setProfileData(prev => ({ ...prev, location_city: e.target.value }))}
                        placeholder="e.g., Austin, TX"
                        className="border-2 border-blue-200 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-gray-700">{profileData.location_city || 'Not specified'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Remote Work</label>
                    {isEditing ? (
                      <Input
                        value={profileData.remote_preference}
                        onChange={(e) => setProfileData(prev => ({ ...prev, remote_preference: e.target.value }))}
                        placeholder="e.g., Open to remote or hybrid teams"
                        className="border-2 border-blue-200 focus:border-blue-500"
                      />
                    ) : (
                      <p className="text-gray-700">{profileData.remote_preference || 'Not specified'}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </FounderLayout>
  );
};

export default ProfileSettings;
