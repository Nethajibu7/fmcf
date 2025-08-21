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
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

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
        // Simulate questions for now - in production you'd fetch from the database
        const mockQuestions: Question[] = [
          {
            id: '1',
            question_text: `What drives your passion for being a ${currentRole}?`,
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
        
        setQuestions(mockQuestions);
      } catch (error: any) {
        console.error('Error loading questions:', error);
        setError('Failed to load questions. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    loadQuestions();
  }, [currentRole, user, navigate]);

  const getRoleInfo = () => {
    const roleConfig = {
      founder: {
        title: 'Founder',
        subtitle: 'Visionary Leader',
        icon: <Building className="h-6 w-6" />,
        color: 'from-purple-500 to-indigo-600',
        description: 'Share your entrepreneurial vision and journey'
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

  const handleAnswerChange = async (questionId: string, value: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));

    // Auto-save to Supabase whenever an answer changes
    if (user && value) {
      try {
        await supabase
          .from('questionnaire_responses')
          .upsert({
            user_id: user.id,
            questionnaire_type: currentRole,
            responses: { ...answers, [questionId]: value },
            updated_at: new Date().toISOString()
          });
      } catch (error) {
        console.error('Error auto-saving questionnaire:', error);
      }
    }
  };

  const handleSubmit = async () => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      // Save questionnaire responses to Supabase
      const { error } = await supabase
        .from('questionnaire_responses')
        .upsert({
          user_id: user.id,
          questionnaire_type: currentRole,
          responses: answers,
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      if (error) {
        throw error;
      }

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
      console.error('Error saving questionnaire:', error);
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
  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className={`p-3 rounded-full bg-gradient-to-r ${roleInfo.color} text-white shadow-lg`}>
              {roleInfo.icon}
            </div>
            <div className="text-left">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{roleInfo.title}</h1>
              <p className="text-gray-600">{roleInfo.subtitle}</p>
            </div>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">{roleInfo.description}</p>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <span className="text-sm font-medium text-gray-600">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-purple-500 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <Card className="mb-8 shadow-xl border-0">
          <CardHeader className="pb-6">
            <div className="flex items-center justify-center mb-4">
              <Sparkles className="h-6 w-6 text-purple-500" />
            </div>
          </CardHeader>
          <CardContent className="px-6 pb-8">
            <DynamicQuestionRenderer
              question={currentQuestion}
              value={answers[currentQuestion.id]}
              onChange={(value) => handleAnswerChange(currentQuestion.id, value)}
            />
          </CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestionIndex(prev => Math.max(prev - 1, 0))}
            disabled={currentQuestionIndex === 0}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>

          {isLastQuestion ? (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`bg-gradient-to-r ${roleInfo.color} text-white flex items-center gap-2 px-6 py-3`}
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
              onClick={() => setCurrentQuestionIndex(prev => Math.min(prev + 1, questions.length - 1))}
              className="flex items-center gap-2"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DynamicQuestionnaire;