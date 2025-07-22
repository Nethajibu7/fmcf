import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Building, Sparkles, Globe, Clock, Target, Users, Briefcase, Heart, ArrowLeft, AlertCircle } from 'lucide-react';

interface QuestionnaireAnswers {
  [key: string]: string | string[];
  fullName: string;
  pronouns: string;
  location: string;
  timeZones: string;
  commitment: string;
  purpose: string;
  industries: string;
  skills: string[];
  cofounderCommitment: string;
}

export const Questionnaire: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({
    fullName: '',
    pronouns: '',
    location: '',
    timeZones: '',
    commitment: '',
    purpose: '',
    industries: '',
    skills: [],
    cofounderCommitment: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasOnboardingData, setHasOnboardingData] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkOnboardingData = async () => {
      if (!user) {
        navigate('/auth');
        return;
      }

      setIsLoading(true);
      try {
        const { data: onboardingData } = await supabase
          .from('onboarding_data')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        setHasOnboardingData(!!onboardingData);
        
        // Pre-fill form with existing data if available
        if (onboardingData?.full_name) {
          setAnswers(prev => ({
            ...prev,
            fullName: onboardingData.full_name
          }));
        }
      } catch (error) {
        console.error('Error checking onboarding data:', error);
        setHasOnboardingData(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkOnboardingData();
  }, [user, navigate]);

  const handleInputChange = (field: keyof QuestionnaireAnswers, value: string | string[]) => {
    setAnswers(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSkillToggle = (skill: string) => {
    setAnswers(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    try {
      // Get current onboarding data
      const { data: onboardingData } = await supabase
        .from('onboarding_data')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!onboardingData) {
        throw new Error('Onboarding data not found. Please complete the onboarding form first.');
      }

      // Prepare founder data
      const founderData = {
        user_id: user.id,
        full_name: answers.fullName || onboardingData.full_name,
        email: onboardingData.email,
        phone_number: onboardingData.phone_number || '',
        country_code: onboardingData.country_code || '+1',
        company_name: '', // Will be filled later
        industry: answers.industries,
        location_city: answers.location,
        tagline: `${answers.pronouns} | ${answers.commitment}`,
        bio: `Looking for: ${answers.skills.join(', ')}. Open to ${answers.timeZones.toLowerCase()} collaboration.`,
        equity_expectations: answers.cofounderCommitment,
        venture_status: [answers.purpose],
        value_i_add: [answers.commitment],
        what_i_look_for: answers.skills,
        remote_preference: answers.timeZones,
        updated_at: new Date().toISOString()
      };

      // Check if founder already exists
      const { data: existingFounder } = await supabase
        .from('founders')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingFounder) {
        const { error } = await supabase
          .from('founders')
          .update(founderData)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('founders')
          .insert(founderData);
        if (error) throw error;
      }

      // Update onboarding data with questionnaire answers
      const { error: onboardingError } = await supabase
        .from('onboarding_data')
        .update({
          role: 'founder',
          questionnaire_answers: answers,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (onboardingError) throw onboardingError;

      toast({
        title: "✨ Profile Complete!",
        description: "Welcome to your founder journey!",
      });

      navigate('/founder/dashboard');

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
    return answers.fullName && 
           answers.location && 
           answers.timeZones && 
           answers.commitment && 
           answers.purpose && 
           answers.industries && 
           answers.skills.length > 0 && 
           answers.cofounderCommitment;
  };

  const skillOptions = [
    'Technical/engineering',
    'Product',
    'Marketing/Sales',
    'Design/UX',
    'Finance',
    'Leadership',
    'Industry expertise'
  ];

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center p-6">
        <Card className="w-full max-w-md shadow-lg">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Loading...</h2>
            <p className="text-muted-foreground">Checking your onboarding status...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Missing onboarding data state
  if (hasOnboardingData === false) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center p-6">
        <Card className="w-full max-w-2xl shadow-xl border-0 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-8 text-center">
            <div className="mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 text-orange-600 mb-4">
                <AlertCircle className="h-8 w-8" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">
                Oops! Just One More Step 💫
              </h1>
              <p className="text-lg text-muted-foreground mb-4">
                ❗We couldn't find your onboarding info yet.
              </p>
            </div>
            
            <div className="bg-muted/30 rounded-lg p-6 mb-6 text-left">
              <p className="text-foreground mb-4">
                To unlock your dashboard and complete your journey, please fill out the onboarding form first — this helps us understand your role and guide you better!
              </p>
              
              <div className="space-y-2 mb-4">
                <p className="font-medium text-foreground">✅ What to do next:</p>
                <ul className="space-y-1 text-muted-foreground">
                  <li>👉 Go back to the Onboarding Form</li>
                  <li>👉 Complete your role selection and basic details</li>
                  <li>👉 Then return here to finish the Questionnaire</li>
                </ul>
              </div>
              
              <p className="text-sm text-muted-foreground">
                Once that's done, hit "Continue to Dashboard" again — and you're all set! 🚀
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => navigate('/onboarding')}
                className="h-12 px-6 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg rounded-lg transition-all duration-200 hover:scale-105"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                🔙 Go to Onboarding Form
              </Button>
              
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
                className="h-12 px-6 rounded-lg transition-all duration-200 hover:scale-105"
              >
                🔄 Refresh Page
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg">
              <Building className="h-6 w-6" />
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-bold text-foreground">Founder Questionnaire</h1>
              <p className="text-muted-foreground">Tell us about your entrepreneurial journey</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section 1: Basic Info */}
          <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-6">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Users className="h-5 w-5 text-primary" />
                Basic Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Full Name & Pronouns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-sm font-medium">Full Name</Label>
                  <Input
                    id="fullName"
                    placeholder="Full Name"
                    value={answers.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="h-12 rounded-lg border-2 focus:border-primary transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pronouns" className="text-sm font-medium">Preferred Pronouns</Label>
                  <Input
                    id="pronouns"
                    placeholder="e.g., she/her, he/him, they/them"
                    value={answers.pronouns}
                    onChange={(e) => handleInputChange('pronouns', e.target.value)}
                    className="h-12 rounded-lg border-2 focus:border-primary transition-colors"
                  />
                </div>
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location" className="text-sm font-medium flex items-center gap-1">
                  <Globe className="h-4 w-4" />
                  Where are you currently based?
                </Label>
                <Input
                  id="location"
                  placeholder="City, Country"
                  value={answers.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="h-12 rounded-lg border-2 focus:border-primary transition-colors"
                />
              </div>

              {/* Time Zones */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Are you open to working across time zones?</Label>
                <RadioGroup 
                  value={answers.timeZones} 
                  onValueChange={(value) => handleInputChange('timeZones', value)}
                  className="flex flex-col space-y-2"
                >
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Global" id="global" />
                    <Label htmlFor="global" className="flex items-center gap-2 cursor-pointer">
                      🌍 Global
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Regional" id="regional" />
                    <Label htmlFor="regional" className="flex items-center gap-2 cursor-pointer">
                      🌐 Regional
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Local only" id="local" />
                    <Label htmlFor="local" className="flex items-center gap-2 cursor-pointer">
                      📍 Local only
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Commitment */}
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  How many hours per week can you realistically commit?
                </Label>
                <Select value={answers.commitment} onValueChange={(value) => handleInputChange('commitment', value)}>
                  <SelectTrigger className="h-12 rounded-lg border-2">
                    <SelectValue placeholder="Select your commitment level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="<10 hrs (Part-time)">&lt;10 hrs (Part-time)</SelectItem>
                    <SelectItem value="10–20 hrs">10–20 hrs</SelectItem>
                    <SelectItem value="20–40 hrs">20–40 hrs</SelectItem>
                    <SelectItem value="40+ hrs (All-in)">40+ hrs (All-in)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Goals & Role */}
          <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-6">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Target className="h-5 w-5 text-primary" />
                Your Goals & Role
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Purpose */}
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-1">
                  <Heart className="h-4 w-4" />
                  Why are you here today?
                </Label>
                <Select value={answers.purpose} onValueChange={(value) => handleInputChange('purpose', value)}>
                  <SelectTrigger className="h-12 rounded-lg border-2">
                    <SelectValue placeholder="Select your primary goal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="I have a business/idea and need a co-founder">I have a business/idea and need a co-founder</SelectItem>
                    <SelectItem value="I have skills and want to join a business">I have skills and want to join a business</SelectItem>
                    <SelectItem value="Just exploring options">Just exploring options</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Industries */}
              <div className="space-y-2">
                <Label htmlFor="industries" className="text-sm font-medium flex items-center gap-1">
                  <Briefcase className="h-4 w-4" />
                  Which domains/industries are you most interested in?
                </Label>
                <Input
                  id="industries"
                  placeholder="e.g., FinTech, HealthTech, AI/ML, E-commerce"
                  value={answers.industries}
                  onChange={(e) => handleInputChange('industries', e.target.value)}
                  className="h-12 rounded-lg border-2 focus:border-primary transition-colors"
                />
              </div>

              {/* Skills */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Which 2–3 skills are you looking for in a co-founder?</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {skillOptions.map((skill) => (
                    <div
                      key={skill}
                      onClick={() => handleSkillToggle(skill)}
                      className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:scale-105 ${
                        answers.skills.includes(skill)
                          ? 'bg-primary text-primary-foreground border-primary shadow-md'
                          : 'bg-muted/30 hover:bg-muted/50 border-border'
                      }`}
                    >
                      <span className="text-sm font-medium">{skill}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Selected: {answers.skills.length}/3 (Click to select/deselect)
                </p>
              </div>

              {/* Co-founder Commitment */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">How much commitment do you expect from a co-founder?</Label>
                <RadioGroup 
                  value={answers.cofounderCommitment} 
                  onValueChange={(value) => handleInputChange('cofounderCommitment', value)}
                  className="flex flex-col space-y-2"
                >
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Full-time" id="fulltime" />
                    <Label htmlFor="fulltime" className="cursor-pointer">
                      Full-time
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Part-time okay" id="parttime" />
                    <Label htmlFor="parttime" className="cursor-pointer">
                      Part-time okay
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Flexible / milestone-based" id="flexible" />
                    <Label htmlFor="flexible" className="cursor-pointer">
                      Flexible / milestone-based
                    </Label>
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
              className="h-14 px-8 text-lg font-semibold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg rounded-xl transition-all duration-200 hover:scale-105 disabled:hover:scale-100"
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

export default Questionnaire;