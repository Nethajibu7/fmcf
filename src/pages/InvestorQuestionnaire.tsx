import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Globe } from 'lucide-react';

interface InvestorAnswers {
  location: string;
  investor_type: string;
  cheque_size: string;
  investment_stage: string;
  investment_thesis: string;
  preferred_industries: string[];
  founder_type: string;
  deal_flow: string;
  equity_stake: string;
  support_type: string;
}

const investorTypeOptions = ['Angel', 'VC (Institutional)', 'Micro VC', 'Syndicate/Group', 'Family Office', 'Corporate Investor'];
const chequeSizes = ['<$10K', '$10K–$50K', '$50K–$250K', '$250K–$1M', '$1M+'];
const stages = ['Idea', 'MVP', 'Early Revenue', 'Scaling', 'Growth (Series A+)'];
const founderTypes = ['Solo founder', 'Technical founder', 'Domain expert', 'Team already formed', 'Open to all'];
const dealSources = ['Inbound', 'Referrals only', 'Platform sourced', 'Startup competitions'];
const equityOptions = ['1–5%', '5–10%', '10–25%', 'Flexible'];
const supportOptions = ['Capital only', 'Capital + Advisory', 'Hands-on mentoring', 'Network Access'];
const industryOptions = ['FinTech', 'HealthTech', 'AI/ML', 'E-commerce', 'SaaS', 'Sustainability', 'EdTech', 'Gaming', 'Real Estate', 'Food & Beverage'];

