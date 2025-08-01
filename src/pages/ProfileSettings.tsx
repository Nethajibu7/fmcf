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
import { ProfileSettingsLayout } from '@/layouts/ProfileSettingsLayout';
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
      <ProfileSettingsLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </ProfileSettingsLayout>
    );
  }

  return (
    <ProfileSettingsLayout>
      {/* Content Container */}
      <div
        className="mx-auto px-6 relative z-10"
        style={{
          maxWidth: '100%',
          backgroundImage: 'url(/lovable-uploads/207f36f8-441a-46d0-8efc-1cab80bfe8ad.png)',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'centre',
          borderRadius: '1rem',
          padding: '2rem'
        }}
      >
        
        {/* Main Profile Card */}
        <Card className="mb-6 shadow-lg border border-border bg-card">
          <CardContent className="p-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center space-x-4">
                <ProfileImageUpload
                  currentAvatarUrl={profileData.avatar_url}
                  fullName={profileData.full_name}
                  onUploadSuccess={handleImageUploadSuccess}
                />
                <div>
                  <div className="text-sm text-primary font-medium mb-1">My Profile</div>
                  {isEditing ? (
                    <Input
                      value={profileData.full_name}
                      onChange={(e) => setProfileData(prev => ({ ...prev, full_name: e.target.value }))}
                      className="text-2xl font-bold bg-transparent border-0 p-0 h-auto"
                    />
                  ) : (
                    <h1 className="text-2xl font-bold text-foreground">{profileData.full_name || 'Your Name'}</h1>
                  )}
                  {isEditing ? (
                    <Input
                      value={profileData.tagline}
                      onChange={(e) => setProfileData(prev => ({ ...prev, tagline: e.target.value }))}
                      placeholder="Your professional tagline"
                      className="text-muted-foreground bg-transparent border-0 p-0 h-auto mt-1"
                    />
                  ) : (
                    <p className="text-muted-foreground">{profileData.tagline || 'Your professional tagline'}</p>
                  )}
                </div>
              </div>
              
              {!isEditing ? (
                <Button onClick={() => setIsEditing(true)} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button onClick={handleSave} disabled={saving} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button variant="outline" onClick={handleCancel}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Section - 3 Cards (from Step 1) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white border border-gray-100 shadow-lg transition-all duration-300 rounded-2xl hover:shadow-xl cursor-pointer group p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-xl bg-blue-50 group-hover:bg-blue-100">
                <Plus className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-1 text-gray-900">Create New Venture</h3>
                <p className="text-sm text-gray-600">Launch your innovative new venture</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white border border-gray-100 shadow-lg transition-all duration-300 rounded-2xl hover:shadow-xl cursor-pointer group p-6">
            <div className="flex items-center space-x-3 mb-2">
              <div className="p-2 rounded-xl bg-orange-500 group-hover:bg-orange-600">
                <Globe className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-semibold text-sm text-gray-900">Post Weather Report</h3>
            </div>
            <p className="text-xs text-gray-600">Share progress insights</p>
          </div>
          
          <div className="bg-white border border-gray-100 shadow-lg transition-all duration-300 rounded-2xl hover:shadow-xl cursor-pointer group p-6">
            <div className="flex items-center space-x-3 mb-2">
              <div className="p-2 rounded-xl bg-purple-500 group-hover:bg-purple-600">
                <PenTool className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-semibold text-sm text-gray-900">Share Confession</h3>
            </div>
            <p className="text-xs text-gray-600">Honest reflections</p>
          </div>
        </div>

        {/* Middle Section - 2 Medium Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Why I'm Here */}
          <Card className="bg-card border border-border rounded-lg shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                <Search className="w-4 h-4 text-primary" />
                <span>Why I'm Here</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <Textarea
                  value={profileData.looking_for}
                  onChange={(e) => setProfileData(prev => ({ ...prev, looking_for: e.target.value }))}
                  placeholder="Seeking a technical co-founder (ML/AI focus) and early-stag investors with logistics or SaaS experience."
                  className="min-h-[80px] text-sm resize-none"
                />
              ) : (
                <p className="text-sm text-foreground leading-relaxed">
                  {profileData.looking_for || 'Seeking a technical co-founder (ML/AI focus) and early-stag investors with logistics or SaaS experience.'}
                </p>
              )}
            </CardContent>
             {/* Looking for Co-founder Skills */}
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                <Search className="w-4 h-4 text-primary" />
                <span>Looking for Co-founder Skills</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <Textarea
                  value={profileData.looking_for}
                  onChange={(e) => setProfileData(prev => ({ ...prev, looking_for: e.target.value }))}
                  placeholder="• Strong technical co-founder(s) with domain expertise
                               • Early customer traction or a compelling MVP
                               • Clear path to $100M+ market opportunity"
                  className="min-h-[80px] text-sm resize-none"
                />
              ) : (
                <p className="text-sm text-foreground leading-relaxed">
                  {profileData.looking_for || 'Seeking a technical co-founder (ML/AI focus) and early-stag investors with logistics or SaaS experience.'}
                </p>
              )}
            </CardContent>
          </Card>


           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Why I'm Here */}
          <Card className="bg-card border border-border rounded-lg shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                <Search className="w-4 h-4 text-primary" />
                <span>Why I'm Here</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <Textarea
                  value={profileData.looking_for}
                  onChange={(e) => setProfileData(prev => ({ ...prev, looking_for: e.target.value }))}
                  placeholder="Seeking a technical co-founder (ML/AI focus) and early-stag investors with logistics or SaaS experience."
                  className="min-h-[80px] text-sm resize-none"
                />
              ) : (
                <p className="text-sm text-foreground leading-relaxed">
                  {profileData.looking_for || 'Seeking a technical co-founder (ML/AI focus) and early-stag investors with logistics or SaaS experience.'}
                </p>
              )}
            </CardContent>
             {/* Looking for Co-founder Skills */}
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                <Search className="w-4 h-4 text-primary" />
                <span>Looking for Co-founder Skills</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <Textarea
                  value={profileData.looking_for}
                  onChange={(e) => setProfileData(prev => ({ ...prev, looking_for: e.target.value }))}
                  placeholder="• Strong technical co-founder(s) with domain expertise
                               • Early customer traction or a compelling MVP
                               • Clear path to $100M+ market opportunity"
                  className="min-h-[80px] text-sm resize-none"
                />
              ) : (
                <p className="text-sm text-foreground leading-relaxed">
                  {profileData.looking_for || 'Seeking a technical co-founder (ML/AI focus) and early-stag investors with logistics or SaaS experience.'}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Current Venture Status */}
          <div className="max-w-[100%] mx-auto">
          <Card className="bg-card border border-border rounded-lg shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                <Globe className="w-4 h-4 text-primary" />
                <span>Current venture status</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {profileData.venture_status.map((status, index) => (
                      <Badge 
                        key={index} 
                        variant="secondary" 
                        className="cursor-pointer hover:bg-destructive/10"
                        onClick={() => removeListItem('venture_status', index)}
                      >
                        {status} ×
                      </Badge>
                    ))}
                  </div>
                  <Input
                    placeholder="Add location/status..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addListItem('venture_status', e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                </div>
              ) : (
                <p className="text-sm text-foreground leading-relaxed">
                  {profileData.venture_status.join(', ') || 'North America, Europe'}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Current Venture Status */}
          <div className="max-w-[100%] mx-auto">
          {/* What I Look For */}
          <Card className="bg-card border border-border rounded-lg shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                <Eye className="w-4 h-4 text-primary" />
                <span>What I Look For</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <div className="space-y-3">
                  <ul className="space-y-2">
                    {profileData.what_i_look_for.map((item, index) => (
                      <li key={index} className="flex items-center justify-between text-sm">
                        <span>• {item}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeListItem('what_i_look_for', index)}
                          className="text-destructive hover:text-destructive/80 h-auto p-1"
                        >
                          ×
                        </Button>
                      </li>
                    ))}
                  </ul>
                  <Input
                    placeholder="Add what you look for..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addListItem('what_i_look_for', e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                </div>
              ) : (
                <ul className="space-y-1 text-sm text-foreground">
                  {profileData.what_i_look_for.length > 0 ? profileData.what_i_look_for.map((item, index) => (
                    <li key={index}>• {item}</li>
                  )) : (
                    <>
                      <li>• Strong technical co-founder(s) with domain expertise</li>
                      <li>• Early customer traction or a compelling MVP</li>
                      <li>• Clear path to $100M+ market opportunity</li>
                    </>
                  )}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Value I Add */}
          <Card className="bg-card border border-border rounded-lg shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                <Plus className="w-4 h-4 text-primary" />
                <span>Value I Add</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <div className="space-y-3">
                  <ul className="space-y-2">
                    {profileData.value_i_add.map((item, index) => (
                      <li key={index} className="flex items-center justify-between text-sm">
                        <span>• {item}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeListItem('value_i_add', index)}
                          className="text-destructive hover:text-destructive/80 h-auto p-1"
                        >
                          ×
                        </Button>
                      </li>
                    ))}
                  </ul>
                  <Input
                    placeholder="Add value you provide..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addListItem('value_i_add', e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="text-sm text-foreground leading-relaxed">
                  {profileData.value_i_add.length > 0 ? (
                    <ul className="space-y-1">
                      {profileData.value_i_add.map((item, index) => (
                        <li key={index}>• {item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>10+ years scaling go-to-market at early-stage startups. Deep network in fintech and enterprise SaaS operators. Access to early hires through a curated talent bench</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Bottom section with remaining cards */}
        <div className="mt-4 space-y-4">
          {/* Portfolio Highlights */}
          <Card className="bg-card border border-border rounded-lg shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                <Star className="w-4 h-4 text-primary" />
                <span>Portfolio Highlights</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <div className="space-y-3">
                  <div className="space-y-2">
                    {profileData.portfolio_highlights.map((item, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <span>• {item.title} – {item.subtitle}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setProfileData(prev => ({
                            ...prev,
                            portfolio_highlights: prev.portfolio_highlights.filter((_, i) => i !== index)
                          }))}
                          className="text-destructive hover:text-destructive/80 h-auto p-1"
                        >
                          ×
                        </Button>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <Input
                      placeholder="Company/Project name"
                      id="portfolio-title"
                      className="text-sm"
                    />
                    <Input
                      placeholder="Description"
                      id="portfolio-subtitle"
                      className="text-sm"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const title = (document.getElementById('portfolio-title') as HTMLInputElement)?.value;
                      const subtitle = (document.getElementById('portfolio-subtitle') as HTMLInputElement)?.value;
                      if (title) {
                        addPortfolioItem(title, subtitle);
                        (document.getElementById('portfolio-title') as HTMLInputElement).value = '';
                        (document.getElementById('portfolio-subtitle') as HTMLInputElement).value = '';
                      }
                    }}
                  >
                    Add Portfolio Item
                  </Button>
                </div>
              ) : (
                <ul className="space-y-1 text-sm text-foreground">
                  {profileData.portfolio_highlights.length > 0 ? profileData.portfolio_highlights.map((item, index) => (
                    <li key={index}>• {item.title} – {item.subtitle}</li>
                  )) : (
                    <>
                      <li>• Synthex AI – AI-powered document automation (Acquired by Dropbox)</li>
                      <li>• RelayPay – Real-time B2B payments platform</li>
                      <li>• TaskMint – Enterprise productivity SaaS (YC W22)</li>
                      <li>• ForgeFleet – Smart logistics and fleet management</li>
                    </>
                  )}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Bottom row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Equity Expectations */}
            <Card className="bg-card border border-border rounded-lg shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                  <span>💎</span>
                  <span>Equity Expectations</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <Input
                    value={profileData.equity_expectations}
                    onChange={(e) => setProfileData(prev => ({ ...prev, equity_expectations: e.target.value }))}
                    placeholder="Open, based on stage and responsibilities"
                    className="text-sm"
                  />
                ) : (
                  <p className="text-sm text-foreground leading-relaxed">
                    {profileData.equity_expectations || 'Open, based on stage and responsibilities'}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Location Flexibility */}
            <Card className="bg-card border border-border rounded-lg shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span>Location Flexibility</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <div className="space-y-3">
                    <Input
                      value={profileData.location_city}
                      onChange={(e) => setProfileData(prev => ({ ...prev, location_city: e.target.value }))}
                      placeholder="Based in: Austin, TX"
                      className="text-sm"
                    />
                    <Input
                      value={profileData.remote_preference}
                      onChange={(e) => setProfileData(prev => ({ ...prev, remote_preference: e.target.value }))}
                      placeholder="Remote Work: Open to remote or hybrid teams"
                      className="text-sm"
                    />
                  </div>
                ) : (
                  <div className="text-sm text-foreground space-y-1">
                    <p><strong>Based in:</strong> {profileData.location_city || 'Austin, TX'}</p>
                    <p><strong>Remote Work:</strong> {profileData.remote_preference || 'Open to remote or hybrid teams'}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
        </div>

        {/* Bottom Section - 1 Full Width Card */}
        <div className="grid grid-cols-1 gap-6">
          <Card className="bg-card border border-border rounded-lg shadow-sm">
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold mb-4 text-foreground">Additional Information</h3>
              <p className="text-foreground">This section can be used for additional profile information, achievements, or other relevant details.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProfileSettingsLayout>
  );
};

export default ProfileSettings;
