import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { UniversalQuestionnaireForm } from '@/components/questionnaire/UniversalQuestionnaireForm';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Users } from 'lucide-react';

interface Question {
  id: string;
  question_text: string;
  question_type: 'text' | 'textarea' | 'dropdown' | 'checkbox_single';
  options?: { value: string; label: string }[] | null;
  is_required: boolean;
  question_category: string;
  order_sequence: number;
}

interface QuestionnaireResponse {
  question_id: string;
  response: string;
}

export default function CoFounderQuestionnaire() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [existingResponses, setExistingResponses] = useState<QuestionnaireResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    loadQuestions();
    loadExistingResponses();
  }, [user]);

  const loadQuestions = async () => {
    try {
      const { data, error } = await supabase
        .from('cofounder_questions')
        .select('*')
        .order('order_sequence', { ascending: true });

      if (error) throw error;

      const formattedQuestions: Question[] = data?.map(q => ({
        id: q.id,
        question_text: q.question_text,
        question_type: q.question_type as any,
        options: q.options ? (Array.isArray(q.options) ? q.options : JSON.parse(q.options as string)) : null,
        is_required: q.is_required,
        question_category: q.question_category,
        order_sequence: q.order_sequence
      })) || [];

      setQuestions(formattedQuestions);
    } catch (err: any) {
      console.error('Error loading questions:', err);
      setError('Failed to load questions. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadExistingResponses = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('cofounder_questionnaire_responses')
        .select('question_id, response')
        .eq('user_id', user.id);

      if (error) throw error;
      setExistingResponses(data || []);
    } catch (err: any) {
      console.error('Error loading existing responses:', err);
    }
  };

  const handleSubmit = async (responses: QuestionnaireResponse[]) => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      // Delete existing responses for this user
      await supabase
        .from('cofounder_questionnaire_responses')
        .delete()
        .eq('user_id', user.id);

      // Insert new responses
      const responseData = responses
        .filter(r => r.response.trim() !== '')
        .map(r => ({
          user_id: user.id,
          question_id: r.question_id,
          response: r.response,
          submitted_at: new Date().toISOString()
        }));

      if (responseData.length > 0) {
        const { error } = await supabase
          .from('cofounder_questionnaire_responses')
          .insert(responseData);

        if (error) throw error;
      }

      toast({
        title: "Success! ✨",
        description: "Your co-founder questionnaire has been submitted successfully.",
      });

      navigate('/cofounder/dashboard');

    } catch (err: any) {
      console.error('Error submitting questionnaire:', err);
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
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-600 text-white mb-4">
              <Users className="h-8 w-8" />
            </div>
            <CardTitle>Co-Founder Questionnaire</CardTitle>
            <CardDescription>
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent" />
                <span>Loading your personalized questions...</span>
              </div>
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <AlertCircle className="h-12 w-12 text-destructive" />
            </div>
            <CardTitle>Error Loading Questionnaire</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <button
              onClick={() => window.location.reload()}
              className="text-primary hover:underline"
            >
              Try Again
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <CardTitle>No Questions Available</CardTitle>
            <CardDescription>
              There are no questions configured for co-founders yet.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <UniversalQuestionnaireForm
      questions={questions}
      role="cofounder"
      onSubmit={handleSubmit}
      isLoading={isSubmitting}
      existingResponses={existingResponses}
    />
  );
}