const InvestorQuestionnaire: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const state = location.state as { onboardingData?: any } | null;

  const [answers, setAnswers] = useState<InvestorAnswers>({
    location: '',
    investor_type: '',
    cheque_size: '',
    investment_stage: '',
    investment_thesis: '',
    preferred_industries: [],
    founder_type: '',
    deal_flow: '',
    equity_stake: '',
    support_type: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (!state?.onboardingData) {
      toast({
        title: 'Complete Onboarding First',
        description: 'Please complete the onboarding process first.',
        variant: 'destructive',
      });
      navigate('/onboarding');
    }
  }, [user, navigate, state, toast]);

  const handleInputChange = (field: keyof InvestorAnswers, value: string | string[]) => {
    setAnswers(prev => ({ ...prev, [field]: value }));
  };

  const handleMultiSelectToggle = (field: keyof InvestorAnswers, item: string) => {
    const current = answers[field] as string[];
    const updated = current.includes(item)
      ? current.filter(i => i !== item)
      : [...current, item];
    setAnswers(prev => ({ ...prev, [field]: updated }));
  };

  const isFormValid = () => {
    return (
      answers.location &&
      answers.investor_type &&
      answers.cheque_size &&
      answers.investment_stage &&
      answers.investment_thesis &&
      answers.preferred_industries.length &&
      answers.founder_type &&
      answers.deal_flow &&
      answers.equity_stake &&
      answers.support_type
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !state?.onboardingData) return;

    setIsSubmitting(true);
    try {
      const onboardingData = state.onboardingData;
      const investorProfile = {
        user_id: user.id,
        ...answers,
        full_name: onboardingData.full_name,
        email: onboardingData.email,
        created_at: new Date().toISOString(),
      };

      await supabase
        .from('investor_questionnaire')
        .upsert(investorProfile, { onConflict: 'user_id' });

      await supabase
        .from('onboarding_data')
        .update({ role: 'investor', updated_at: new Date().toISOString() })
        .eq('user_id', user.id);

      toast({ title: '✨ Profile Complete!', description: 'Welcome to your investor journey!' });
      navigate('/investor/dashboard');
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message || 'Something went wrong.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Location */}
      <Card>
        <CardHeader>
          <CardTitle>Location</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="City & Timezone"
            value={answers.location}
            onChange={e => handleInputChange('location', e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Investor Type */}
      <Card>
        <CardHeader><CardTitle>Type of Investor</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <RadioGroup value={answers.investor_type} onValueChange={val => handleInputChange('investor_type', val)}>
            {investorTypeOptions.map(type => (
              <div key={type} className="flex items-center space-x-2">
                <RadioGroupItem value={type} id={type} />
                <Label htmlFor={type}>{type}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Cheque Size */}
      <Card>
        <CardHeader><CardTitle>Typical Cheque Size</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <RadioGroup value={answers.cheque_size} onValueChange={val => handleInputChange('cheque_size', val)}>
            {chequeSizes.map(size => (
              <div key={size} className="flex items-center space-x-2">
                <RadioGroupItem value={size} id={size} />
                <Label htmlFor={size}>{size}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Stage of Investment */}
      <Card>
        <CardHeader><CardTitle>Stage of Investment</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <RadioGroup value={answers.investment_stage} onValueChange={val => handleInputChange('investment_stage', val)}>
            {stages.map(stage => (
              <div key={stage} className="flex items-center space-x-2">
                <RadioGroupItem value={stage} id={stage} />
                <Label htmlFor={stage}>{stage}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Investment Thesis */}
      <Card>
        <CardHeader><CardTitle>Investment Thesis</CardTitle></CardHeader>
        <CardContent>
          <Textarea
            placeholder="Briefly describe your investment thesis"
            value={answers.investment_thesis}
            onChange={e => handleInputChange('investment_thesis', e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Preferred Industries */}
      <Card>
        <CardHeader><CardTitle>Preferred Industries</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {industryOptions.map(ind => (
            <div
              key={ind}
              onClick={() => handleMultiSelectToggle('preferred_industries', ind)}
              className={`cursor-pointer p-2 rounded border text-sm text-center ${
                answers.preferred_industries.includes(ind)
                  ? 'bg-purple-600 text-white'
                  : 'bg-muted/30'
              }`}
            >
              {ind}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Preferred Founder Types */}
      <Card>
        <CardHeader><CardTitle>Preferred Founder Type</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <RadioGroup value={answers.founder_type} onValueChange={val => handleInputChange('founder_type', val)}>
            {founderTypes.map(type => (
              <div key={type} className="flex items-center space-x-2">
                <RadioGroupItem value={type} id={type} />
                <Label htmlFor={type}>{type}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Deal Flow Source Preferences */}
      <Card>
        <CardHeader><CardTitle>Deal Flow Source Preference</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <RadioGroup value={answers.deal_flow} onValueChange={val => handleInputChange('deal_flow', val)}>
            {dealSources.map(source => (
              <div key={source} className="flex items-center space-x-2">
                <RadioGroupItem value={source} id={source} />
                <Label htmlFor={source}>{source}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Equity Stake Preference */}
      <Card>
        <CardHeader><CardTitle>Equity Stake Preference</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <RadioGroup value={answers.equity_stake} onValueChange={val => handleInputChange('equity_stake', val)}>
            {equityOptions.map(eq => (
              <div key={eq} className="flex items-center space-x-2">
                <RadioGroupItem value={eq} id={eq} />
                <Label htmlFor={eq}>{eq}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Support Type */}
      <Card>
        <CardHeader><CardTitle>Support Provided</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <RadioGroup value={answers.support_type} onValueChange={val => handleInputChange('support_type', val)}>
            {supportOptions.map(sup => (
              <div key={sup} className="flex items-center space-x-2">
                <RadioGroupItem value={sup} id={sup} />
                <Label htmlFor={sup}>{sup}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="text-center pt-4">
        <Button
          type="submit"
          disabled={!isFormValid() || isSubmitting}
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-700 rounded-lg text-white text-lg hover:scale-105 transition"
        >
          {isSubmitting ? 'Submitting...' : <><Sparkles className="w-5 h-5 mr-2" /> Submit & Continue</>}
        </Button>
      </div>
    </form>
  );
};

export default InvestorQuestionnaire;
