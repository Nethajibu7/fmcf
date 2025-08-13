import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Database, FileText } from 'lucide-react';

interface QuestionnaireResponse {
  id: string;
  responses: any;
  questionnaire_type: string;
  completed_at: string | null;
  created_at: string;
}

export const QuestionnaireResponsesTable: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [responses, setResponses] = useState<QuestionnaireResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchResponses = async () => {
      try {
        const { data, error } = await supabase
          .from('questionnaire_responses')
          .select('id, responses, questionnaire_type, completed_at, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching responses:', error);
          toast({
            title: "Error",
            description: "Failed to fetch questionnaire responses",
            variant: "destructive",
          });
          return;
        }

        if (data) {
          setResponses(data as QuestionnaireResponse[]);
        }
      } catch (err) {
        console.error('Unexpected error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResponses();

    // Real-time subscription
    const channel = supabase
      .channel('questionnaire_responses_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'questionnaire_responses',
          filter: `user_id=eq.${user?.id}`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setResponses(prev => [payload.new as QuestionnaireResponse, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setResponses(prev => prev.map(r => r.id === payload.new.id ? payload.new as QuestionnaireResponse : r));
          } else if (payload.eventType === 'DELETE') {
            setResponses(prev => prev.filter(r => r.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, toast]);

  // Format JSON responses for display
  const formatResponseData = (responses: any): Array<{ key: string; value: any }> => {
    if (!responses || typeof responses !== "object") return [];
    
    return Object.entries(responses).map(([key, value]) => {
      let displayValue = value;
      
      // Handle different data types
      if (Array.isArray(value)) {
        displayValue = value.join(', ');
      } else if (typeof value === 'object' && value !== null) {
        displayValue = JSON.stringify(value, null, 2);
      } else if (typeof value === 'boolean') {
        displayValue = value ? 'Yes' : 'No';
      }
      
      return { key: key.charAt(0).toUpperCase() + key.slice(1), value: displayValue };
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Card className="bg-card border border-border rounded-xl shadow-sm">
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <span className="text-muted-foreground">Loading questionnaire responses...</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border border-border rounded-xl shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center space-x-2 text-base font-semibold">
          <FileText className="w-4 h-4 text-blue-600" />
          <span>Questionnaire Responses</span>
          <Badge variant="secondary" className="text-xs">
            {responses.length} {responses.length === 1 ? 'response' : 'responses'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {responses.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No responses found</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              You haven't completed any questionnaires yet. Complete a questionnaire to see your responses here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {responses.map((response, index) => (
              <div key={response.id} className="border border-border rounded-lg p-4 bg-muted/20">
                {/* Response Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 space-y-2 sm:space-y-0">
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      #{index + 1}
                    </Badge>
                    <span className="text-sm font-medium text-foreground">
                      {response.questionnaire_type || 'General'} Questionnaire
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {response.completed_at ? 
                      `Completed: ${formatDate(response.completed_at)}` : 
                      `Created: ${formatDate(response.created_at)}`
                    }
                  </div>
                </div>

                {/* Response Data */}
                <ScrollArea className="max-h-80 w-full">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {formatResponseData(response.responses).length === 0 ? (
                      <div className="col-span-full text-center py-4">
                        <span className="text-muted-foreground italic">No response data available</span>
                      </div>
                    ) : (
                      formatResponseData(response.responses).map(({ key, value }, idx) => (
                        <div key={idx} className="bg-card rounded-md p-3 border border-border/50">
                          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </div>
                          <div className="text-sm text-foreground break-words">
                            {value === null || value === undefined || value === '' ? (
                              <span className="text-muted-foreground italic">Not provided</span>
                            ) : (
                              <span>{String(value)}</span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
