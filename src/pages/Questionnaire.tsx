import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Building, Users, TrendingUp, ArrowLeft, ArrowRight } from 'lucide-react';
import type { Json } from '@/integrations/supabase/types';

interface QuestionnaireAnswers {
  [key: string]: Json;
  company_name?: string;
  industry?: string;
  location_city?: string;
  tagline?: string;
  bio?: string;
  equity_expectations?: string;
  venture_status?: string[];
  value_i_add?: string[];
  what_i_look_for?: string[];
  portfolio_highlights?: Json;
  remote_preference?: string;
  investment_range?: string;
  sectors_of_interest?: string[];
  investment_stage_preference?: string[];
}

export const Questionnaire: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [currentStep, setCurrentStep] = useState(1);
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Get role from navigation state or onboarding data
  useEffect(() => {
    const getRoleFromState = async () => {
      // First check if role was passed via navigation state
      if (location.state?.selectedRole) {
        setSelectedRole(location.state.selectedRole);
        return;
      }

      // Otherwise, get from onboarding data
      if (user) {
        const { data } = await supabase
          .from('onboarding_data')
          .select('role')
          .eq('user_id', user.id)
          .maybeSingle();
        
        if (data?.role) {
          setSelectedRole(data.role);
        } else {
          // If no role found, redirect to role selection
          navigate('/role-selection');
        }
      }
    };

    getRoleFromState();
  }, [user, location.state, navigate]);

  const handleInputChange = (field: keyof QuestionnaireAnswers, value: any) => {
    setAnswers(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleArrayInputChange = (field: keyof QuestionnaireAnswers, value: string) => {
    const items = value.split(',').map(item => item.trim()).filter(item => item);
    setAnswers(prev => ({
      ...prev,
      [field]: items
    }));
  };

  const nextStep = () => {
    setCurrentStep(prev => Math.min(prev + 1, getTotalSteps()));
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const getTotalSteps = () => {
    return selectedRole === 'investor' ? 4 : 5;
  };

  const getRoleIcon = () => {
    switch (selectedRole) {
      case 'founder':
        return <Building className="h-6 w-6" />;
      case 'cofounder':
        return <Users className="h-6 w-6" />;
      case 'investor':
        return <TrendingUp className="h-6 w-6" />;
      default:
        return null;
    }
  };

  const getRoleTitle = () => {
    switch (selectedRole) {
      case 'founder':
        return 'Founder';
      case 'cofounder':
        return 'Co-Founder';
      case 'investor':
        return 'Investor';
      default:
        return '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedRole) return;

    setIsSubmitting(true);
    setError('');

    try {
      console.log('Starting questionnaire submission...', { selectedRole, answers });

      // Get current onboarding data
      const { data: onboardingData } = await supabase
        .from('onboarding_data')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      const roleTableMap = {
        founder: 'founders',
        cofounder: 'cofounders',
        investor: 'investors'
      };

      const tableName = roleTableMap[selectedRole as keyof typeof roleTableMap];
      if (!tableName) throw new Error('Invalid role selected');

      // Prepare role-specific data with proper validation
      const baseData = {
        user_id: user.id,
        full_name: onboardingData?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || '',
        email: onboardingData?.email || user.email || '',
        phone_number: onboardingData?.phone_number || '',
        country_code: onboardingData?.country_code || '+1',
        updated_at: new Date().toISOString()
      };

      // Add role-specific fields based on answers
      let roleSpecificData: any = {};

      if (selectedRole === 'founder' || selectedRole === 'cofounder') {
        roleSpecificData = {
          company_name: answers.company_name || '',
          industry: answers.industry || '',
          location_city: answers.location_city || '',
          tagline: answers.tagline || '',
          bio: answers.bio || '',
          equity_expectations: answers.equity_expectations || '',
          venture_status: answers.venture_status || [],
          value_i_add: answers.value_i_add || [],
          what_i_look_for: answers.what_i_look_for || [],
          portfolio_highlights: answers.portfolio_highlights || {},
          remote_preference: answers.remote_preference || ''
        };
      } else if (selectedRole === 'investor') {
        roleSpecificData = {
          company_name: answers.company_name || '',
          investment_range: answers.investment_range || '',
          location_city: answers.location_city || '',
          tagline: answers.tagline || '',
          bio: answers.bio || '',
          sectors_of_interest: answers.sectors_of_interest || [],
          investment_stage_preference: answers.investment_stage_preference || [],
          portfolio_highlights: answers.portfolio_highlights || {},
          remote_preference: answers.remote_preference || ''
        };
      }

      // Insert/upsert into the role-specific table using direct table names
      let roleError;
      const completeData = { ...baseData, ...roleSpecificData };

      if (selectedRole === 'founder') {
        // Check if user already exists in founders table
        const { data: existingFounder } = await supabase
          .from('founders')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();

        if (existingFounder) {
          // Update existing record
          const { error } = await supabase
            .from('founders')
            .update(roleSpecificData)
            .eq('user_id', user.id);
          roleError = error;
        } else {
          // Insert new record
          const { error } = await supabase
            .from('founders')
            .insert(completeData);
          roleError = error;
        }
      } else if (selectedRole === 'cofounder') {
        // Check if user already exists in cofounders table
        const { data: existingCofounder } = await supabase
          .from('cofounders')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();

        if (existingCofounder) {
          // Update existing record
          const { error } = await supabase
            .from('cofounders')
            .update(roleSpecificData)
            .eq('user_id', user.id);
          roleError = error;
        } else {
          // Insert new record
          const { error } = await supabase
            .from('cofounders')
            .insert(completeData);
          roleError = error;
        }
      } else if (selectedRole === 'investor') {
        // Check if user already exists in investors table
        const { data: existingInvestor } = await supabase
          .from('investors')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();

        if (existingInvestor) {
          // Update existing record
          const { error } = await supabase
            .from('investors')
            .update(roleSpecificData)
            .eq('user_id', user.id);
          roleError = error;
        } else {
          // Insert new record
          const { error } = await supabase
            .from('investors')
            .insert(completeData);
          roleError = error;
        }
      }

      if (roleError) {
        console.error('Role-specific table error:', roleError);
        throw roleError;
      }

      // Also keep the onboarding_data table for backward compatibility and role tracking
      const onboardingUpsertData = {
        user_id: user.id,
        full_name: baseData.full_name,
        email: baseData.email,
        phone_number: baseData.phone_number,
        country_code: baseData.country_code,
        role: selectedRole,
        questionnaire_answers: answers as Json,
        updated_at: new Date().toISOString()
      };

      const { error: onboardingError } = await supabase
        .from('onboarding_data')
        .upsert(onboardingUpsertData);

      if (onboardingError) {
        console.error('Onboarding data error:', onboardingError);
        throw onboardingError;
      }

      console.log('Questionnaire submitted successfully');
      
      toast({
        title: "Success!",
        description: "Your profile has been updated successfully.",
      });

      // Navigate to appropriate dashboard
      const dashboardMap = {
        founder: '/founder/dashboard',
        cofounder: '/cofounder/dashboard',
        investor: '/investor/dashboard'
      };
      
      navigate(dashboardMap[selectedRole as keyof typeof dashboardMap]);

    } catch (error: any) {
      console.error('Full error submitting questionnaire:', error);
      setError(error.message || 'Failed to submit questionnaire');
      toast({
        title: "Error",
        description: error.message || "Failed to submit questionnaire. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="company_name">
                {selectedRole === 'investor' ? 'Company/Fund Name' : 'Company Name'}
              </Label>
              <Input
                id="company_name"
                value={answers.company_name || ''}
                onChange={(e) => handleInputChange('company_name', e.target.value)}
                placeholder={selectedRole === 'investor' ? 'Enter your company or fund name' : 'Enter your company name'}
              />
            </div>
            
            {selectedRole !== 'investor' && (
              <div>
                <Label htmlFor="industry">Industry</Label>
                <Input
                  id="industry"
                  value={answers.industry || ''}
                  onChange={(e) => handleInputChange('industry', e.target.value)}
                  placeholder="e.g., FinTech, HealthTech, E-commerce"
                />
              </div>
            )}

            {selectedRole === 'investor' && (
              <div>
                <Label htmlFor="investment_range">Investment Range</Label>
                <Input
                  id="investment_range"
                  value={answers.investment_range || ''}
                  onChange={(e) => handleInputChange('investment_range', e.target.value)}
                  placeholder="e.g., $10K - $100K, $100K - $1M"
                />
              </div>
            )}

            <div>
              <Label htmlFor="location_city">Location</Label>
              <Input
                id="location_city"
                value={answers.location_city || ''}
                onChange={(e) => handleInputChange('location_city', e.target.value)}
                placeholder="Enter your city"
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="tagline">Tagline</Label>
              <Input
                id="tagline"
                value={answers.tagline || ''}
                onChange={(e) => handleInputChange('tagline', e.target.value)}
                placeholder="A brief description of what you do"
                maxLength={100}
              />
            </div>

            <div>
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={answers.bio || ''}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                placeholder="Tell us about yourself and your background"
                rows={4}
              />
            </div>
          </div>
        );

      case 3:
        if (selectedRole === 'investor') {
          return (
            <div className="space-y-6">
              <div>
                <Label htmlFor="sectors_of_interest">Sectors of Interest</Label>
                <Input
                  id="sectors_of_interest"
                  value={answers.sectors_of_interest?.join(', ') || ''}
                  onChange={(e) => handleArrayInputChange('sectors_of_interest', e.target.value)}
                  placeholder="e.g., FinTech, HealthTech, AI, SaaS (comma-separated)"
                />
              </div>

              <div>
                <Label htmlFor="investment_stage_preference">Investment Stage Preference</Label>
                <Input
                  id="investment_stage_preference"
                  value={answers.investment_stage_preference?.join(', ') || ''}
                  onChange={(e) => handleArrayInputChange('investment_stage_preference', e.target.value)}
                  placeholder="e.g., Pre-seed, Seed, Series A (comma-separated)"
                />
              </div>

              <div>
                <Label htmlFor="remote_preference">Remote Work Preference</Label>
                <Input
                  id="remote_preference"
                  value={answers.remote_preference || ''}
                  onChange={(e) => handleInputChange('remote_preference', e.target.value)}
                  placeholder="e.g., Remote, Hybrid, In-person"
                />
              </div>
            </div>
          );
        } else {
          return (
            <div className="space-y-6">
              <div>
                <Label htmlFor="equity_expectations">Equity Expectations</Label>
                <Input
                  id="equity_expectations"
                  value={answers.equity_expectations || ''}
                  onChange={(e) => handleInputChange('equity_expectations', e.target.value)}
                  placeholder="e.g., 10-20%, Equal split, Negotiable"
                />
              </div>

              <div>
                <Label htmlFor="venture_status">Venture Status</Label>
                <Input
                  id="venture_status"
                  value={answers.venture_status?.join(', ') || ''}
                  onChange={(e) => handleArrayInputChange('venture_status', e.target.value)}
                  placeholder="e.g., Idea stage, MVP, Revenue generating (comma-separated)"
                />
              </div>
            </div>
          );
        }

      case 4:
        if (selectedRole === 'investor') {
          return (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-4">Review Your Information</h3>
                <div className="space-y-2 text-left">
                  <p><strong>Company/Fund:</strong> {answers.company_name}</p>
                  <p><strong>Investment Range:</strong> {answers.investment_range}</p>
                  <p><strong>Location:</strong> {answers.location_city}</p>
                  <p><strong>Tagline:</strong> {answers.tagline}</p>
                  <p><strong>Sectors:</strong> {answers.sectors_of_interest?.join(', ')}</p>
                  <p><strong>Investment Stages:</strong> {answers.investment_stage_preference?.join(', ')}</p>
                </div>
              </div>
            </div>
          );
        } else {
          return (
            <div className="space-y-6">
              <div>
                <Label htmlFor="value_i_add">Value I Add</Label>
                <Input
                  id="value_i_add"
                  value={answers.value_i_add?.join(', ') || ''}
                  onChange={(e) => handleArrayInputChange('value_i_add', e.target.value)}
                  placeholder="e.g., Technical expertise, Marketing, Sales (comma-separated)"
                />
              </div>

              <div>
                <Label htmlFor="what_i_look_for">What I Look For</Label>
                <Input
                  id="what_i_look_for"
                  value={answers.what_i_look_for?.join(', ') || ''}
                  onChange={(e) => handleArrayInputChange('what_i_look_for', e.target.value)}
                  placeholder="e.g., Technical co-founder, Business development, Funding (comma-separated)"
                />
              </div>

              <div>
                <Label htmlFor="remote_preference">Remote Work Preference</Label>
                <Input
                  id="remote_preference"
                  value={answers.remote_preference || ''}
                  onChange={(e) => handleInputChange('remote_preference', e.target.value)}
                  placeholder="e.g., Remote, Hybrid, In-person"
                />
              </div>
            </div>
          );
        }

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-4">Review Your Information</h3>
              <div className="space-y-2 text-left">
                <p><strong>Company:</strong> {answers.company_name}</p>
                <p><strong>Industry:</strong> {answers.industry}</p>
                <p><strong>Location:</strong> {answers.location_city}</p>
                <p><strong>Tagline:</strong> {answers.tagline}</p>
                <p><strong>Equity Expectations:</strong> {answers.equity_expectations}</p>
                <p><strong>Venture Status:</strong> {answers.venture_status?.join(', ')}</p>
                <p><strong>Value I Add:</strong> {answers.value_i_add?.join(', ')}</p>
                <p><strong>What I Look For:</strong> {answers.what_i_look_for?.join(', ')}</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!selectedRole) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            {getRoleIcon()}
            <Badge variant="secondary" className="text-sm">
              {getRoleTitle()}
            </Badge>
          </div>
          <CardTitle className="text-2xl font-bold">
            Complete Your Profile
          </CardTitle>
          <CardDescription>
            Step {currentStep} of {getTotalSteps()} - Help us understand your background and goals
          </CardDescription>
          
          {/* Progress bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / getTotalSteps()) * 100}%` }}
            ></div>
          </div>
        </CardHeader>

        <CardContent>
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {renderStep()}

            <div className="flex justify-between mt-8">
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous</span>
              </Button>

              {currentStep < getTotalSteps() ? (
                <Button
                  type="button"
                  onClick={nextStep}
                  className="flex items-center space-x-2"
                >
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center space-x-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>Complete Profile</span>
                  )}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Questionnaire;
