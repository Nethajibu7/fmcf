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
import { ModernQuestionCard } from '@/components/questionnaire/ModernQuestionCard';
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

  const getStepTitle = () => {
    switch (currentStep) {
      case 1:
        return selectedRole === 'investor' ? 'Investment Profile' : 'Company Information';
      case 2:
        return 'Personal Details';
      case 3:
        return selectedRole === 'investor' ? 'Investment Preferences' : 'Professional Background';
      case 4:
        return selectedRole === 'investor' ? 'Review & Submit' : 'Collaboration Goals';
      case 5:
        return 'Review & Submit';
      default:
        return 'Profile Setup';
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 1:
        return selectedRole === 'investor' 
          ? 'Tell us about your investment focus' 
          : 'Share details about your company or venture';
      case 2:
        return 'Help others get to know you better';
      case 3:
        return selectedRole === 'investor' 
          ? 'What types of investments interest you?' 
          : 'What value do you bring to partnerships?';
      case 4:
        return selectedRole === 'investor' 
          ? 'Review your information before submitting' 
          : 'What are you looking for in collaborators?';
      case 5:
        return 'Review your information before submitting';
      default:
        return 'Let\'s get started with your profile';
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return selectedRole === 'investor' 
          ? !!(answers.company_name && answers.investment_range && answers.location_city)
          : !!(answers.company_name && answers.industry && answers.location_city);
      case 2:
        return !!(answers.tagline && answers.bio);
      case 3:
        if (selectedRole === 'investor') {
          return !!(answers.sectors_of_interest?.length && answers.investment_stage_preference?.length);
        } else {
          return !!(answers.equity_expectations && answers.venture_status?.length);
        }
      case 4:
        if (selectedRole === 'investor') {
          return true; // Review step
        } else {
          return !!(answers.value_i_add?.length && answers.what_i_look_for?.length);
        }
      case 5:
        return true; // Review step
      default:
        return false;
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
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
          <div className="space-y-8">
            <div className="transform transition-all duration-300 hover:scale-[1.02]">
              <Label htmlFor="company_name" className="text-lg font-medium text-gray-700 mb-3 block">
                {selectedRole === 'investor' ? 'Company/Fund Name' : 'Company Name'}
              </Label>
              <Input
                id="company_name"
                value={answers.company_name || ''}
                onChange={(e) => handleInputChange('company_name', e.target.value)}
                placeholder={selectedRole === 'investor' ? 'Enter your company or fund name' : 'Enter your company name'}
                className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
              />
            </div>
            
            {selectedRole !== 'investor' && (
              <div className="transform transition-all duration-300 hover:scale-[1.02]">
                <Label htmlFor="industry" className="text-lg font-medium text-gray-700 mb-3 block">Industry</Label>
                <Input
                  id="industry"
                  value={answers.industry || ''}
                  onChange={(e) => handleInputChange('industry', e.target.value)}
                  placeholder="e.g., FinTech, HealthTech, E-commerce"
                  className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
                />
              </div>
            )}

            {selectedRole === 'investor' && (
              <div className="transform transition-all duration-300 hover:scale-[1.02]">
                <Label htmlFor="investment_range" className="text-lg font-medium text-gray-700 mb-3 block">Investment Range</Label>
                <Input
                  id="investment_range"
                  value={answers.investment_range || ''}
                  onChange={(e) => handleInputChange('investment_range', e.target.value)}
                  placeholder="e.g., $10K - $100K, $100K - $1M"
                  className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
                />
              </div>
            )}

            <div className="transform transition-all duration-300 hover:scale-[1.02]">
              <Label htmlFor="location_city" className="text-lg font-medium text-gray-700 mb-3 block">Location</Label>
              <Input
                id="location_city"
                value={answers.location_city || ''}
                onChange={(e) => handleInputChange('location_city', e.target.value)}
                placeholder="Enter your city"
                className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-8">
            <div className="transform transition-all duration-300 hover:scale-[1.02]">
              <Label htmlFor="tagline" className="text-lg font-medium text-gray-700 mb-3 block">Professional Tagline</Label>
              <Input
                id="tagline"
                value={answers.tagline || ''}
                onChange={(e) => handleInputChange('tagline', e.target.value)}
                placeholder="A brief description of what you do (max 100 characters)"
                maxLength={100}
                className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
              />
              <p className="text-sm text-gray-500 mt-2">{answers.tagline?.length || 0}/100 characters</p>
            </div>

            <div className="transform transition-all duration-300 hover:scale-[1.02]">
              <Label htmlFor="bio" className="text-lg font-medium text-gray-700 mb-3 block">Professional Bio</Label>
              <Textarea
                id="bio"
                value={answers.bio || ''}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                placeholder="Tell us about yourself, your background, and what drives you professionally..."
                rows={6}
                className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200 resize-none"
              />
              <p className="text-sm text-gray-500 mt-2">{answers.bio?.length || 0} characters</p>
            </div>
          </div>
        );

      case 3:
        if (selectedRole === 'investor') {
          return (
            <div className="space-y-8">
              <div className="transform transition-all duration-300 hover:scale-[1.02]">
                <Label htmlFor="sectors_of_interest" className="text-lg font-medium text-gray-700 mb-3 block">Sectors of Interest</Label>
                <Input
                  id="sectors_of_interest"
                  value={answers.sectors_of_interest?.join(', ') || ''}
                  onChange={(e) => handleArrayInputChange('sectors_of_interest', e.target.value)}
                  placeholder="e.g., FinTech, HealthTech, AI, SaaS (comma-separated)"
                  className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
                />
              </div>

              <div className="transform transition-all duration-300 hover:scale-[1.02]">
                <Label htmlFor="investment_stage_preference" className="text-lg font-medium text-gray-700 mb-3 block">Investment Stage Preference</Label>
                <Input
                  id="investment_stage_preference"
                  value={answers.investment_stage_preference?.join(', ') || ''}
                  onChange={(e) => handleArrayInputChange('investment_stage_preference', e.target.value)}
                  placeholder="e.g., Pre-seed, Seed, Series A (comma-separated)"
                  className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
                />
              </div>

              <div className="transform transition-all duration-300 hover:scale-[1.02]">
                <Label htmlFor="remote_preference" className="text-lg font-medium text-gray-700 mb-3 block">Remote Work Preference</Label>
                <Input
                  id="remote_preference"
                  value={answers.remote_preference || ''}
                  onChange={(e) => handleInputChange('remote_preference', e.target.value)}
                  placeholder="e.g., Remote, Hybrid, In-person"
                  className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
                />
              </div>
            </div>
          );
        } else {
          return (
            <div className="space-y-8">
              <div className="transform transition-all duration-300 hover:scale-[1.02]">
                <Label htmlFor="equity_expectations" className="text-lg font-medium text-gray-700 mb-3 block">Equity Expectations</Label>
                <Input
                  id="equity_expectations"
                  value={answers.equity_expectations || ''}
                  onChange={(e) => handleInputChange('equity_expectations', e.target.value)}
                  placeholder="e.g., 10-20%, Equal split, Negotiable"
                  className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
                />
              </div>

              <div className="transform transition-all duration-300 hover:scale-[1.02]">
                <Label htmlFor="venture_status" className="text-lg font-medium text-gray-700 mb-3 block">Venture Status</Label>
                <Input
                  id="venture_status"
                  value={answers.venture_status?.join(', ') || ''}
                  onChange={(e) => handleArrayInputChange('venture_status', e.target.value)}
                  placeholder="e.g., Idea stage, MVP, Revenue generating (comma-separated)"
                  className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
                />
              </div>
            </div>
          );
        }

      case 4:
        if (selectedRole === 'investor') {
          return (
            <div className="space-y-6 text-center">
              <h3 className="text-2xl font-semibold text-gray-900 mb-6">Review Your Investment Profile</h3>
              <div className="space-y-4 text-left bg-gray-50 p-6 rounded-xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Company/Fund</p>
                    <p className="text-lg text-gray-900">{answers.company_name || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Investment Range</p>
                    <p className="text-lg text-gray-900">{answers.investment_range || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Location</p>
                    <p className="text-lg text-gray-900">{answers.location_city || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Work Preference</p>
                    <p className="text-lg text-gray-900">{answers.remote_preference || 'Not specified'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Tagline</p>
                  <p className="text-lg text-gray-900">{answers.tagline || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Sectors of Interest</p>
                  <p className="text-lg text-gray-900">{answers.sectors_of_interest?.join(', ') || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Investment Stages</p>
                  <p className="text-lg text-gray-900">{answers.investment_stage_preference?.join(', ') || 'Not specified'}</p>
                </div>
              </div>
            </div>
          );
        } else {
          return (
            <div className="space-y-8">
              <div className="transform transition-all duration-300 hover:scale-[1.02]">
                <Label htmlFor="value_i_add" className="text-lg font-medium text-gray-700 mb-3 block">Value I Add</Label>
                <Input
                  id="value_i_add"
                  value={answers.value_i_add?.join(', ') || ''}
                  onChange={(e) => handleArrayInputChange('value_i_add', e.target.value)}
                  placeholder="e.g., Technical expertise, Marketing, Sales (comma-separated)"
                  className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
                />
              </div>

              <div className="transform transition-all duration-300 hover:scale-[1.02]">
                <Label htmlFor="what_i_look_for" className="text-lg font-medium text-gray-700 mb-3 block">What I Look For</Label>
                <Input
                  id="what_i_look_for"
                  value={answers.what_i_look_for?.join(', ') || ''}
                  onChange={(e) => handleArrayInputChange('what_i_look_for', e.target.value)}
                  placeholder="e.g., Technical co-founder, Business development, Funding (comma-separated)"
                  className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
                />
              </div>

              <div className="transform transition-all duration-300 hover:scale-[1.02]">
                <Label htmlFor="remote_preference" className="text-lg font-medium text-gray-700 mb-3 block">Remote Work Preference</Label>
                <Input
                  id="remote_preference"
                  value={answers.remote_preference || ''}
                  onChange={(e) => handleInputChange('remote_preference', e.target.value)}
                  placeholder="e.g., Remote, Hybrid, In-person"
                  className="w-full p-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-all duration-200"
                />
              </div>
            </div>
          );
        }

      case 5:
        return (
          <div className="space-y-6 text-center">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6">Review Your Profile</h3>
            <div className="space-y-4 text-left bg-gray-50 p-6 rounded-xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Company</p>
                  <p className="text-lg text-gray-900">{answers.company_name || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Industry</p>
                  <p className="text-lg text-gray-900">{answers.industry || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Location</p>
                  <p className="text-lg text-gray-900">{answers.location_city || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Equity Expectations</p>
                  <p className="text-lg text-gray-900">{answers.equity_expectations || 'Not specified'}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Tagline</p>
                <p className="text-lg text-gray-900">{answers.tagline || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Venture Status</p>
                <p className="text-lg text-gray-900">{answers.venture_status?.join(', ') || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Value I Add</p>
                <p className="text-lg text-gray-900">{answers.value_i_add?.join(', ') || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">What I Look For</p>
                <p className="text-lg text-gray-900">{answers.what_i_look_for?.join(', ') || 'Not specified'}</p>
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
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading questionnaire...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-indigo-400/20 to-pink-400/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            {getRoleIcon()}
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 ml-3 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {getRoleTitle()} Profile
            </h1>
          </div>
          <p className="text-gray-600 text-xl max-w-2xl mx-auto">
            Let's create your professional profile to connect you with the right opportunities
          </p>
        </div>

        {/* Modern Question Card */}
        <ModernQuestionCard
          title={getStepTitle()}
          description={getStepDescription()}
          currentStep={currentStep}
          totalSteps={getTotalSteps()}
          onNext={nextStep}
          onPrev={prevStep}
          onSubmit={handleSubmit}
          isLastStep={currentStep === getTotalSteps()}
          canProceed={isStepValid()}
          isSubmitting={isSubmitting}
          className="animate-fade-in"
        >
          {renderStep()}
        </ModernQuestionCard>

        {/* Error Display */}
        {error && (
          <div className="mt-8 max-w-2xl w-full animate-fade-in">
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-red-600 text-center">{error}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Questionnaire;
