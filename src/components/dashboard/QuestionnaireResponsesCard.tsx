import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PenTool } from 'lucide-react';

export const QuestionnaireResponsesCard: React.FC = () => {
  const { user } = useAuth();
  const [questionnaireData, setQuestionnaireData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuestionnaireResponses = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('questionnaire_responses')
          .select('responses')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) {
          console.error('Error fetching questionnaire responses:', error);
          return;
        }

        if (data?.responses) {
          setQuestionnaireData(data);
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestionnaireResponses();
  }, [user]);

  if (loading) {
    return (
      <Card className="mb-6 bg-card border border-border rounded-xl shadow-sm">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-1/4"></div>
            <div className="h-3 bg-muted rounded w-3/4"></div>
            <div className="h-3 bg-muted rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!questionnaireData) {
    return null;
  }

  // Dynamically render all response fields
  const renderResponses = () => {
    if (!questionnaireData?.responses) return null;
    
    return Object.entries(questionnaireData.responses).map(([key, value]) => {
      if (!value) return null;
      
      // Handle array values
      const displayValue = Array.isArray(value) ? value.join(', ') : String(value);

      return (
        <div key={key}>
          <p className="text-xs text-muted-foreground mb-1">{key}</p>
          <p className="text-sm font-semibold text-foreground capitalize">{displayValue}</p>
        </div>
      );
    });
  };

  // return (
  //   <Card className="mb-6 bg-card border border-border rounded-xl shadow-sm">
  //     <CardHeader className="pb-4">
  //       <CardTitle className="flex items-center space-x-2 text-base font-semibold">
  //         <PenTool className="w-4 h-4 text-primary" />
  //         <span>Questionnaire Responses</span>
  //       </CardTitle>
  //     </CardHeader>
  //     <CardContent className="space-y-3">
  //       {renderResponses()}
  //     </CardContent>
  //   </Card>
  // );
};