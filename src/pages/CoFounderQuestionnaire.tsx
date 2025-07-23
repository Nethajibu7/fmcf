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

interface CoFounderAnswers {
  location: string;
  hours_per_week: string;
  current_role: string;
  skill_areas: string;
  experience_years: string;
  preferred_domains: string[]; // multi-select
  venture_stage: string;
}

const CoFounderQuestionnaire: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const state = location.state as { onboardingData?: any; selectedRole?: string } | null;

  const [answers, setAnswers] = useState<CoFounderAnswers>({
    location: '',
    hours_per_week: '',
    current_role: '',
    skill_areas: '',
    experience_years: '',
    preferred_domains: [],
    venture_stage: ''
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
    }
  }, [user, state, navigate, toast]);

  const handleInputChange = (field: keyof CoFounderAnswers, value: string | string[]) => {
    setAnswers((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const isFormValid = () => {
    return (
      answers.location.trim() &&
      answers.hours_per_week &&
      answers.current_role &&
      answers.skill_areas &&
      answers.experience_years &&
      answers.preferred_domains.length > 0 &&
      answers.venture_stage
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !state?.onboardingData) return;

    setIsSubmitting(true);
    try {
      const data = {
        user_id: user.id,
        ...answers,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('cofounder_profile_questions')
        .upsert(data, { onConflict: ['user_id'] });

      if (error) throw error;

      await supabase
        .from('onboarding_data')
        .update({ role: 'cofounder', updated_at: new Date().toISOString() })
        .eq('user_id', user.id);

      toast({
        title: "✨ Profile Complete!",
        description: "Welcome to your co-founder journey!",
      });

      navigate('/cofounder/dashboard');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to submit questionnaire. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-3xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-8">

          {/* 1. Location */}
          <Card>
            <CardHeader><CardTitle>Location (City & Timezone)</CardTitle></CardHeader>
            <CardContent>
              <Input
                placeholder="e.g. Chennai, IST"
                value={answers.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
              />
            </CardContent>
          </Card>

          {/* 2. Hours per week */}
          <Card>
            <CardHeader><CardTitle>How many hours per week can you commit?</CardTitle></CardHeader>
            <CardContent>
              <RadioGroup value={answers.hours_per_week} onValueChange={(value) => handleInputChange('hours_per_week', value)}>
                {['<10 hrs', '10–20 hrs', '20–40 hrs', '40+ hrs (Full-time)'].map(opt => (
                  <div key={opt} className="flex items-center space-x-2">
                    <RadioGroupItem value={opt} id={opt} />
                    <Label htmlFor={opt}>{opt}</Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* 3. Current Role */}
          <Card>
            <CardHeader><CardTitle>What best describes your current role?</CardTitle></CardHeader>
            <CardContent>
              <RadioGroup value={answers.current_role} onValueChange={(value) => handleInputChange('current_role', value)}>
                {['Employed full-time', 'Freelancer', 'Student', 'Unavailable currently'].map(opt => (
                  <div key={opt} className="flex items-center space-x-2">
                    <RadioGroupItem value={opt} id={opt} />
                    <Label htmlFor={opt}>{opt}</Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* 4. Skill Areas */}
          <Card>
            <CardHeader><CardTitle>What are your top 2–3 skill areas?</CardTitle></CardHeader>
            <CardContent>
              <RadioGroup value={answers.skill_areas} onValueChange={(value) => handleInputChange('skill_areas', value)}>
                {[
                  'Engineering/Tech', 'Design/UX', 'Marketing/Growth',
                  'Product', 'Business/Strategy', 'Sales',
                  'Finance', 'Legal/Compliance'
                ].map(opt => (
                  <div key={opt} className="flex items-center space-x-2">
                    <RadioGroupItem value={opt} id={opt} />
                    <Label htmlFor={opt}>{opt}</Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* 5. Experience Years */}
          <Card>
            <CardHeader><CardTitle>How many years of experience do you have?</CardTitle></CardHeader>
            <CardContent>
              <RadioGroup value={answers.experience_years} onValueChange={(value) => handleInputChange('experience_years', value)}>
                {['<1 year', '1–3 years', '3–5 years', '5+ years'].map(opt => (
                  <div key={opt} className="flex items-center space-x-2">
                    <RadioGroupItem value={opt} id={opt} />
                    <Label htmlFor={opt}>{opt}</Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* 6. Preferred Domains */}
          <Card>
            <CardHeader><CardTitle>Preferred domains/industries to work in</CardTitle></CardHeader>
            <CardContent>
              <Textarea
                placeholder="e.g. HealthTech, FinTech, AI/ML, Sustainability..."
                value={answers.preferred_domains.join(', ')}
                onChange={(e) =>
                  handleInputChange(
                    'preferred_domains',
                    e.target.value.split(',').map(val => val.trim())
                  )
                }
              />
            </CardContent>
          </Card>

          {/* 7. Venture Stage */}
          <Card>
            <CardHeader><CardTitle>What type of venture are you looking to join?</CardTitle></CardHeader>
            <CardContent>
              <RadioGroup value={answers.venture_stage} onValueChange={(value) => handleInputChange('venture_stage', value)}>
                {['Just an idea', 'MVP stage', 'Early traction', 'Revenue stage', 'Funded startup'].map(opt => (
                  <div key={opt} className="flex items-center space-x-2">
                    <RadioGroupItem value={opt} id={opt} />
                    <Label htmlFor={opt}>{opt}</Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="text-center pt-4">
            <Button
              type="submit"
              disabled={!isFormValid() || isSubmitting}
              className="px-6 py-3 text-base rounded-xl"
            >
              {isSubmitting ? 'Submitting...' : '✨ Continue to Dashboard'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CoFounderQuestionnaire;
