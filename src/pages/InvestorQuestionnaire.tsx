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
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { DollarSign, TrendingUp, Globe, Clock, Target, Users, Briefcase, Sparkles } from 'lucide-react';

interface InvestorAnswers {
  preferred_sectors: string[];
  funding_range: string;
  engagement_level: string;
  investment_stage: string;
  geographic_focus: string;
  decision_timeline: string;
  portfolio_size: string;
  mentorship_involvement: string;
}

export const InvestorQuestionnaire: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  
  const state = location.state as { onboardingData?: any; selectedRole?: string } | null;
  
  const [answers, setAnswers] = useState<InvestorAnswers>({
    preferred_sectors: [],
    funding_range: '',
    engagement_level: '',
    investment_stage: '',
    geographic_focus: '',
    decision_timeline: '',
    portfolio_size: '',
    mentorship_involvement: ''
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

  const handleInputChange = (field: keyof InvestorAnswers, value: string | string[]) => {
    setAnswers(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSectorToggle = (sector: string) => {
    setAnswers(prev => ({
      ...prev,
      preferred_sectors: prev.preferred_sectors.includes(sector)
        ? prev.preferred_sectors.filter(s => s !== sector)
        : [...prev.preferred_sectors, sector]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !state?.onboardingData) return;

    setIsSubmitting(true);
    try {
      const onboardingData = state.onboardingData;

      // Prepare investor data
      const investorData = {
        user_id: user.id,
        full_name: onboardingData.full_name,
        email: onboardingData.email,
        phone_number: onboardingData.phone_number || '',
        country_code: onboardingData.country_code || '+1',
        company_name: '', // Can be added to questionnaire if needed
        investment_range: answers.funding_range,
        location_city: answers.geographic_focus,
        tagline: `${answers.engagement_level} investor in ${answers.preferred_sectors.slice(0, 2).join(', ')}`,
        bio: `Investing in ${answers.investment_stage} companies. ${answers.mentorship_involvement} approach to portfolio support.`,
        sectors_of_interest: answers.preferred_sectors,
        investment_stage_preference: [answers.investment_stage],
        remote_preference: answers.geographic_focus,
        updated_at: new Date().toISOString()
      };

      // Check if investor already exists
      const { data: existingInvestor } = await supabase
        .from('investors')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingInvestor) {
        const { error } = await supabase
          .from('investors')
          .update(investorData)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('investors')
          .insert(investorData);
        if (error) throw error;
      }

      // Store investor profile questions
      const { error: questionsError } = await supabase
        .from('investor_profile_questions')
        .upsert({
          user_id: user.id,
          ...answers
        });

      if (questionsError) throw questionsError;

      // Update onboarding data with role
      const { error: onboardingError } = await supabase
        .from('onboarding_data')
        .update({
          role: 'investor',
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (onboardingError) throw onboardingError;

      toast({
        title: "✨ Profile Complete!",
        description: "Welcome to your investor journey!",
      });

      navigate('/investor/dashboard');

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
    return answers.preferred_sectors.length > 0 && 
           answers.funding_range && 
           answers.engagement_level && 
           answers.investment_stage && 
           answers.geographic_focus && 
           answers.decision_timeline && 
           answers.portfolio_size && 
           answers.mentorship_involvement;
  };

  const sectorOptions = [
    'FinTech',
    'HealthTech',
    'AI/ML',
    'E-commerce',
    'SaaS',
    'Sustainability',
    'EdTech',
    'Gaming',
    'Real Estate',
    'Food & Beverage'
  ];

  if (!state?.onboardingData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg">
              <DollarSign className="h-6 w-6" />
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-bold text-foreground">Investor Questionnaire</h1>
              <p className="text-muted-foreground">Tell us about your investment preferences and approach</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Investment Preferences */}
          <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-6">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Target className="h-5 w-5 text-purple-500" />
                Investment Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Preferred Sectors */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Which sectors interest you most? (Select 2-4)</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {sectorOptions.map((sector) => (
                    <div
                      key={sector}
                      onClick={() => handleSectorToggle(sector)}
                      className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:scale-105 ${
                        answers.preferred_sectors.includes(sector)
                          ? 'bg-purple-500 text-white border-purple-500 shadow-md'
                          : 'bg-muted/30 hover:bg-muted/50 border-border'
                      }`}
                    >
                      <span className="text-sm font-medium">{sector}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Selected: {answers.preferred_sectors.length}/4
                </p>
              </div>

              {/* Funding Range */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">What's your typical investment range?</Label>
                <Select value={answers.funding_range} onValueChange={(value) => handleInputChange('funding_range', value)}>
                  <SelectTrigger className="h-12 rounded-lg border-2">
                    <SelectValue placeholder="Select your investment range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="$1K - $10K">$1K - $10K</SelectItem>
                    <SelectItem value="$10K - $50K">$10K - $50K</SelectItem>
                    <SelectItem value="$50K - $100K">$50K - $100K</SelectItem>
                    <SelectItem value="$100K - $500K">$100K - $500K</SelectItem>
                    <SelectItem value="$500K - $1M">$500K - $1M</SelectItem>
                    <SelectItem value="$1M+">$1M+</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Investment Stage */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Which investment stage do you prefer?</Label>
                <RadioGroup 
                  value={answers.investment_stage} 
                  onValueChange={(value) => handleInputChange('investment_stage', value)}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div className="flex items-center space-x-2 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Pre-seed / Idea stage" id="preseed" />
                    <Label htmlFor="preseed" className="cursor-pointer flex-1">Pre-seed / Idea stage</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Seed stage" id="seed" />
                    <Label htmlFor="seed" className="cursor-pointer flex-1">Seed stage</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Series A/B" id="series" />
                    <Label htmlFor="series" className="cursor-pointer flex-1">Series A/B</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Any stage" id="anystage" />
                    <Label htmlFor="anystage" className="cursor-pointer flex-1">Any stage</Label>
                  </div>
                </RadioGroup>
              </div>
            </CardContent>
          </Card>

          {/* Engagement & Geography */}
          <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-6">
              <CardTitle className="flex items-center gap-2 text-xl">
                <TrendingUp className="h-5 w-5 text-purple-500" />
                Engagement & Geography
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Engagement Level */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">How engaged do you like to be with your investments?</Label>
                <RadioGroup 
                  value={answers.engagement_level} 
                  onValueChange={(value) => handleInputChange('engagement_level', value)}
                  className="flex flex-col space-y-2"
                >
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Hands-on advisor" id="handson" />
                    <Label htmlFor="handson" className="cursor-pointer">Hands-on advisor</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Strategic guidance" id="strategic" />
                    <Label htmlFor="strategic" className="cursor-pointer">Strategic guidance</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Passive investor" id="passive" />
                    <Label htmlFor="passive" className="cursor-pointer">Passive investor</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Geographic Focus */}
              <div className="space-y-2">
                <Label htmlFor="geography" className="text-sm font-medium flex items-center gap-1">
                  <Globe className="h-4 w-4" />
                  What's your geographic investment focus?
                </Label>
                <Input
                  id="geography"
                  placeholder="e.g., Global, North America, Europe, Asia-Pacific"
                  value={answers.geographic_focus}
                  onChange={(e) => handleInputChange('geographic_focus', e.target.value)}
                  className="h-12 rounded-lg border-2 focus:border-purple-500 transition-colors"
                />
              </div>
            </CardContent>
          </Card>

          {/* Investment Process */}
          <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-6">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Clock className="h-5 w-5 text-purple-500" />
                Investment Process
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Decision Timeline */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">What's your typical decision timeline?</Label>
                <Select value={answers.decision_timeline} onValueChange={(value) => handleInputChange('decision_timeline', value)}>
                  <SelectTrigger className="h-12 rounded-lg border-2">
                    <SelectValue placeholder="Select your decision timeline" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1-2 weeks">1-2 weeks</SelectItem>
                    <SelectItem value="1 month">1 month</SelectItem>
                    <SelectItem value="2-3 months">2-3 months</SelectItem>
                    <SelectItem value="3+ months">3+ months</SelectItem>
                    <SelectItem value="Depends on opportunity">Depends on opportunity</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Portfolio Size */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">How many companies do you typically invest in per year?</Label>
                <Select value={answers.portfolio_size} onValueChange={(value) => handleInputChange('portfolio_size', value)}>
                  <SelectTrigger className="h-12 rounded-lg border-2">
                    <SelectValue placeholder="Select your portfolio approach" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1-2 companies">1-2 companies</SelectItem>
                    <SelectItem value="3-5 companies">3-5 companies</SelectItem>
                    <SelectItem value="6-10 companies">6-10 companies</SelectItem>
                    <SelectItem value="10+ companies">10+ companies</SelectItem>
                    <SelectItem value="Opportunistic">Opportunistic</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Mentorship Involvement */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">How do you prefer to support your portfolio companies?</Label>
                <RadioGroup 
                  value={answers.mentorship_involvement} 
                  onValueChange={(value) => handleInputChange('mentorship_involvement', value)}
                  className="flex flex-col space-y-2"
                >
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Regular mentoring sessions" id="regular" />
                    <Label htmlFor="regular" className="cursor-pointer">Regular mentoring sessions</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="As-needed consultation" id="asneeded" />
                    <Label htmlFor="asneeded" className="cursor-pointer">As-needed consultation</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Network introductions" id="network" />
                    <Label htmlFor="network" className="cursor-pointer">Network introductions</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value="Financial support only" id="financial" />
                    <Label htmlFor="financial" className="cursor-pointer">Financial support only</Label>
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
              className="h-14 px-8 text-lg font-semibold bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg rounded-xl transition-all duration-200 hover:scale-105 disabled:hover:scale-100"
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

export default InvestorQuestionnaire;