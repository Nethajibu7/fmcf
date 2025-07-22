import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { DynamicQuestionRenderer, Question } from '@/components/questionnaire/DynamicQuestionRenderer';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, ArrowRight, Building, Users, TrendingUp, Sparkles, Check } from 'lucide-react';

type UserRole = 'founder' | 'cofounder' | 'investor';

const DynamicQuestionnaire: React.FC = () => {
  const { role } = useParams<{ role: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validRoles: UserRole[] = ['founder', 'cofounder', 'investor'];
  const currentRole = role as UserRole;
  
  if (!validRoles.includes(currentRole)) {
    navigate('/role-selection-questionnaire');
    return null;
  }

  useEffect(() => {
    const loadQuestions = async () => {
      if (!user) {
        navigate('/auth');
        return;
      }

      setIsLoading(true);
      try {
        // Role-specific questions
        const getQuestionsForRole = (role: UserRole): Question[] => {
          if (role === 'founder') {
            return [
              {
                id: '1',
                question_text: "What's your Full Name and Preferred Pronouns?",
                question_type: 'text',
                question_category: 'personal',
                options: null,
                is_required: true,
                order_sequence: 1
              },
              {
                id: '2',
                question_text: 'Where are you currently based?\n(City, Country)',
                question_type: 'text',
                question_category: 'personal',
                options: null,
                is_required: true,
                order_sequence: 2
              },
              {
                id: '3',
                question_text: 'Are you open to working across different time zones?',
                question_type: 'multiple_choice',
                question_category: 'collaboration',
                options: { options: ['🌍 Global', '🌐 Regional', '📍 Local only'] },
                is_required: true,
                order_sequence: 3
              },
              {
                id: '4',
                question_text: 'How many hours per week can you realistically commit?',
                question_type: 'select',
                question_category: 'collaboration',
                options: { options: ['<10 hrs (Part-time)', '10–20 hrs', '20–40 hrs', '40+ hrs (All-in)'] },
                is_required: true,
                order_sequence: 4
              },
              {
                id: '5',
                question_text: 'Why are you here today?',
                question_type: 'select',
                question_category: 'vision',
                options: { options: ['I have a business/idea and need a co-founder', 'I have skills and want to join a business', 'Just exploring options'] },
                is_required: true,
                order_sequence: 5
              },
              {
                id: '6',
                question_text: 'Which industries/domains are you most passionate about?',
                question_type: 'textarea',
                question_category: 'vision',
                options: null,
                is_required: true,
                order_sequence: 6
              },
              {
                id: '7',
                question_text: 'Which 2–3 skills are you looking for in a co-founder?',
                question_type: 'checkbox_multiple',
                question_category: 'team',
                options: { options: ['Technical/engineering', 'Product', 'Marketing/Sales', 'Design/UX', 'Finance', 'Leadership', 'Industry expertise'] },
                is_required: true,
                order_sequence: 7
              },
              {
                id: '8',
                question_text: 'How much commitment do you expect from your co-founder?',
                question_type: 'multiple_choice',
                question_category: 'team',
                options: { options: ['Full-time', 'Part-time okay', 'Flexible / milestone-based'] },
                is_required: true,
                order_sequence: 8
              }
            ];
          }
          
          // Default questions for other roles
          return [
            {
              id: '1',
              question_text: `What drives your passion for being a ${role}?`,
              question_type: 'textarea',
              question_category: 'motivation',
              options: null,
              is_required: true,
              order_sequence: 1
            },
            {
              id: '2',
              question_text: 'What industry interests you most?',
              question_type: 'multiple_choice',
              question_category: 'focus',
              options: { options: ['Technology', 'Healthcare', 'Finance', 'Education', 'Other'] },
              is_required: true,
              order_sequence: 2
            }
          ];
        };
        
        const mockQuestions = getQuestionsForRole(currentRole);
        
        setQuestions(mockQuestions);
      } catch (error: any) {
        console.error('Error loading questions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadQuestions();
  }, [currentRole, user, navigate]);

  const getRoleInfo = () => {
    const roleConfig = {
      founder: {
        title: 'Let\'s Get to Know You',
        subtitle: 'Founder Questionnaire',
        icon: <Building className="h-6 w-6" />,
        color: 'from-purple-500 to-indigo-600',
        description: 'We\'re excited to help you find the perfect match for your vision. This quick questionnaire has just 8 simple questions, and it\'s the first step toward your founder dashboard.'
      },
      cofounder: {
        title: 'Co-Founder', 
        subtitle: 'Collaborative Builder',
        icon: <Users className="h-6 w-6" />,
        color: 'from-blue-500 to-cyan-600',
        description: 'Tell us about your skills and collaboration style'
      },
      investor: {
        title: 'Investor',
        subtitle: 'Strategic Capital Partner', 
        icon: <TrendingUp className="h-6 w-6" />,
        color: 'from-emerald-500 to-teal-600',
        description: 'Help us understand your investment approach'
      }
    };
    
    return roleConfig[currentRole];
  };

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = async () => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      toast({
        title: "Success! 🎉",
        description: "Your questionnaire has been submitted successfully.",
      });

      const dashboardRoutes = {
        founder: '/founder/dashboard',
        cofounder: '/cofounder/dashboard', 
        investor: '/investor/dashboard'
      };
      
      navigate(dashboardRoutes[currentRole]);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to submit questionnaire. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Preparing Your Journey</h2>
            <p className="text-gray-600">Loading your personalized questionnaire...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const roleInfo = getRoleInfo();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6 sm:p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className={`p-4 rounded-2xl bg-gradient-to-r ${roleInfo.color} text-white shadow-lg`}>
              {roleInfo.icon}
            </div>
            <div className="text-left">
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-800">{roleInfo.title}</h1>
              <p className="text-slate-600 text-lg">{roleInfo.subtitle}</p>
            </div>
          </div>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">{roleInfo.description}</p>
        </div>

        {/* Questions Form */}
        <div className="space-y-8">
          {questions.map((question, index) => (
            <div key={question.id} className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-200">
              <div className="mb-6">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-purple-600">{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-slate-800 leading-relaxed">
                      {question.question_text}
                    </h3>
                  </div>
                </div>
              </div>
              
              <div className="ml-11">
                <DynamicQuestionRenderer
                  question={question}
                  value={answers[question.id]}
                  onChange={(value) => handleAnswerChange(question.id, value)}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <div className="mt-12 text-center">
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`bg-gradient-to-r ${roleInfo.color} text-white px-12 py-4 text-lg font-medium rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50`}
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-3" />
                Submitting your answers...
              </>
            ) : (
              <>
                <Check className="h-5 w-5 mr-3" />
                Complete Your Journey
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DynamicQuestionnaire;