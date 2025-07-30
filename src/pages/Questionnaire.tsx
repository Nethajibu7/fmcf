import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Building, Globe, Clock, Users, Briefcase, Heart } from 'lucide-react';
import { ModernQuestionCard } from '@/components/questionnaire/ModernQuestionCard';

interface QuestionnaireAnswers {
  [key: string]: string | string[];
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
  const location = useLocation();
  const { toast } = useToast();
  
  // Get state data from navigation (proper flow)
  const state = location.state as { onboardingData?: any; selectedRole?: string } | null;
  
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({
    location: '',
    timeZones: '',
    commitment: '',
    purpose: '',
    industries: '',
    skills: [],
    cofounderCommitment: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    // If no state data (direct navigation), check if user completed onboarding
    if (!state?.onboardingData) {
      const checkOnboardingData = async () => {
        try {
          const { data: onboardingData } = await supabase
            .from('onboarding_data')
            .select('*')
            .eq('user_id', user.id)
            .maybeSingle();

          if (!onboardingData) {
            toast({
              title: "Complete Onboarding First",
              description: "Please complete the onboarding process first.",
              variant: "destructive",
            });
            navigate('/onboarding');
            return;
          }
        } catch (error) {
          console.error('Error checking onboarding data:', error);
          toast({
            title: "Error",
            description: "Failed to check onboarding status. Please try again.",
            variant: "destructive",
          });
          navigate('/onboarding');
        }
      };

      checkOnboardingData();
    }
  }, [user, navigate, state, toast]);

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

