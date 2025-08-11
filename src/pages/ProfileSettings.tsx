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
  PenTool,
  Clock,
  Briefcase,
  Target,
  Building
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

interface Venture {
  id: string;
  venture_name: string;
  industry?: string;
  description?: string;
  funding_stage?: string;
  team_size?: number;
}

const ProfileSettings: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [ventures, setVentures] = useState<Venture[]>([]);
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
        // Fetch profile data
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching profile:', error);
          return;
        }

        // Fetch user ventures
        const { data: venturesData, error: venturesError } = await supabase
          .from('ventures')
          .select('*')
          .eq('user_id', user.id);

        if (!venturesError && venturesData) {
          setVentures(venturesData);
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
          padding: '2rem',
          backgroundColor: '#000000c9'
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

        {/* Top Section - 3 Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <Card className="bg-card border border-border rounded-xl shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-blue-50">
                  <MapPin className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm text-foreground">Location</h3>
                  <p className="text-sm text-muted-foreground">{profileData.location_city || 'San Francisco, USA'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border border-border rounded-xl shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-purple-50">
                  <Globe className="h-5 w-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm text-foreground">Time Zone Flexibility</h3>
                  <p className="text-sm text-muted-foreground">Regional</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border border-border rounded-xl shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-green-50">
                  <Clock className="h-5 w-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm text-foreground">Weekly Commitment</h3>
                  <p className="text-sm text-muted-foreground">40+ hrs (All-in)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Middle Section - 2 Medium Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Why I'm Here */}
          <Card className="bg-card border border-border rounded-xl shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                <Search className="w-4 h-4 text-blue-600" />
                <span>Why I'm Here</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditing ? (
                <Textarea
                  value={profileData.looking_for}
                  onChange={(e) => setProfileData(prev => ({ ...prev, looking_for: e.target.value }))}
                  placeholder="10+ years scaling go-to-market at early-stage startups"
                  className="min-h-[80px] text-sm resize-none"
                />
              ) : (
                <div className="space-y-3 text-sm text-foreground leading-relaxed">
                  <p>10+ years scaling go-to-market at early-stage startups</p>
                  <p>Deep network in fintech and enterprise SaaS operators</p>
                  <p>Access to early hires through a curated talent bench</p>
                </div>
              )}
              
              <div className="mt-6">
                <h4 className="flex items-center space-x-2 text-sm font-semibold mb-3">
                  <Target className="w-4 h-4 text-blue-600" />
                  <span>Looking for Co-founder Skills</span>
                </h4>
                {isEditing ? (
                  <Textarea
                    value={profileData.what_i_look_for.join('\n')}
                    onChange={(e) => setProfileData(prev => ({ 
                      ...prev, 
                      what_i_look_for: e.target.value.split('\n').filter(item => item.trim())
                    }))}
                    placeholder="Strong technical co-founder(s) with domain expertise&#10;Early customer traction or a compelling MVP&#10;Clear path to $100M+ market opportunity"
                    className="min-h-[80px] text-sm resize-none"
                  />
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
              </div>
            </CardContent>
          </Card>

          {/* Partnership Preferences */}
          <Card className="bg-card border border-border rounded-xl shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                <Building className="w-4 h-4 text-blue-600" />
                <span>Partnership Preferences</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-foreground mb-2">Equity Split Approach</h4>
                <p className="text-sm text-muted-foreground">• Based on role/contribution</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-foreground mb-2">Multiple Co-founders</h4>
                <p className="text-sm text-muted-foreground">• Yes</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-foreground mb-2">Vesting Schedule</h4>
                <p className="text-sm text-muted-foreground">• Yes</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-foreground mb-2">Expected Commitment</h4>
                <p className="text-sm text-muted-foreground">• Full-time</p>
              </div>
              
              <div>
                <h4 className="flex items-center space-x-2 text-sm font-medium text-foreground mb-2">
                  <span>💼</span>
                  <span>Values & Deal-breakers</span>
                </h4>
                <p className="text-sm text-muted-foreground">Open, based on stage and responsibilities</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 3-Year Vision */}
        <Card className="bg-card border border-border rounded-xl shadow-sm mb-6">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2 text-base font-semibold">
              <Star className="w-4 h-4 text-blue-600" />
              <span>3-Year Vision</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isEditing ? (
              <Textarea
                value={profileData.looking_for}
                onChange={(e) => setProfileData(prev => ({ ...prev, looking_for: e.target.value }))}
                placeholder="Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience."
                className="min-h-[60px] text-sm resize-none"
              />
            ) : (
              <p className="text-sm text-foreground leading-relaxed">
                Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience.Seeking a technical co-founder (ML/AI focus) and early-stage investors with logistics or SaaS experience.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Ventures Section */}
        <Card className="bg-card border border-border rounded-xl shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2 text-base font-semibold">
              <Briefcase className="w-4 h-4 text-blue-600" />
              <span>Ventures</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {ventures.length > 0 ? (
              <div className="bg-gray-900 rounded-lg p-4 relative overflow-hidden">
                {/* Carousel controls placeholder */}
                <div className="absolute bottom-4 right-4 flex space-x-2">
                  <button className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors">
                    <ArrowLeft className="w-4 h-4 rotate-180" />
                  </button>
                </div>
                
                {/* Display first venture */}
                <div className="text-white">
                  <h3 className="text-lg font-semibold mb-2">{ventures[0].venture_name}</h3>
                  {ventures[0].industry && (
                    <p className="text-sm text-gray-300 mb-2">{ventures[0].industry}</p>
                  )}
                  {ventures[0].funding_stage && (
                    <div className="inline-block bg-blue-600 text-white text-xs px-2 py-1 rounded-full mb-2">
                      {ventures[0].funding_stage}
                    </div>
                  )}
                  {ventures[0].team_size && (
                    <p className="text-sm text-gray-300">Team size: {ventures[0].team_size}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-gray-900 rounded-lg p-6 text-center text-white">
                <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold mb-2">No Ventures Yet</h3>
                <p className="text-gray-300 text-sm">Create your first venture to showcase your projects here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ProfileSettingsLayout>
  );
};

export default ProfileSettings;
