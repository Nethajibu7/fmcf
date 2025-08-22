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
import {
  Users,
  MapPin,
  Clock,
  Briefcase,
  Star,
  Layers,
  Rocket,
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

      // Store completion in questionnaire_responses table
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
    <div className="max-w-3xl mx-auto space-y-6 py-10">
      <div className="flex items-center gap-3 pb-6">
        <Users className="h-6 w-6 text-emerald-600" />
        <h2 className="text-2xl font-semibold tracking-tight">
          Co Founder Questionnaire
        </h2>
        <p>
          Tell us about your entrepreneurial journey
        </p>
      </div>

      {/* Location */}
      <Card className="shadow-md border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-500" />
            Location (City & Timezone)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="e.g., Chennai, India (IST)"
            value={answers.location}
            onChange={(e) => handleChange("location", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Hours per week */}
      <Card className="shadow-md border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-500" />
            How many hours per week can you realistically commit?
          </CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>

      {/* Current Role */}
      <Card className="shadow-md border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-gray-500" />
            What best describes your current role?
          </CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>

      {/* Top Skills */}
      <Card className="shadow-md border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-4 w-4 text-gray-500" />
            What are your top 2–3 skill areas?
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="e.g., Product Management, UI/UX Design, AI Engineering"
            value={answers.topSkills}
            onChange={(e) => handleChange("topSkills", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Experience Years */}
      <Card className="shadow-md border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-gray-500" />
            How many years of experience do you have?
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="e.g., 3 years"
            value={answers.experienceYears}
            onChange={(e) => handleChange("experienceYears", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Preferred Domains/Industries */}
      <Card className="shadow-md border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-gray-500" />
            Which domains/industries are you most interested in?
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="e.g., HealthTech, FinTech, EdTech"
            value={answers.industries}
            onChange={(e) => handleChange("industries", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Venture Stage */}
      <Card className="shadow-md border border-gray-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rocket className="h-4 w-4 text-gray-500" />
            What stage is your venture currently in?
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select onValueChange={(value) => handleChange("ventureStage", value)}>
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
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="flex justify-center pt-6">
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-semibold py-2 px-8 rounded-lg shadow-md transition-all duration-200"
        >
          {isSubmitting ? 'Saving...' : '✨ Submit'}
        </button>
      </div>
    </div>
  );
}
