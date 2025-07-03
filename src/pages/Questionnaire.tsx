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
      'co-founder': [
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
    
    if (!user) {
      toast({
        title: "Authentication Error",
        description: "Please log in to continue.",
        variant: "destructive",
      });
      return;
    }

    console.log('Starting submission with data:', {
      user_id: user.id,
      onboardingData,
      selectedRole,
      answers
    });

    setIsSubmitting(true);

    try {
      // Save all data to Supabase
      const { data, error } = await supabase
        .from('onboarding_data')
        .insert({
          user_id: user.id,
          full_name: onboardingData.fullName,
          email: onboardingData.email,
          phone_number: onboardingData.phoneNumber || null,
          role: selectedRole,
          questionnaire_answers: answers
        })
        .select();

      if (error) {
        console.error('Supabase error:', error);
        toast({
          title: "Error Saving Data",
          description: `There was an error saving your information: ${error.message}`,
          variant: "destructive",
        });
        return;
      }

      console.log('Data saved successfully:', data);

      toast({
        title: "Welcome aboard!",
        description: "Your information has been saved successfully.",
      });

      // Redirect based on role
      if (selectedRole === 'founder') {
        navigate('/founder/dashboard');
      } else {
        // For now, redirect other roles to a placeholder or main dashboard
        navigate('/dashboard');
      }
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

  if (!onboardingData || !selectedRole) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">
            FindMy<span className="text-blue-600">CoFounder</span>
          </h1>
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            Tell us more about yourself
          </h2>
          <p className="text-gray-600">
            Help us match you with the right opportunities as a {selectedRole}
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-12 w-full max-w-2xl mx-auto">
          <div className="flex items-center">
            <div className="flex items-center justify-center w-8 h-8 bg-green-500 text-white rounded-full text-sm font-semibold">
              ✓
            </div>
            <span className="ml-3 text-sm font-medium text-gray-600">Personal Info</span>
          </div>
          
          <div className="flex-1 h-px bg-blue-300 mx-4"></div>
          
          <div className="flex items-center">
            <div className="flex items-center justify-center w-8 h-8 bg-green-500 text-white rounded-full text-sm font-semibold">
              ✓
            </div>
            <span className="ml-3 text-sm font-medium text-gray-600">Role Selection</span>
          </div>
          
          <div className="flex-1 h-px bg-blue-300 mx-4"></div>
          
          <div className="flex items-center">
            <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full text-sm font-semibold">
              4
            </div>
            <span className="ml-3 text-sm font-medium text-gray-900">Questionnaire</span>
          </div>
        </div>

        {/* Questions Form */}
        <div className="bg-white rounded-2xl shadow-lg p-8 space-y-8">
          {questions.map((question, index) => (
            <div key={question.id} className="space-y-3">
              <Label className="text-lg font-medium text-gray-800">
                {index + 1}. {question.question}
              </Label>

              {question.type === 'text' && (
                <Input
                  placeholder={question.placeholder}
                  value={answers[question.id] as string || ''}
                  onChange={(e) => handleInputChange(question.id, e.target.value)}
                  className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              )}

              {question.type === 'select' && (
                <Select onValueChange={(value) => handleInputChange(question.id, value)}>
                  <SelectTrigger className="w-full p-4 border border-gray-300 rounded-lg">
                    <SelectValue placeholder="Select an option" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-gray-300 rounded-lg shadow-lg z-50">
                    {question.options?.map((option) => (
                      <SelectItem key={option} value={option} className="hover:bg-gray-100">
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {question.type === 'checkbox' && (
                <div className="space-y-3">
                  {question.options?.map((option) => (
                    <div key={option} className="flex items-center space-x-3">
                      <Checkbox
                        id={`${question.id}-${option}`}
                        checked={(answers[question.id] as string[] || []).includes(option)}
                        onCheckedChange={(checked) => 
                          handleCheckboxChange(question.id, option, checked as boolean)
                        }
                      />
                      <Label 
                        htmlFor={`${question.id}-${option}`}
                        className="text-gray-700 cursor-pointer"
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
          <div className="pt-8">
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Completing Profile...
                </div>
              ) : (
                'Complete Profile'
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Questionnaire;
