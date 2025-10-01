import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { EnhancedConnectionCard } from '@/components/connections/EnhancedConnectionCard';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface Connection {
  id: string;
  name: string;
  country: string;
  bio: string;
  role: 'Investor' | 'Co-Founder' | 'Founder';
  profileImage: string;
  ventureCount: number;
  connectionCount: number;
  userId: string;
  isConnected: boolean;
  connectionStatus: 'none' | 'pending' | 'accepted' | 'rejected';
}

interface ConnectionRecommendationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConnectionRecommendationsModal: React.FC<ConnectionRecommendationsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [userResponses, setUserResponses] = useState<any>(null);

  useEffect(() => {
    if (isOpen && user) {
      fetchRecommendations();
    }
  }, [isOpen, user]);

  const fetchRecommendations = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Fetch current user's questionnaire responses
      const { data: currentUserResponses } = await supabase
        .from('questionnaire_responses')
        .select('responses')
        .eq('user_id', user.id)
        .maybeSingle();

      setUserResponses(currentUserResponses?.responses || null);

      // Fetch profiles excluding the current user
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .neq('id', user.id)
        .limit(10);

      if (profilesError) throw profilesError;

      // Fetch existing connections to exclude them
      const { data: connections, error: connectionsError } = await supabase
        .from('connections')
        .select('requester_id, recipient_id, status')
        .or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`);

      if (connectionsError) throw connectionsError;

      // Filter out connected users
      const connectedUserIds = new Set(
        connections?.map(conn => 
          conn.requester_id === user.id ? conn.recipient_id : conn.requester_id
        ) || []
      );

      // Transform profiles to recommendations format and filter out connected users
      const transformedRecommendations: Connection[] = (profiles || [])
        .filter(profile => !connectedUserIds.has(profile.id))
        .slice(0, 4) // Limit to 4 recommendations
        .map(profile => ({
          id: profile.id,
          name: profile.full_name || profile.email || 'Anonymous',
          country: profile.location_city || 'Unknown',
          bio: profile.tagline || 'No bio available',
          role: (profile.role as 'Investor' | 'Co-Founder' | 'Founder') || 'Founder',
          profileImage: profile.avatar_url || '',
          ventureCount: 0, // Will be updated by EnhancedConnectionCard
          connectionCount: 0, // Will be updated by EnhancedConnectionCard
          userId: profile.id,
          isConnected: false,
          connectionStatus: 'none' as const,
        }));

      setRecommendations(transformedRecommendations);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMatchPercentage = (connectionProfile: Connection) => {
    if (!userResponses) return 0;

    let totalFields = 0;
    let matchedFields = 0;

    // Compare location
    if (userResponses.location) {
      totalFields++;
      if (connectionProfile.country && 
          connectionProfile.country.toLowerCase().includes(userResponses.location.toLowerCase())) {
        matchedFields++;
      }
    }

    // Compare industries
    if (userResponses.industries) {
      totalFields++;
      if (connectionProfile.bio && 
          connectionProfile.bio.toLowerCase().includes(userResponses.industries.toLowerCase())) {
        matchedFields++;
      }
    }

    // Compare skills (array matching)
    if (userResponses.skills && Array.isArray(userResponses.skills) && userResponses.skills.length > 0) {
      totalFields++;
      const bioLower = connectionProfile.bio?.toLowerCase() || '';
      const hasSkillMatch = userResponses.skills.some((skill: string) => 
        bioLower.includes(skill.toLowerCase())
      );
      if (hasSkillMatch) matchedFields++;
    }

    // Compare commitment/remote preference
    if (userResponses.commitment) {
      totalFields++;
      if (connectionProfile.bio && 
          connectionProfile.bio.toLowerCase().includes(userResponses.commitment.toLowerCase())) {
        matchedFields++;
      }
    }

    // Compare time zones/remote preference
    if (userResponses.timeZones) {
      totalFields++;
      if (connectionProfile.bio && 
          connectionProfile.bio.toLowerCase().includes(userResponses.timeZones.toLowerCase())) {
        matchedFields++;
      }
    }

    // Calculate percentage
    return totalFields > 0 ? Math.round((matchedFields / totalFields) * 100) : 0;
  };

  const handleConnect = async (connectionId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('connections')
        .insert({
          requester_id: user.id,
          recipient_id: connectionId,
          status: 'pending'
        });

      if (error) throw error;

      // Update the recommendation status locally
      setRecommendations(prev => 
        prev.map(rec => 
          rec.userId === connectionId 
            ? { ...rec, connectionStatus: 'pending' as const }
            : rec
        )
      );
    } catch (error) {
      console.error('Error sending connection request:', error);
    }
  };

  const handleViewProfile = (connectionId: string) => {
    // Navigate to profile or handle as needed
    console.log('View profile:', connectionId);
  };

  return (
      <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto bg-transparent border-none shadow-none">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold !text-white">
              Make your first connection
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0 hover:bg-white/10 absolute right-4 top-4"
            >
              <X className="h-5 w-5 text-white" />
            </Button>
          </div>
          <p className="text-muted-foreground !text-white">
           Recommendations based on your preferences
          </p>
        </DialogHeader>

        <div className="py-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : recommendations.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No recommendations available at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recommendations.map((recommendation) => (
                <EnhancedConnectionCard
                  key={recommendation.id}
                  connection={recommendation}
                  onConnect={handleConnect}
                  onViewProfile={handleViewProfile}
                  matchPercentage={calculateMatchPercentage(recommendation)}
                />
              ))}
            </div>
          )}
        </div>

      </DialogContent>
        </Dialog>
  );
};