    // Check if all required fields are completed
    if (!isFormValid()) {
      toast({
        title: "Please complete all required questions before proceeding.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Get onboarding data from state (proper flow) or database (direct navigation)
      let onboardingData = state?.onboardingData;
      
      if (!onboardingData) {
        // Fallback: fetch from database if not in state
        const { data: dbOnboardingData } = await supabase
          .from('onboarding_data')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (!dbOnboardingData) {
          throw new Error('Onboarding data not found. Please complete the onboarding form first.');
        }
        onboardingData = dbOnboardingData;
      }

      // Prepare founder data
      const founderData = {
        user_id: user.id,
        full_name: onboardingData.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Unknown',
        email: onboardingData.email || user.email,
        phone_number: onboardingData.phone_number || '',
        country_code: onboardingData.country_code || '+1',
        company_name: '', // Will be filled later
        industry: answers.industries,
        location_city: answers.location,
        tagline: `${answers.commitment}`,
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

      // Update onboarding data with role
      const { error: onboardingError } = await supabase
        .from('onboarding_data')
        .update({
          role: state?.selectedRole || 'founder',
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (onboardingError) throw onboardingError;

      // Store questionnaire responses in the unified table
      const { error: responseError } = await supabase
        .from('questionnaire_responses')
        .upsert({
          user_id: user.id,
          questionnaire_type: 'onboarding',
          responses: answers,
          completed_at: new Date().toISOString()
        });

      if (responseError) throw responseError;

      toast({
        title: "Your responses have been saved. Redirecting you to your dashboard...",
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
    return answers.location && 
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

  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 7;

  const canProceedStep1 = () => answers.location.trim() !== '';
  const canProceedStep2 = () => answers.timeZones !== '';
  const canProceedStep3 = () => answers.commitment !== '';
  const canProceedStep4 = () => answers.purpose !== '';
  const canProceedStep5 = () => answers.industries.trim() !== '';
  const canProceedStep6 = () => answers.skills.length > 0;
  const canProceedStep7 = () => answers.cofounderCommitment !== '';

  const canProceed = () => {
    switch (currentStep) {
      case 1: return canProceedStep1();
      case 2: return canProceedStep2();
      case 3: return canProceedStep3();
      case 4: return canProceedStep4();
      case 5: return canProceedStep5();
      case 6: return canProceedStep6();
      case 7: return canProceedStep7();
      default: return false;
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps && canProceed()) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <ModernQuestionCard
            title="Where are you currently based?"
            description="Let us know your location to help you connect with the right co-founders."
            currentStep={currentStep}
            totalSteps={totalSteps}
            onNext={nextStep}
            canProceed={canProceed()}
          >
            <div className="space-y-4">
              <div className="relative">
                <Globe className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="City, Country"
                  value={answers.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="pl-12 h-14 text-lg rounded-xl border-2 focus:border-primary/60 transition-all duration-200 bg-background/50"
                />
              </div>
            </div>
          </ModernQuestionCard>
        );

      case 2:
        return (
          <ModernQuestionCard
            title="Are you open to working across time zones?"
            description="This helps us match you with co-founders who share similar availability preferences."
            currentStep={currentStep}
            totalSteps={totalSteps}
            onNext={nextStep}
            onPrev={prevStep}
            canProceed={canProceed()}
          >
            <RadioGroup 
              value={answers.timeZones} 
              onValueChange={(value) => handleInputChange('timeZones', value)}
              className="space-y-4"
            >
              {[
                { value: 'Global', icon: '🌍', label: 'Global', desc: 'Open to any time zone' },
                { value: 'Regional', icon: '🌐', label: 'Regional', desc: 'Within similar time zones' },
                { value: 'Local only', icon: '📍', label: 'Local only', desc: 'Same location/timezone only' }
              ].map((option) => (
                <div 
                  key={option.value}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer hover:shadow-md ${
                    answers.timeZones === option.value 
                      ? 'border-primary bg-primary/5 shadow-sm' 
                      : 'border-border hover:border-primary/40'
                  }`}
                  onClick={() => handleInputChange('timeZones', option.value)}
                >
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value={option.value} id={option.value} />
                    <span className="text-2xl">{option.icon}</span>
                    <div>
                      <Label htmlFor={option.value} className="font-medium cursor-pointer">
                        {option.label}
                      </Label>
                      <p className="text-sm text-muted-foreground">{option.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </ModernQuestionCard>
        );

      case 3:
        return (
          <ModernQuestionCard
            title="How many hours per week can you realistically commit?"
            description="Be honest about your availability to ensure good co-founder matches."
            currentStep={currentStep}
            totalSteps={totalSteps}
            onNext={nextStep}
            onPrev={prevStep}
            canProceed={canProceed()}
          >
            <div className="relative">
              <Clock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground z-10" />
              <Select value={answers.commitment} onValueChange={(value) => handleInputChange('commitment', value)}>
                <SelectTrigger className="pl-12 h-14 text-lg rounded-xl border-2 focus:border-primary/60 bg-background/50">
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
          </ModernQuestionCard>
        );

      case 4:
        return (
          <ModernQuestionCard
            title="Why are you here today?"
            description="Understanding your goal helps us provide the most relevant co-founder matches."
            currentStep={currentStep}
            totalSteps={totalSteps}
            onNext={nextStep}
            onPrev={prevStep}
            canProceed={canProceed()}
          >
            <div className="relative">
              <Heart className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground z-10" />
              <Select value={answers.purpose} onValueChange={(value) => handleInputChange('purpose', value)}>
                <SelectTrigger className="pl-12 h-14 text-lg rounded-xl border-2 focus:border-primary/60 bg-background/50">
                  <SelectValue placeholder="Select your primary goal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="I have a business/idea and need a co-founder">I have a business/idea and need a co-founder</SelectItem>
                  <SelectItem value="I have skills and want to join a business">I have skills and want to join a business</SelectItem>
                  <SelectItem value="Just exploring options">Just exploring options</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </ModernQuestionCard>
        );

      case 5:
        return (
          <ModernQuestionCard
            title="Which domains/industries are you most interested in?"
            description="Share the industries or domains that excite you most."
            currentStep={currentStep}
            totalSteps={totalSteps}
            onNext={nextStep}
            onPrev={prevStep}
            canProceed={canProceed()}
          >
            <div className="relative">
              <Briefcase className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="e.g., FinTech, HealthTech, AI/ML, E-commerce"
                value={answers.industries}
                onChange={(e) => handleInputChange('industries', e.target.value)}
                className="pl-12 h-14 text-lg rounded-xl border-2 focus:border-primary/60 transition-all duration-200 bg-background/50"
              />
            </div>
          </ModernQuestionCard>
        );

      case 6:
        return (
          <ModernQuestionCard
            title="Which 2–3 skills are you looking for in a co-founder?"
            description="Select the key skills that would complement your own abilities."
            currentStep={currentStep}
            totalSteps={totalSteps}
            onNext={nextStep}
            onPrev={prevStep}
            canProceed={canProceed()}
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {skillOptions.map((skill) => (
                  <div
                    key={skill}
                    onClick={() => handleSkillToggle(skill)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                      answers.skills.includes(skill)
                        ? 'bg-primary text-primary-foreground border-primary shadow-md'
                        : 'bg-background/50 hover:bg-muted/50 border-border hover:border-primary/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{skill}</span>
                      {answers.skills.includes(skill) && (
                        <div className="w-5 h-5 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Selected: {answers.skills.length}/3 skills
              </p>
            </div>
          </ModernQuestionCard>
        );

      case 7:
        return (
          <ModernQuestionCard
            title="How much commitment do you expect from a co-founder?"
            description="This is the final step! Let us know your expectations for co-founder commitment."
            currentStep={currentStep}
            totalSteps={totalSteps}
            onPrev={prevStep}
            onSubmit={() => handleSubmit({} as React.FormEvent)}
            isLastStep={true}
            canProceed={canProceed()}
            isSubmitting={isSubmitting}
          >
            <RadioGroup 
              value={answers.cofounderCommitment} 
              onValueChange={(value) => handleInputChange('cofounderCommitment', value)}
              className="space-y-4"
            >
              {[
                { value: 'Full-time', label: 'Full-time', desc: 'Dedicated full-time commitment' },
                { value: 'Part-time okay', label: 'Part-time okay', desc: 'Open to part-time arrangements' },
                { value: 'Flexible / milestone-based', label: 'Flexible / milestone-based', desc: 'Results-focused approach' }
              ].map((option) => (
                <div 
                  key={option.value}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer hover:shadow-md ${
                    answers.cofounderCommitment === option.value 
                      ? 'border-primary bg-primary/5 shadow-sm' 
                      : 'border-border hover:border-primary/40'
                  }`}
                  onClick={() => handleInputChange('cofounderCommitment', option.value)}
                >
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value={option.value} id={option.value} />
                    <div>
                      <Label htmlFor={option.value} className="font-medium cursor-pointer">
                        {option.label}
                      </Label>
                      <p className="text-sm text-muted-foreground">{option.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </ModernQuestionCard>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/50 to-background p-6">
      <div className="max-w-4xl mx-auto py-8">
        {/* Header */}
        <div className="text-center mb-12">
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

        {/* Question Steps */}
        {renderStepContent()}
      </div>
    </div>
  );
};

export default Questionnaire;