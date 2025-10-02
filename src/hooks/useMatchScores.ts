import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface MatchScore {
  userId: string;
  matchPercentage: number;
  explanation: string;
  keyStrengths: string[];
  suggestedNextStep: string;
}

export const useMatchScores = (cofounderIds: string[]) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['match-scores', user?.id, cofounderIds],
    queryFn: async () => {
      if (!user || cofounderIds.length === 0) {
        return [];
      }

      const { data, error } = await supabase.functions.invoke('calculate-match-score', {
        body: {
          founderId: user.id,
          cofounderIds: cofounderIds,
        },
      });

      if (error) {
        console.error('Error calculating match scores:', error);
        throw error;
      }

      return data.matches as MatchScore[];
    },
    enabled: !!user && cofounderIds.length > 0,
    staleTime: 1000 * 60 * 30, // Cache for 30 minutes
  });
};
