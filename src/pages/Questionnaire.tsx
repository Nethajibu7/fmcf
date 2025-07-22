import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const Questionnaire = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [form, setForm] = useState({
    fullName: '',
    pronouns: '',
    location: '',
    timezone: '',
    hoursPerWeek: '',
    goal: '',
    industries: '',
    skills: '',
    cofounderCommitment: '',
  });

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const isFormComplete = () => {
    return Object.values(form).every(value => value.trim() !== '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormComplete()) return;

    setIsSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication required",
          description: "Please log in to continue",
          variant: "destructive",
        });
        return;
      }

      // Check if onboarding data exists first
      const { data: existingData, error: fetchError } = await supabase
        .from('onboarding_data')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      if (!existingData) {
        toast({
          title: "Missing Information",
          description: "Please complete the onboarding form first.",
          variant: "destructive",
        });
        return;
      }

      // Update existing onboarding data with questionnaire responses
      const { error } = await supabase
        .from('onboarding_data')
        .update({
          questionnaire_answers: form,
          role: 'founder',
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Questionnaire completed!",
        description: "Welcome to your founder dashboard",
      });

      navigate('/founder/dashboard');
    } catch (error) {
      console.error('Error submitting questionnaire:', error);
      toast({
        title: "Error",
        description: "Failed to save your responses. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Let's get to know you
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
            We're excited to help you find the perfect match for your vision. Just a few questions to match you with the right co-founder.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="bg-card border border-border rounded-3xl p-8 md:p-10 shadow-sm">
            
            {/* Question 1 */}
            <div className="space-y-6 mb-10">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">👤</span>
                <h3 className="text-xl font-semibold text-foreground">What's your Full Name and Preferred Pronouns?</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="fullName" className="text-base text-muted-foreground mb-2 block">Full Name</Label>
                  <Input
                    id="fullName"
                    value={form.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    placeholder="Your full name"
                    className="h-12 rounded-xl border-border"
                  />
                </div>
                <div>
                  <Label htmlFor="pronouns" className="text-base text-muted-foreground mb-2 block">Preferred Pronouns</Label>
                  <Input
                    id="pronouns"
                    value={form.pronouns}
                    onChange={(e) => handleChange('pronouns', e.target.value)}
                    placeholder="e.g., He/Him, She/Her, They/Them"
                    className="h-12 rounded-xl border-border"
                  />
                </div>
              </div>
            </div>

            {/* Question 2 */}
            <div className="space-y-6 mb-10">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">📍</span>
                <h3 className="text-xl font-semibold text-foreground">Where are you currently based?</h3>
              </div>
              <Input
                id="location"
                value={form.location}
                onChange={(e) => handleChange('location', e.target.value)}
                placeholder="City, Country"
                className="h-12 rounded-xl border-border"
              />
            </div>

            {/* Question 3 */}
            <div className="space-y-6 mb-10">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">⏰</span>
                <h3 className="text-xl font-semibold text-foreground">Are you open to working across different time zones?</h3>
              </div>
              <RadioGroup
                value={form.timezone}
                onValueChange={(val) => handleChange('timezone', val)}
                className="space-y-4"
              >
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="Global" id="global" />
                  <Label htmlFor="global" className="text-base cursor-pointer">🌍 Global</Label>
                </div>
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="Regional" id="regional" />
                  <Label htmlFor="regional" className="text-base cursor-pointer">🌐 Regional</Label>
                </div>
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="Local only" id="local" />
                  <Label htmlFor="local" className="text-base cursor-pointer">📍 Local only</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Question 4 */}
            <div className="space-y-6 mb-10">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">⌛</span>
                <h3 className="text-xl font-semibold text-foreground">How many hours per week can you realistically commit?</h3>
              </div>
              <Select value={form.hoursPerWeek} onValueChange={(val) => handleChange('hoursPerWeek', val)}>
                <SelectTrigger className="h-12 rounded-xl border-border">
                  <SelectValue placeholder="Select your availability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="<10">{"<10 hrs (Part-time)"}</SelectItem>
                  <SelectItem value="10-20">10–20 hrs</SelectItem>
                  <SelectItem value="20-40">20–40 hrs</SelectItem>
                  <SelectItem value="40+">40+ hrs (All-in)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Question 5 */}
            <div className="space-y-6 mb-10">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">🎯</span>
                <h3 className="text-xl font-semibold text-foreground">Why are you here today?</h3>
              </div>
              <Select value={form.goal} onValueChange={(val) => handleChange('goal', val)}>
                <SelectTrigger className="h-12 rounded-xl border-border">
                  <SelectValue placeholder="Select your goal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="I have a business/idea and need a co-founder">I have a business/idea and need a co-founder</SelectItem>
                  <SelectItem value="I have skills and want to join a business">I have skills and want to join a business</SelectItem>
                  <SelectItem value="Just exploring options">Just exploring options</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Question 6 */}
            <div className="space-y-6 mb-10">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">💼</span>
                <h3 className="text-xl font-semibold text-foreground">Which industries/domains are you most passionate about?</h3>
              </div>
              <Textarea
                value={form.industries}
                onChange={(e) => handleChange('industries', e.target.value)}
                placeholder="e.g., ClimateTech, SaaS, HealthTech, FinTech..."
                rows={3}
                className="rounded-xl border-border resize-none"
              />
            </div>

            {/* Question 7 */}
            <div className="space-y-6 mb-10">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">🧩</span>
                <h3 className="text-xl font-semibold text-foreground">Which 2–3 skills are you looking for in a co-founder?</h3>
              </div>
              <Textarea
                value={form.skills}
                onChange={(e) => handleChange('skills', e.target.value)}
                placeholder="e.g., Technical/engineering, Product, Marketing/Sales, Design/UX, Finance, Leadership..."
                rows={3}
                className="rounded-xl border-border resize-none"
              />
            </div>

            {/* Question 8 */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">💬</span>
                <h3 className="text-xl font-semibold text-foreground">How much commitment do you expect from your co-founder?</h3>
              </div>
              <RadioGroup
                value={form.cofounderCommitment}
                onValueChange={(val) => handleChange('cofounderCommitment', val)}
                className="space-y-4"
              >
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="Full-time" id="fulltime" />
                  <Label htmlFor="fulltime" className="text-base cursor-pointer">Full-time</Label>
                </div>
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="Part-time okay" id="parttime" />
                  <Label htmlFor="parttime" className="text-base cursor-pointer">Part-time okay</Label>
                </div>
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="Flexible / milestone-based" id="flexible" />
                  <Label htmlFor="flexible" className="text-base cursor-pointer">Flexible / milestone-based</Label>
                </div>
              </RadioGroup>
            </div>
          </div>

          {/* Submit Button */}
          <div className="text-center pt-8">
            <Button 
              type="submit" 
              disabled={!isFormComplete() || isSubmitting}
              className="h-14 px-12 text-lg rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Complete Your Profile'}
            </Button>
            <p className="text-sm text-muted-foreground mt-4">
              💖 After you submit, you'll be taken to your personalized founder dashboard
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Questionnaire;