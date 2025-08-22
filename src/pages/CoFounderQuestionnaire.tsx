import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Users,
  MapPin,
  Clock,
  Briefcase,
  Star,
  Layers,
  Rocket,
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
} from "lucide-react";

export default function CoFounderQuestionnaire() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [answers, setAnswers] = useState({
    location: "",
    hours: "",
    currentRole: "",
    topSkills: "",
    experienceYears: "",
    industries: "",
    ventureStage: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const questions = [
    { key: 'location', title: 'Location (City & Timezone)', icon: MapPin },
    { key: 'hours', title: 'Hours per week commitment', icon: Clock },
    { key: 'currentRole', title: 'Current role description', icon: Briefcase },
    { key: 'topSkills', title: 'Top 2-3 skill areas', icon: Star },
    { key: 'experienceYears', title: 'Years of experience', icon: Layers },
    { key: 'industries', title: 'Preferred domains/industries', icon: Briefcase },
    { key: 'ventureStage', title: 'Venture stage', icon: Rocket },
  ];

  const progress = ((currentStep + 1) / questions.length) * 100;
  const isLastStep = currentStep === questions.length - 1;

  const handleChange = (key: string, value: string) => {
    setAnswers({ ...answers, [key]: value });
  };

  const handleSubmit = async () => {
    if (!user) {
      toast({
        title: "Authentication Error",
        description: "You must be logged in to submit.",
        variant: "destructive",
      });
      return;
    }

    const allFilled = Object.values(answers).every((val) => val.trim() !== "");
    if (!allFilled) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields before continuing.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Get onboarding data (not required)
      const { data: onboardingData } = await supabase
        .from('onboarding_data')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      // Create the cofounder profile first
      const { error: profileError } = await supabase
        .from('cofounder_profiles')
        .upsert({
          user_id: user.id,
          full_name: onboardingData?.full_name || user.email?.split('@')[0] || 'Co-Founder',
          bio: `${answers.currentRole} with ${answers.experienceYears} experience`,
          skills: answers.topSkills.split(',').map(s => s.trim()),
          industry_interest: answers.industries,
          tagline: `Available ${answers.hours} per week for ${answers.ventureStage} stage ventures`
        });

      if (profileError) {
        console.error('Profile creation error:', profileError);
        toast({
          title: "Error",
          description: "Failed to create profile. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Create entry in cofounders table for role-based access
      const cofounderData = {
        user_id: user.id,
        full_name: onboardingData?.full_name || user.email?.split('@')[0] || 'Co-Founder',
        email: onboardingData?.email || user.email,
        phone_number: onboardingData?.phone_number || '',
        country_code: onboardingData?.country_code || '+1',
        company_name: '', // Will be filled later if they join a company
        industry: answers.industries,
        location_city: answers.location,
        tagline: `Available ${answers.hours} per week for ${answers.ventureStage} stage ventures`,
        bio: `${answers.currentRole} with ${answers.experienceYears} experience`,
        equity_expectations: 'Flexible',
        venture_status: [answers.ventureStage],
        value_i_add: [answers.topSkills],
        what_i_look_for: [answers.industries],
        remote_preference: 'Flexible',
        updated_at: new Date().toISOString()
      };

      const { error: cofounderError } = await supabase
        .from('cofounders')
        .upsert(cofounderData, { onConflict: 'user_id' });

      if (cofounderError) {
        console.error('Cofounder creation error:', cofounderError);
        toast({
          title: "Error",
          description: `Cofounder profile creation failed: ${cofounderError.message}`,
          variant: "destructive",
        });
        return;
      }

      // Save the questionnaire responses
      const { error: questionnaireError } = await supabase
        .from('cofounder_profile_questions')
        .upsert({
          user_id: user.id,
          collaboration_style: answers.currentRole,
          domain_interest: answers.industries,
          commitment_level: answers.hours,
          partnership_expectations: `${answers.experienceYears} experience, seeking ${answers.ventureStage} stage ventures`,
          communication_preference: answers.topSkills
        });

      if (questionnaireError) {
        console.error('Questionnaire save error:', questionnaireError);
        toast({
          title: "Error",
          description: "Failed to save questionnaire data. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Store responses in cofounder_questions table
      const { error: cofounderQuestionsError } = await supabase
        .from('cofounder_questions')
        .upsert({
          question_text: 'CoFounder Profile Questions',
          question_type: 'profile_data',
          question_category: 'general',
          options: answers as any,
          order_sequence: 1,
          is_required: true
        });

      if (cofounderQuestionsError) {
        console.error('Cofounder questions save error:', cofounderQuestionsError);
      }

      // Also store completion in questionnaire_responses table
      const { error: responseError } = await supabase
        .from('questionnaire_responses')
        .upsert({
          user_id: user.id,
          questionnaire_type: 'cofounder',
          responses: answers as any,
          completed_at: new Date().toISOString()
        });

      if (responseError) {
        console.error('Response tracking error:', responseError);
        // Don't return error here as the main functionality is complete
      }

      toast({
        title: "Success! 🎉",
        description: "Your cofounder profile has been created!",
        variant: "default",
      });

      navigate('/cofounder/dashboard');

    } catch (error) {
      console.error('Unexpected error:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg" style={{ background: '#3467F1' }}>
              <Users className="h-6 w-6" />
            </div>
            <div className="text-left">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Co-Founder</h1>
              <p className="text-gray-600">Collaborative Builder</p>
            </div>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">Tell us about your skills and collaboration style</p>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">
              Question {currentStep + 1} of {questions.length}
            </span>
            <span className="text-sm font-medium text-gray-600">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="h-2 rounded-full transition-all duration-300" 
              style={{ 
                width: `${progress}%`,
                backgroundColor: '#3467F1'
              }}
            />
          </div>
        </div>

        <Card className="mb-8 shadow-xl border-0">
          <CardHeader className="pb-6">
          </CardHeader>
          <CardContent className="px-6 pb-8">{renderCurrentQuestion()}</CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentStep(prev => Math.max(prev - 1, 0))}
            disabled={currentStep === 0}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>

          {isLastStep ? (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="text-white flex items-center gap-2 px-6 py-3"
              style={{ backgroundColor: '#3467F1' }}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Submitting...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Complete Journey
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={() => setCurrentStep(prev => Math.min(prev + 1, questions.length - 1))}
              className="flex items-center gap-2"
              style={{ backgroundColor: '#3467F1', color: 'white' }}
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );

  function renderCurrentQuestion() {
    const question = questions[currentStep];
    const IconComponent = question.icon;

    return (
      <div className="space-y-6">
        <CardTitle className="flex items-center gap-2 text-xl">
          <IconComponent className="h-5 w-5 text-gray-500" />
          {question.title}
        </CardTitle>

        {currentStep === 0 && (
          <Input
            placeholder="e.g., Chennai, India (IST)"
            value={answers.location}
            onChange={(e) => handleChange("location", e.target.value)}
          />
        )}

        {currentStep === 1 && (
          <RadioGroup
            value={answers.hours}
            onValueChange={(value) => handleChange("hours", value)}
            className="space-y-2"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="<10" id="r1" />
              <Label htmlFor="r1">Less than 10 hrs</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="10–20" id="r2" />
              <Label htmlFor="r2">10–20 hrs</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="20–40" id="r3" />
              <Label htmlFor="r3">20–40 hrs</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="40+" id="r4" />
              <Label htmlFor="r4">40+ hrs (Full-time)</Label>
            </div>
          </RadioGroup>
        )}

        {currentStep === 2 && (
          <RadioGroup
            value={answers.currentRole}
            onValueChange={(value) => handleChange("currentRole", value)}
            className="space-y-2"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="Employed" id="c1" />
              <Label htmlFor="c1">Employed full-time</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="Freelancer" id="c2" />
              <Label htmlFor="c2">Freelancer</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="Student" id="c3" />
              <Label htmlFor="c3">Student</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="Unavailable" id="c4" />
              <Label htmlFor="c4">Unavailable</Label>
            </div>
          </RadioGroup>
        )}

        {currentStep === 3 && (
          <Input
            placeholder="e.g., Product Management, UI/UX Design, AI Engineering"
            value={answers.topSkills}
            onChange={(e) => handleChange("topSkills", e.target.value)}
          />
        )}

        {currentStep === 4 && (
          <Input
            placeholder="e.g., 3 years"
            value={answers.experienceYears}
            onChange={(e) => handleChange("experienceYears", e.target.value)}
          />
        )}

        {currentStep === 5 && (
          <Textarea
            placeholder="e.g., HealthTech, FinTech, EdTech"
            value={answers.industries}
            onChange={(e) => handleChange("industries", e.target.value)}
          />
        )}

        {currentStep === 6 && (
          <Select onValueChange={(value) => handleChange("ventureStage", value)} value={answers.ventureStage}>
            <SelectTrigger>
              <SelectValue placeholder="Select stage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Idea">Idea Stage</SelectItem>
              <SelectItem value="Prototype">Prototype / MVP</SelectItem>
              <SelectItem value="Launched">Launched</SelectItem>
              <SelectItem value="Revenue">Revenue Generating</SelectItem>
              <SelectItem value="Scaling">Scaling</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>
    );
  }
}
