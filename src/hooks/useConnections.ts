import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface Connection {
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

interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  created_at: string | null;
  role: string | null;
}

export const useConnections = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch profiles from Supabase
  const { data: profiles, isLoading: profilesLoading, error: profilesError, refetch } = useQuery({
    queryKey: ['profiles'],
    queryFn: async () => {
      console.log('Starting profiles fetch...');
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url, role, created_at')
        .not('full_name', 'is', null);

      if (error) {
        console.error('Error fetching profiles:', error);
        throw error;
      }

      // Filter out current user if authenticated
      const filteredData = data?.filter(profile => profile.id !== user?.id) || [];
      return filteredData as Profile[];
    },
  });

  // Fetch connection statuses
  const { data: connectionStatuses, isLoading: connectionsLoading } = useQuery({
    queryKey: ['connections', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('connections')
        .select('recipient_id, status')
        .eq('requester_id', user.id);

      if (error) {
        console.error('Error fetching connections:', error);
        return [];
      }

      return data;
    },
    enabled: !!user,
  });

  // Transform profiles into connection format
  const connections: Connection[] = profiles?.map(profile => {
    const connectionStatus = connectionStatuses?.find(conn => conn.recipient_id === profile.id);
    
    return {
      id: profile.id,
      name: profile.full_name || profile.email || 'Unknown User',
      country: 'USA', // Default country - could be enhanced
      bio: 'Co-founder of a tech startup focused on solving real-world problems through innovation.',
      role: (profile.role || 'Co-Founder') as 'Investor' | 'Co-Founder' | 'Founder',
      profileImage: profile.avatar_url || '',
      ventureCount: Math.floor(Math.random() * 10) + 1, // Mock data
      connectionCount: Math.floor(Math.random() * 500) + 50, // Mock data
      userId: profile.id,
      isConnected: connectionStatus?.status === 'accepted',
      connectionStatus: (connectionStatus?.status as 'none' | 'pending' | 'accepted' | 'rejected') || 'none'
    };
  }) || [];

  const handleConnect = async (connectionId: string) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to connect with other users.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('connections')
        .insert({
          requester_id: user.id,
          recipient_id: connectionId,
          status: 'pending'
        });

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          toast({
            title: "Connection Already Exists",
            description: "You've already sent a connection request to this user.",
            variant: "destructive",
          });
        } else {
          throw error;
        }
        return;
      }

      toast({
        title: "Connection Request Sent! 🎉",
        description: "Your connection request has been sent successfully.",
      });

      // Refetch connection statuses to update UI
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    } catch (error) {
      console.error('Error sending connection request:', error);
      toast({
        title: "Connection Failed",
        description: "Failed to send connection request. Please try again.",
        variant: "destructive",
      });
    }
  };

  return {
    connections,
    isLoading: profilesLoading || connectionsLoading,
    error: profilesError,
    handleConnect,
    refetch
  };
};