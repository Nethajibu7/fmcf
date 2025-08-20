import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { DollarSign } from 'lucide-react';

interface InvestorAnswers {
  location: string;
  investor_type: string;
  cheque_size: string;
  investment_stage: string;
  preferred_industries: string[];
  founder_type: string;
  deal_flow: string;
  equity_preference: string;
  support_type: string;
}

const industryOptions = [
  'FinTech', 'HealthTech', 'AI/ML', 'E-commerce', 'SaaS', 'Sustainability', 'EdTech', 'Gaming', 'Real Estate', 'Food & Beverage'
];

export const InvestorQuestionnaire: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const locationState = useLocation().state as { onboardingData?: any } | null;
  const { toast } = useToast();

  const [answers, setAnswers] = useState<InvestorAnswers>({
    location: '',
    investor_type: '',
    cheque_size: '',
    investment_stage: '',
    preferred_industries: [],
    founder_type: '',
    deal_flow: '',
    equity_preference: '',
    support_type: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
  }, [user, navigate]);

  const handleInputChange = (field: keyof InvestorAnswers, value: string | string[]) => {
    setAnswers(prev => ({ ...prev, [field]: value }));
  };

  const toggleIndustry = (industry: string) => {
    setAnswers(prev => ({
      ...prev,
      preferred_industries: prev.preferred_industries.includes(industry)
        ? prev.preferred_industries.filter(i => i !== industry)
        : [...prev.preferred_industries, industry]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);

    try {
      // Get onboarding data
      const { data: onboardingData } = await supabase
        .from('onboarding_data')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      // Create investor profile first
      const { error: profileError } = await supabase
        .from('investor_profiles')
        .upsert({
          user_id: user.id,
          full_name: onboardingData?.full_name || user.email?.split('@')[0] || 'Investor',
          bio: `${answers.support_type} investor interested in ${answers.preferred_industries.join(', ')}.`,
          investment_range: answers.cheque_size,
          sectors_of_interest: answers.preferred_industries,
          company_name: answers.investor_type,
          tagline: `${answers.investor_type} focused on ${answers.investment_stage} stage companies`
        }, { onConflict: 'user_id' });

      if (profileError) {
        console.error('Profile creation error:', profileError);
        toast({
          title: "Error",
          description: `Profile creation failed: ${profileError.message}`,
          variant: "destructive",
        });
        return;
      }

      // Create entry in investors table for role-based access
      const investorData = {
        user_id: user.id,
        full_name: onboardingData?.full_name || user.email?.split('@')[0] || 'Investor',
        email: onboardingData?.email || user.email,
        phone_number: onboardingData?.phone_number || '',
        country_code: onboardingData?.country_code || '+1',
        company_name: answers.investor_type,
        investment_range: answers.cheque_size,
        location_city: answers.location,
        tagline: `${answers.investor_type} focused on ${answers.investment_stage} stage companies`,
        bio: `${answers.support_type} investor interested in ${answers.preferred_industries.join(', ')}.`,
        sectors_of_interest: answers.preferred_industries,
        investment_stage_preference: [answers.investment_stage],
        remote_preference: 'Flexible',
        updated_at: new Date().toISOString()
      };

      const { error: investorError } = await supabase
        .from('investors')
        .upsert(investorData, { onConflict: 'user_id' });

      if (investorError) {
        console.error('Investor creation error:', investorError);
        toast({
          title: "Error",
          description: `Investor profile creation failed: ${investorError.message}`,
          variant: "destructive",
        });
        return;
      }

      // Save the questionnaire responses
      const { error: questionnaireError } = await supabase
        .from('investor_profile_questions')
        .upsert({
          user_id: user.id,
          preferred_sectors: answers.preferred_industries,
          funding_range: answers.cheque_size,
          engagement_level: answers.support_type,
          investment_stage: answers.investment_stage,
          geographic_focus: answers.location,
          decision_timeline: answers.deal_flow,
          portfolio_size: answers.equity_preference,
          mentorship_involvement: answers.founder_type
        });

      if (questionnaireError) {
        console.error('Questionnaire save error:', questionnaireError);
        toast({
          title: "Error", 
          description: `Questionnaire save failed: ${questionnaireError.message}`,
          variant: "destructive",
        });
        return;
      }

      // Store completion in questionnaire_responses table
      const { error: responseError } = await supabase
        .from('questionnaire_responses')
        .upsert({
          user_id: user.id,
          questionnaire_type: 'investor',
          responses: answers as any,
          completed_at: new Date().toISOString()
        });

      if (responseError) {
        console.error('Response tracking error:', responseError);
        // Don't return error here as the main functionality is complete
      }

      toast({
        title: "✨ Profile Complete!",
        description: "Welcome to your investor journey!"
      });

      navigate('/investor/dashboard');
    } catch (error: any) {
      console.error('Submission error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Submission failed.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValid = Object.values(answers).every(value => Array.isArray(value) ? value.length > 0 : !!value);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg">
              <DollarSign className="h-6 w-6" />
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-bold text-foreground">Investor Questionnaire</h1>
              <p className="text-muted-foreground">Tell us about your investment preferences and profile</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Investor Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Location (City & Timezone)</Label>
                <Input
                  value={answers.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  placeholder="e.g., Bangalore (IST)"
                />
              </div>

              <div>
                <Label>Type of Investor</Label>
                <RadioGroup value={answers.investor_type} onValueChange={(val) => handleInputChange('investor_type', val)}>
                  {["Angel", "VC (Institutional)", "Micro VC", "Syndicate/Group", "Family Office", "Corporate Investor"].map(type => (
                    <div key={type} className="flex items-center space-x-2">
                      <RadioGroupItem value={type} id={type} />
                      <Label htmlFor={type}>{type}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label>Typical Cheque Size</Label>
                <RadioGroup value={answers.cheque_size} onValueChange={(val) => handleInputChange('cheque_size', val)}>
                  {["<$10K", "$10K–$50K", "$50K–$250K", "$250K–$1M", "$1M+"].map(size => (
                    <div key={size} className="flex items-center space-x-2">
                      <RadioGroupItem value={size} id={size} />
                      <Label htmlFor={size}>{size}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label>Stage of Investment</Label>
                <RadioGroup value={answers.investment_stage} onValueChange={(val) => handleInputChange('investment_stage', val)}>
                  {["Idea", "MVP", "Early Revenue", "Scaling", "Growth (Series A+)"]?.map(stage => (
                    <div key={stage} className="flex items-center space-x-2">
                      <RadioGroupItem value={stage} id={stage} />
                      <Label htmlFor={stage}>{stage}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label>Preferred Industries</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {industryOptions.map(industry => (
                    <div
                      key={industry}
                      onClick={() => toggleIndustry(industry)}
                      className={`p-2 rounded-lg cursor-pointer border ${answers.preferred_industries.includes(industry) ? 'bg-purple-500 text-white' : 'bg-muted/20'}`}
                    >
                      {industry}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label>Preferred Founder Types</Label>
                <RadioGroup value={answers.founder_type} onValueChange={(val) => handleInputChange('founder_type', val)}>
                  {["Solo founder", "Technical founder", "Domain expert", "Team already formed", "Open to all"]?.map(type => (
                    <div key={type} className="flex items-center space-x-2">
                      <RadioGroupItem value={type} id={type} />
                      <Label htmlFor={type}>{type}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label>Deal Flow Source Preferences</Label>
                <RadioGroup value={answers.deal_flow} onValueChange={(val) => handleInputChange('deal_flow', val)}>
                  {["Inbound", "Referrals only", "Platform sourced", "Startup competitions"]?.map(flow => (
                    <div key={flow} className="flex items-center space-x-2">
                      <RadioGroupItem value={flow} id={flow} />
                      <Label htmlFor={flow}>{flow}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label>Equity Stake Preference</Label>
                <RadioGroup value={answers.equity_preference} onValueChange={(val) => handleInputChange('equity_preference', val)}>
                  {["1–5%", "5–10%", "10–25%", "Flexible"]?.map(eq => (
                    <div key={eq} className="flex items-center space-x-2">
                      <RadioGroupItem value={eq} id={eq} />
                      <Label htmlFor={eq}>{eq}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label>Do you provide only capital or support too?</Label>
                <RadioGroup value={answers.support_type} onValueChange={(val) => handleInputChange('support_type', val)}>
                  {["Capital only", "Capital + Advisory", "Hands-on mentoring", "Network Access"]?.map(support => (
                    <div key={support} className="flex items-center space-x-2">
                      <RadioGroupItem value={support} id={support} />
                      <Label htmlFor={support}>{support}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-center">
            <Button
              type="submit"
              disabled={!isValid || isSubmitting}
              className="h-14 px-8 text-lg font-semibold bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg rounded-xl transition-all duration-200"
            >
              {isSubmitting ? 'Submitting...' : '✨ Continue to Dashboard'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InvestorQuestionnaire;