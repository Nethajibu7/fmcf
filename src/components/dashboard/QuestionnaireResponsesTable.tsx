import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Database } from 'lucide-react';

interface QuestionnaireResponse {
  id: string;
  responses: any;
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
          .select('id, responses')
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
          setResponses(data);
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

  // Keys you want to show
  const keysToShow = ["location", "timeZones", "commitment", "industries", "cofounderCommitment"];

  // HTML-style rendering
  const renderSelectedFields = (responses: any) => {
    if (!responses || typeof responses !== "object") return <p>No responses</p>;
    return keysToShow.map((key) => (
      <p key={key} className="text-sm text-foreground">
        {key} : backend data '{responses[key] || "N/A"}'
      </p>
    ));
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
                  <TableHead>Responses</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {responses.map((response) => (
                  <TableRow key={response.id} className="hover:bg-muted/50">
               <TableCell>
                <p className="text-sm text-foreground">
                  location : '{response.responses?.location || "N/A"}'
                </p>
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
