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
import { Briefcase, Users, Rocket, Target, Lightbulb, Heart } from "lucide-react";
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
          if (data.portfolio_highlights && Array.isArray(data.portfolio_highlights)) {
            portfolioHighlights = data.portfolio_highlights.filter(
              (item): item is { title: string; subtitle: string } =>
                typeof item === 'object' &&
                item !== null &&
                'title' in item &&
                'subtitle' in item
            );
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
    console.log('Saving profileData:', profileData);

    try {
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          ...profileData,
          updated_at: new Date().toISOString()
        });

      if (profileError) {
        console.error('Supabase profile upsert error:', profileError.message);
        throw profileError;
      }

      const { error: onboardingError } = await supabase
        .from('onboarding_data')
        .upsert({
          user_id: user.id,
          full_name: profileData.full_name,
          email: user.email || '',
          updated_at: new Date().toISOString()
        });

      if (onboardingError) {
        console.warn('Note: onboarding_data update failed, but profile updated');
      }

      setIsEditing(false);
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated and will reflect across the site.",
      });
    } catch (error: any) {
      console.error('Error saving profile:', error.message || error);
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
      <div
        className="mx-auto px-6 relative z-10"
        style={{
          maxWidth: '100%',
          backgroundImage: 'url(/lovable-uploads/207f36f8-441a-46d0-8efc-1cab80bfe8ad.png)',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          borderRadius: '1rem',
          padding: '2rem'
        }}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="bg-card border border-border shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                  <Briefcase className="w-4 h-4 text-primary" />
                  <span>Experience</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">10+ years in SaaS and Fintech</p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                  <Users className="w-4 h-4 text-primary" />
                  <span>Network</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Strong operator and investor network</p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                  <Rocket className="w-4 h-4 text-primary" />
                  <span>Vision</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Scaling disruptive B2B products</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="bg-card border border-border shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                  <Target className="w-4 h-4 text-primary" />
                  <span>Goals</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Build a category-defining SaaS venture</p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                  <Lightbulb className="w-4 h-4 text-primary" />
                  <span>Skills Needed</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Looking for AI/ML-focused co-founder</p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card border border-border shadow-sm w-full">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center space-x-2 text-base font-semibold">
                <Heart className="w-4 h-4 text-primary" />
                <span>Mission</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Empowering startups with smarter tools and better capital access
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </FounderLayout>
  );
};

export default ProfileSettings;
