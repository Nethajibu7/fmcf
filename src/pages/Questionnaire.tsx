import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Check, CheckCircle } from 'lucide-react';

interface LocationState {
  onboardingData?: {
    fullName: string;
    email: string;
    phoneNumber: string;
  };
  selectedRole?: string;
}

interface QuestionnaireAnswers {
  [key: string]: string | string[];
}

const Questionnaire: React.FC = () => {
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const state = location.state as LocationState;
  const { onboardingData, selectedRole } = state || {};

  // Redirect if missing data
  React.useEffect(() => {
    if (!onboardingData || !selectedRole) {
      toast({
        title: "Missing Information",
        description: "Please complete the previous steps first.",
        variant: "destructive",
      });
      navigate('/onboarding');
    }
  }, [onboardingData, selectedRole, navigate, toast]);

  // Dynamic questions based on role
  const getQuestionsForRole = (role: string) => {
    const baseQuestions = [
      {
        id: 'experience',
        type: 'text',
        question: 'Tell us about your professional experience',
        placeholder: 'Describe your background and expertise...'
      },
      {
        id: 'motivation',
        type: 'text',
        question: 'What motivates you in your career?',
        placeholder: 'Share what drives you professionally...'
      },
      {
        id: 'skills',
        type: 'checkbox',
        question: 'What are your key skills?',
        options: ['Leadership', 'Marketing', 'Technology', 'Finance', 'Operations', 'Sales']
      },
      {
        id: 'industry',
        type: 'select',
        question: 'Which industry interests you most?',
        options: ['Technology', 'Healthcare', 'Finance', 'Education', 'E-commerce', 'Other']
      },
      {
        id: 'company_size',
        type: 'select',
        question: 'What company size do you prefer?',
        options: ['Startup (1-10 employees)', 'Small (11-50 employees)', 'Medium (51-200 employees)', 'Large (200+ employees)']
      }
    ];

    const roleSpecificQuestions = {
      founder: [
        {
          id: 'business_idea',
          type: 'text',
          question: 'Describe your business idea or vision',
          placeholder: 'Tell us about your startup concept...'
        },
        {
          id: 'funding_stage',
          type: 'select',
          question: 'What stage is your funding at?',
          options: ['Pre-seed', 'Seed', 'Series A', 'Series B+', 'Not seeking funding']
        },
        {
          id: 'team_needs',
          type: 'checkbox',
          question: 'What type of co-founders are you looking for?',
          options: ['Technical Co-founder', 'Business Co-founder', 'Marketing Expert', 'Sales Expert', 'Operations Expert']
        },
        {
          id: 'timeline',
          type: 'select',
          question: 'When do you want to launch?',
          options: ['Within 3 months', '3-6 months', '6-12 months', 'More than a year']
        },
        {
          id: 'challenges',
          type: 'text',
          question: 'What are your biggest challenges as a founder?',
          placeholder: 'Share the obstacles you face...'
        }
      ],
      'cofounder': [
        {
          id: 'role_preference',
          type: 'select',
          question: 'What type of co-founder role interests you?',
          options: ['Technical Co-founder', 'Business Co-founder', 'Marketing Co-founder', 'Operations Co-founder']
        },
        {
          id: 'commitment_level',
          type: 'select',
          question: 'What\'s your availability?',
          options: ['Full-time commitment', 'Part-time (20+ hours/week)', 'Part-time (10-20 hours/week)', 'Consulting basis']
        },
        {
          id: 'equity_expectations',
          type: 'select',
          question: 'What are your equity expectations?',
          options: ['10-20%', '20-30%', '30-40%', '40%+', 'Negotiable']
        },
        {
          id: 'startup_stage',
          type: 'checkbox',
          question: 'What startup stages interest you?',
          options: ['Idea stage', 'MVP development', 'Pre-revenue', 'Revenue generating', 'Scaling phase']
        },
        {
          id: 'value_proposition',
          type: 'text',
          question: 'What unique value do you bring as a co-founder?',
          placeholder: 'Describe your unique contribution...'
        }
      ],
      investor: [
        {
          id: 'investment_range',
          type: 'select',
          question: 'What\'s your typical investment range?',
          options: ['$1K - $10K', '$10K - $50K', '$50K - $100K', '$100K - $500K', '$500K+']
        },
        {
          id: 'investment_stage',
          type: 'checkbox',
          question: 'Which investment stages do you prefer?',
          options: ['Pre-seed', 'Seed', 'Series A', 'Series B', 'Growth stage']
        },
        {
          id: 'involvement_level',
          type: 'select',
          question: 'How involved do you want to be?',
          options: ['Passive investor', 'Advisor/Mentor', 'Board member', 'Active participant']
        },
        {
          id: 'investment_criteria',
          type: 'checkbox',
          question: 'What are your key investment criteria?',
          options: ['Strong team', 'Market size', 'Product-market fit', 'Revenue traction', 'Scalability', 'Exit potential']
        },
        {
          id: 'portfolio_focus',
          type: 'text',
          question: 'What\'s your investment philosophy or focus?',
          placeholder: 'Describe your investment approach...'
        }
      ]
    };

    return [...baseQuestions, ...(roleSpecificQuestions[role as keyof typeof roleSpecificQuestions] || [])];
  };

  const questions = selectedRole ? getQuestionsForRole(selectedRole) : [];

  const handleInputChange = (questionId: string, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleCheckboxChange = (questionId: string, option: string, checked: boolean) => {
    setAnswers(prev => {
      const currentAnswers = prev[questionId] as string[] || [];
      if (checked) {
        return {
          ...prev,
          [questionId]: [...currentAnswers, option]
        };
      } else {
        return {
          ...prev,
          [questionId]: currentAnswers.filter(item => item !== option)
        };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!user) throw new Error('No user found');

      // Determine the correct table and data structure based on role
      const roleTableMap = {
        'founder': 'founders',
        'cofounder': 'cofounders', 
        'investor': 'investors'
      };

      const tableName = roleTableMap[selectedRole as keyof typeof roleTableMap];
      if (!tableName) throw new Error('Invalid role selected');

      // Prepare role-specific data with proper validation
      const baseData = {
        user_id: user.id,
        full_name: onboardingData?.fullName || user.user_metadata?.full_name || user.email?.split('@')[0] || '',
        email: onboardingData?.email || user.email || '',
        phone_number: onboardingData?.phoneNumber || '',
        updated_at: new Date().toISOString()
      };

      // Add role-specific fields based on questionnaire answers
      let roleSpecificData = {};
      
      if (selectedRole === 'founder') {
        roleSpecificData = {
          company_name: answers.business_idea ? String(answers.business_idea).substring(0, 100) : null,
          industry: answers.industry as string || null,
          tagline: answers.motivation ? String(answers.motivation).substring(0, 200) : null,
          bio: answers.experience as string || null,
          equity_expectations: answers.funding_stage as string || null,
          venture_status: answers.team_needs as string[] || null,
          value_i_add: answers.skills as string[] || null,
          what_i_look_for: answers.team_needs as string[] || null,
        };
      } else if (selectedRole === 'cofounder') {
        roleSpecificData = {
          industry: answers.industry as string || null,
          tagline: answers.role_preference as string || null,
          bio: answers.value_proposition as string || null,
          equity_expectations: answers.equity_expectations as string || null,
          venture_status: answers.startup_stage as string[] || null,
          value_i_add: answers.skills as string[] || null,
          what_i_look_for: answers.startup_stage as string[] || null,
        };
      } else if (selectedRole === 'investor') {
        roleSpecificData = {
          investment_range: answers.investment_range as string || null,
          tagline: answers.involvement_level as string || null,
          bio: answers.portfolio_focus as string || null,
          sectors_of_interest: answers.industry ? [answers.industry as string] : null,
          investment_stage_preference: answers.investment_stage as string[] || null,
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
      const { error: onboardingError } = await supabase
        .from('onboarding_data')
        .upsert({
          user_id: user.id,
          full_name: onboardingData?.fullName || '',
          email: onboardingData?.email || user.email || '',
          phone_number: onboardingData?.phoneNumber || '',
          role: selectedRole,
          questionnaire_answers: answers,
          updated_at: new Date().toISOString()
        });

      if (onboardingError) throw onboardingError;

      // Show success animation
      setShowSuccess(true);
      
      toast({
        title: "Profile completed successfully!",
        description: "Welcome to FindMyCoFounder!",
      });

      // Wait for success animation, then redirect
      setTimeout(() => {
        // Route based on user role
        if (selectedRole === 'founder') {
          navigate('/founder/dashboard');
        } else if (selectedRole === 'cofounder') {
          navigate('/cofounder/dashboard');
        } else if (selectedRole === 'investor') {
          navigate('/investor/dashboard');
        } else {
          navigate('/dashboard'); // fallback for other roles
        }
      }, 2000);

    } catch (error) {
      console.error('Error submitting questionnaire:', error);
      toast({
        title: "Error submitting questionnaire",
        description: "Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  if (!onboardingData || !selectedRole) {
    return null;
  }

  // Success screen
  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50/30 flex items-center justify-center px-4">
        <div className="text-center animate-fade-in">
          <div className="mb-8">
            <CheckCircle className="w-24 h-24 text-green-500 mx-auto animate-scale-in" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Profile Complete!
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Welcome to FindMyCoFounder...
          </p>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
         <div className="text-center mb-12">
          <img 
            src="/lovable-uploads/4a5c467a-9b5a-4ece-bba5-fcfefb5c6486.png"
            alt="FindMyCoFounder Logo"
            className="h-8 md:h-10 w-auto mx-auto object-contain"
          />
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-12 w-full max-w-3xl mx-auto">
          <div className="flex items-center">
            <div className="flex items-center justify-center w-10 h-10 bg-green-500 text-white rounded-full text-sm font-semibold shadow-lg">
              <Check className="w-5 h-5" />
            </div>
            <span className="ml-3 text-sm font-medium text-gray-600">Personal Info</span>
          </div>
          
          <div className="flex-1 h-px bg-gradient-to-r from-green-400 to-blue-400 mx-4"></div>
          
          <div className="flex items-center">
            <div className="flex items-center justify-center w-10 h-10 bg-green-500 text-white rounded-full text-sm font-semibold shadow-lg">
              <Check className="w-5 h-5" />
            </div>
            <span className="ml-3 text-sm font-medium text-gray-600">Role Selection</span>
          </div>
          
          <div className="flex-1 h-px bg-gradient-to-r from-green-400 to-blue-400 mx-4"></div>
          
          <div className="flex items-center">
            <div className="flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full text-sm font-semibold shadow-lg animate-pulse">
              4
            </div>
            <span className="ml-3 text-sm font-medium text-blue-600 font-semibold">Answer Questions</span>
          </div>
          
          <div className="flex-1 h-px bg-gray-300 mx-4"></div>
          
          <div className="flex items-center">
            <div className="flex items-center justify-center w-10 h-10 bg-gray-300 text-gray-500 rounded-full text-sm font-semibold">
              5
            </div>
            <span className="ml-3 text-sm font-medium text-gray-500"></span>
          </div>
        </div>

        {/* Questions Form */}
        <div className="bg-white rounded-3xl shadow-xl p-8 space-y-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {questions.map((question, index) => (
              <div key={question.id} className="space-y-4">
                <Label className="text-lg font-semibold text-gray-800 block">
                  {index + 1}. {question.question}
                </Label>

                {question.type === 'text' && (
                  <Input
                    placeholder={question.placeholder}
                    value={answers[question.id] as string || ''}
                    onChange={(e) => handleInputChange(question.id, e.target.value)}
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    required
                  />
                )}

                {question.type === 'select' && (
                  <Select onValueChange={(value) => handleInputChange(question.id, value)} required>
                    <SelectTrigger className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500">
                      <SelectValue placeholder="Select an option" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-gray-300 rounded-xl shadow-lg z-50">
                      {question.options?.map((option) => (
                        <SelectItem key={option} value={option} className="hover:bg-gray-100 p-3">
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {question.type === 'checkbox' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {question.options?.map((option) => (
                      <div key={option} className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-all">
                        <Checkbox
                          id={`${question.id}-${option}`}
                          checked={(answers[question.id] as string[] || []).includes(option)}
                          onCheckedChange={(checked) => 
                            handleCheckboxChange(question.id, option, checked as boolean)
                          }
                          className="rounded-md"
                        />
                        <Label 
                          htmlFor={`${question.id}-${option}`}
                          className="text-gray-700 cursor-pointer flex-1"
                        >
                          {option}
                        </Label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Submit Button */}
            <div className="pt-4">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-16 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-lg rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                    Completing Profile...
                  </div>
                ) : (
                  <>
                    Complete Profile
                    <Check className="ml-2 w-5 h-5" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Questionnaire;
