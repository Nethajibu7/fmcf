import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Database, Eye, Clock, User } from 'lucide-react';
import { format } from 'date-fns';

interface QuestionnaireResponse {
  id: string;
  user_id: string;
  responses: any;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  questionnaire_type: string;
}

export const QuestionnaireResponsesTable: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [responses, setResponses] = useState<QuestionnaireResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuestionnaireResponses = async () => {
      if (!user) return;

      try {
        // Fetch all questionnaire responses for the current user
        const { data, error } = await supabase
          .from('questionnaire_responses')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching questionnaire responses:', error);
          toast({
            title: "Error",
            description: "Failed to fetch questionnaire responses",
            variant: "destructive",
          });
          return;
        }

        if (data) {
          setResponses(data);
          console.log('Fetched questionnaire responses:', data);
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestionnaireResponses();

    // Set up real-time subscription for questionnaire_responses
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
          console.log('Real-time update:', payload);
          
          if (payload.eventType === 'INSERT') {
            setResponses(prev => [payload.new as QuestionnaireResponse, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setResponses(prev => prev.map(response => 
              response.id === payload.new.id 
                ? payload.new as QuestionnaireResponse 
                : response
            ));
          } else if (payload.eventType === 'DELETE') {
            setResponses(prev => prev.filter(response => response.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, toast]);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not completed';
    return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
  };

  const formatResponses = (responses: any) => {
    if (!responses || typeof responses !== 'object') return 'No responses';
    
    const responseCount = Object.keys(responses).length;
    const responsePreview = Object.entries(responses)
      .slice(0, 2)
      .map(([key, value]) => `${key}: ${String(value).substring(0, 20)}${String(value).length > 20 ? '...' : ''}`)
      .join(', ');
    
    return `${responseCount} fields - ${responsePreview}`;
  };

  if (loading) {
    return (
      <Card className="bg-card border border-border rounded-xl shadow-sm">
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2 text-muted-foreground">Loading questionnaire responses...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border border-border rounded-xl shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center space-x-2 text-base font-semibold">
          <Database className="w-4 h-4 text-blue-600" />
          <span>Questionnaire Responses</span>
          <Badge variant="secondary" className="text-xs">
            {responses.length} total
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {responses.length === 0 ? (
          <div className="text-center py-8">
            <Database className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium text-foreground mb-2">No Questionnaire Responses</h3>
            <p className="text-muted-foreground">You haven't completed any questionnaires yet.</p>
          </div>
        ) : (
          <ScrollArea className="h-[400px] w-full">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Type</TableHead>
                  <TableHead className="w-[300px]">Responses</TableHead>
                  <TableHead className="w-[150px]">Created</TableHead>
                  <TableHead className="w-[150px]">Completed</TableHead>
                  <TableHead className="w-[150px]">Last Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {responses.map((response) => (
                  <TableRow key={response.id} className="hover:bg-muted/50">
                    <TableCell>
                      <Badge 
                        variant={response.questionnaire_type === 'onboarding' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {response.questionnaire_type}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[300px]">
                      <div className="text-sm text-foreground truncate">
                        {formatResponses(response.responses)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{formatDate(response.created_at)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1 text-sm">
                        {response.completed_at ? (
                          <>
                            <Eye className="w-3 h-3 text-green-600" />
                            <span className="text-green-600">{formatDate(response.completed_at)}</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span className="text-amber-600">Pending</span>
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-muted-foreground">
                        {formatDate(response.updated_at)}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};