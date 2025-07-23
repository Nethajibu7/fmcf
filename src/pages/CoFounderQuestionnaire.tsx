import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Users, Heart, MessageSquare, Target, HandHeart, Sparkles } from 'lucide-react';

interface CoFounderAnswers {
  collaboration_style: string;
  domain_interest: string;
  commitment_level: string;
  partnership_expectations: string;
  communication_preference: string;
}

export const CoFounderQuestionnaire: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  
  const state = location.state as { onboardingData?: any; selectedRole?: string } | null;
  
  const [answers, setAnswers] = useState<CoFounderAnswers>({
    collaboration_style: '',
    domain_interest: '',
    commitment_level: '',
    partnership_expectations: '',
    communication_preference: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    if (!state?.onboardingData) {
      toast({
        title: "Complete Onboarding First",
        description: "Please complete the onboarding process first.",
        variant: "destructive",
      });
      navigate('/onboarding');
      return;
    }
  }, [user, navigate, state, toast]);

  const handleInputChange = (field: keyof CoFounderAnswers, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !state?.onboardingData) return;

    setIsSubmitting(true);
    try {
      const onboardingData = state.onboardingData;

      // Prepare cofounder data
      const cofounderData = {
        user_id: user.id,
        full_name: onboardingData.full_name,
        email: onboardingData.email,
        phone_number: onboardingData.phone_number || '',
        country_code: onboardingData.country_code || '+1',
        company_name: '', // Will be filled later
        industry: answers.domain_interest,
        location_city: '', // Can be added to questionnaire if needed
        tagline: `Co-founder with ${answers.collaboration_style} approach`,
        bio: `Seeking partnerships in ${answers.domain_interest}. ${answers.commitment_level} commitment level.`,
        equity_expectations: answers.partnership_expectations,
        venture_status: [answers.collaboration_style],
        value_i_add: [answers.collaboration_style],
        what_i_look_for: [answers.domain_interest],
        remote_preference: answers.communication_preference,
        updated_at: new Date().toISOString()
      };

      // Check if cofounder already exists
      const { data: existingCofounder } = await supabase
        .from('cofounders')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingCofounder) {
        const { error } = await supabase
          .from('cofounders')
          .update(cofounderData)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('cofounders')
          .insert(cofounderData);
        if (error) throw error;
      }

      // Store cofounder profile questions
      const { error: questionsError } = await supabase
        .from('cofounder_profile_questions')
        .upsert({
          user_id: user.id,
          ...answers
        });

      if (questionsError) throw questionsError;

      // Update onboarding data with role
      const { error: onboardingError } = await supabase
        .from('onboarding_data')
        .update({
          role: 'cofounder',
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (onboardingError) throw onboardingError;

      toast({
        title: "✨ Profile Complete!",
        description: "Welcome to your co-founder journey!",
      });

      navigate('/cofounder/dashboard');

    } catch (error: any) {
      console.error('Error submitting questionnaire:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to submit questionnaire. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = () => {
    return Object.values(answers).every(value => value.trim() !== '');
  };

  if (!state?.onboardingData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg">
              <Users className="h-6 w-6" />
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-bold text-foreground">Co-Founder Questionnaire</h1>
              <p className="text-muted-foreground">Tell us about your collaboration style and goals</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Collaboration Style */}
          <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-6">
              <CardTitle className="flex items-center gap-2 text-xl">
                <HandHeart className="h-5 w-5 text-emerald-500" />
                Collaboration Style
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label className="text-sm font-medium">How do you prefer to collaborate?</Label>
                <RadioGroup 
                  value={answers.collaboration_style} 
                  onValueChange={(value) => handleInputChange('collaboration_style', value)}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div className="flex items-center space-x-2 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Hands-on and deeply involved" id="handson" />
                    <Label htmlFor="handson" className="cursor-pointer flex-1">Hands-on and deeply involved</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Strategic and high-level guidance" id="strategic" />
                    <Label htmlFor="strategic" className="cursor-pointer flex-1">Strategic and high-level guidance</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Balanced approach" id="balanced" />
                    <Label htmlFor="balanced" className="cursor-pointer flex-1">Balanced approach</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Flexible based on needs" id="flexible" />
                    <Label htmlFor="flexible" className="cursor-pointer flex-1">Flexible based on needs</Label>
                  </div>
                </RadioGroup>
              </div>
            </CardContent>
          </Card>

          {/* Domain Interest */}
            <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
              <CardHeader className="pb-6">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Target className="h-5 w-5 text-emerald-500" />
                  Domain Interest
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="domain" className="text-sm font-medium">
                    What domains/industries are you most excited about?
                  </Label>
                  <Input
                    id="domain"
                    type="text"
                    placeholder="e.g., FinTech, HealthTech, AI/ML, Sustainability, E-commerce..."
                    value={answers.domain_interest}
                    onChange={(e) => handleInputChange('domain_interest', e.target.value)}
                    className="rounded-lg border-2 focus:border-emerald-500 transition-colors"
                  />
                </div>
              </CardContent>
            </Card>

          {/* Commitment & Partnership */}
          <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-6">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Heart className="h-5 w-5 text-emerald-500" />
                Commitment & Partnership
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className="text-sm font-medium">What's your commitment level?</Label>
                <Select value={answers.commitment_level} onValueChange={(value) => handleInputChange('commitment_level', value)}>
                  <SelectTrigger className="h-12 rounded-lg border-2">
                    <SelectValue placeholder="Select your commitment level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Full-time (40+ hours/week)">Full-time (40+ hours/week)</SelectItem>
                    <SelectItem value="Part-time (20-30 hours/week)">Part-time (20-30 hours/week)</SelectItem>
                    <SelectItem value="Evenings/weekends">Evenings/weekends</SelectItem>
                    <SelectItem value="Project-based availability">Project-based availability</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="expectations" className="text-sm font-medium">
                  What are your partnership expectations?
                </Label>
                <Textarea
                  id="expectations"
                  placeholder="Describe your expectations about equity, responsibilities, decision-making..."
                  value={answers.partnership_expectations}
                  onChange={(e) => handleInputChange('partnership_expectations', e.target.value)}
                  className="min-h-[100px] rounded-lg border-2 focus:border-emerald-500 transition-colors resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Communication */}
          <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-6">
              <CardTitle className="flex items-center gap-2 text-xl">
                <MessageSquare className="h-5 w-5 text-emerald-500" />
                Communication
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label className="text-sm font-medium">How do you prefer to communicate?</Label>
                <RadioGroup 
                  value={answers.communication_preference} 
                  onValueChange={(value) => handleInputChange('communication_preference', value)}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div className="flex items-center space-x-2 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Regular video calls" id="video" />
                    <Label htmlFor="video" className="cursor-pointer flex-1">Regular video calls</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Text-based communication" id="text" />
                    <Label htmlFor="text" className="cursor-pointer flex-1">Text-based communication</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="In-person meetings" id="inperson" />
                    <Label htmlFor="inperson" className="cursor-pointer flex-1">In-person meetings</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Mixed approach" id="mixed" />
                    <Label htmlFor="mixed" className="cursor-pointer flex-1">Mixed approach</Label>
                  </div>
                </RadioGroup>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-center pt-6">
            <Button
              type="submit"
              disabled={!isFormValid() || isSubmitting}
              className="h-14 px-8 text-lg font-semibold bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-lg rounded-xl transition-all duration-200 hover:scale-105 disabled:hover:scale-100"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2" />
                  Submitting...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5 mr-2" />
                  ✨ Continue to Dashboard
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CoFounderQuestionnaire;