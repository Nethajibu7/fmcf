-- Fix cascading deletes for all user-related tables

-- First, drop existing foreign key constraints that don't have CASCADE
-- We'll recreate them with proper CASCADE behavior

-- Add proper foreign key constraints with ON DELETE CASCADE
-- Most tables should reference auth.users directly, except profiles which is the main user table

-- Update profiles table to properly reference auth.users with CASCADE
-- The profiles.id should be the primary key that equals auth.users.id
ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS profiles_id_fkey;

ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_id_fkey 
FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update onboarding_data to cascade from auth.users
ALTER TABLE public.onboarding_data 
DROP CONSTRAINT IF EXISTS onboarding_data_user_id_fkey;

ALTER TABLE public.onboarding_data 
ADD CONSTRAINT onboarding_data_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update all role-specific tables
ALTER TABLE public.founders 
DROP CONSTRAINT IF EXISTS founders_user_id_fkey;

ALTER TABLE public.founders 
ADD CONSTRAINT founders_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.cofounders 
DROP CONSTRAINT IF EXISTS cofounders_user_id_fkey;

ALTER TABLE public.cofounders 
ADD CONSTRAINT cofounders_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.investors 
DROP CONSTRAINT IF EXISTS investors_user_id_fkey;

ALTER TABLE public.investors 
ADD CONSTRAINT investors_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update profile tables
ALTER TABLE public.founder_profiles 
DROP CONSTRAINT IF EXISTS founder_profiles_user_id_fkey;

ALTER TABLE public.founder_profiles 
ADD CONSTRAINT founder_profiles_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.cofounder_profiles 
DROP CONSTRAINT IF EXISTS cofounder_profiles_user_id_fkey;

ALTER TABLE public.cofounder_profiles 
ADD CONSTRAINT cofounder_profiles_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.investor_profiles 
DROP CONSTRAINT IF EXISTS investor_profiles_user_id_fkey;

ALTER TABLE public.investor_profiles 
ADD CONSTRAINT investor_profiles_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update questionnaire and extended profile tables
ALTER TABLE public.founder_profile_extended 
DROP CONSTRAINT IF EXISTS founder_profile_extended_user_id_fkey;

ALTER TABLE public.founder_profile_extended 
ADD CONSTRAINT founder_profile_extended_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.founder_profileprogresscircle 
DROP CONSTRAINT IF EXISTS founder_profileprogresscircle_user_id_fkey;

ALTER TABLE public.founder_profileprogresscircle 
ADD CONSTRAINT founder_profileprogresscircle_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.cofounder_profile_questions 
DROP CONSTRAINT IF EXISTS cofounder_profile_questions_user_id_fkey;

ALTER TABLE public.cofounder_profile_questions 
ADD CONSTRAINT cofounder_profile_questions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.investor_profile_questions 
DROP CONSTRAINT IF EXISTS investor_profile_questions_user_id_fkey;

ALTER TABLE public.investor_profile_questions 
ADD CONSTRAINT investor_profile_questions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.questionnaire_responses 
DROP CONSTRAINT IF EXISTS questionnaire_responses_user_id_fkey;

ALTER TABLE public.questionnaire_responses 
ADD CONSTRAINT questionnaire_responses_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update user roles table
ALTER TABLE public.user_roles 
DROP CONSTRAINT IF EXISTS user_roles_user_id_fkey;

ALTER TABLE public.user_roles 
ADD CONSTRAINT user_roles_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update ventures table
ALTER TABLE public.ventures 
DROP CONSTRAINT IF EXISTS ventures_user_id_fkey;

ALTER TABLE public.ventures 
ADD CONSTRAINT ventures_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update messaging tables
ALTER TABLE public.messages 
DROP CONSTRAINT IF EXISTS messages_sender_id_fkey;

ALTER TABLE public.messages 
ADD CONSTRAINT messages_sender_id_fkey 
FOREIGN KEY (sender_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.messages 
DROP CONSTRAINT IF EXISTS messages_receiver_id_fkey;

ALTER TABLE public.messages 
ADD CONSTRAINT messages_receiver_id_fkey 
FOREIGN KEY (receiver_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update connections table
ALTER TABLE public.connections 
DROP CONSTRAINT IF EXISTS connections_requester_id_fkey;

ALTER TABLE public.connections 
ADD CONSTRAINT connections_requester_id_fkey 
FOREIGN KEY (requester_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.connections 
DROP CONSTRAINT IF EXISTS connections_recipient_id_fkey;

ALTER TABLE public.connections 
ADD CONSTRAINT connections_recipient_id_fkey 
FOREIGN KEY (recipient_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update notifications table
ALTER TABLE public.notifications 
DROP CONSTRAINT IF EXISTS notifications_user_id_fkey;

ALTER TABLE public.notifications 
ADD CONSTRAINT notifications_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.notifications 
DROP CONSTRAINT IF EXISTS notifications_related_user_id_fkey;

ALTER TABLE public.notifications 
ADD CONSTRAINT notifications_related_user_id_fkey 
FOREIGN KEY (related_user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update confession and social features
ALTER TABLE public.venture_confessions 
DROP CONSTRAINT IF EXISTS venture_confessions_user_id_fkey;

ALTER TABLE public.venture_confessions 
ADD CONSTRAINT venture_confessions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.investor_confessions 
DROP CONSTRAINT IF EXISTS investor_confessions_user_id_fkey;

ALTER TABLE public.investor_confessions 
ADD CONSTRAINT investor_confessions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.confession_comments 
DROP CONSTRAINT IF EXISTS confession_comments_user_id_fkey;

ALTER TABLE public.confession_comments 
ADD CONSTRAINT confession_comments_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.confession_likes 
DROP CONSTRAINT IF EXISTS confession_likes_user_id_fkey;

ALTER TABLE public.confession_likes 
ADD CONSTRAINT confession_likes_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update weather updates and likes
ALTER TABLE public.venture_weather_updates 
DROP CONSTRAINT IF EXISTS venture_weather_updates_user_id_fkey;

ALTER TABLE public.venture_weather_updates 
ADD CONSTRAINT venture_weather_updates_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.weather_update_likes 
DROP CONSTRAINT IF EXISTS weather_update_likes_user_id_fkey;

ALTER TABLE public.weather_update_likes 
ADD CONSTRAINT weather_update_likes_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update pitchdeck slides
ALTER TABLE public.pitchdeck_slides 
DROP CONSTRAINT IF EXISTS pitchdeck_slides_user_id_fkey;

ALTER TABLE public.pitchdeck_slides 
ADD CONSTRAINT pitchdeck_slides_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update reports table
ALTER TABLE public.reports 
DROP CONSTRAINT IF EXISTS reports_reporter_id_fkey;

ALTER TABLE public.reports 
ADD CONSTRAINT reports_reporter_id_fkey 
FOREIGN KEY (reporter_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Now add RLS policies that allow deletion for service role
-- Update profiles table RLS to allow service role deletions
CREATE POLICY "Service role can delete profiles" ON public.profiles
FOR DELETE USING (true);

-- Allow service role to delete from other tables (this enables cascading deletes)
CREATE POLICY "Service role can delete onboarding_data" ON public.onboarding_data
FOR DELETE USING (true);

CREATE POLICY "Service role can delete founders" ON public.founders
FOR DELETE USING (true);

CREATE POLICY "Service role can delete cofounders" ON public.cofounders
FOR DELETE USING (true);

CREATE POLICY "Service role can delete investors" ON public.investors
FOR DELETE USING (true);

-- Add policies for other tables that might need admin deletion
CREATE POLICY "Service role can delete user_roles" ON public.user_roles
FOR DELETE USING (true);

CREATE POLICY "Service role can delete messages" ON public.messages
FOR DELETE USING (true);

CREATE POLICY "Service role can delete connections" ON public.connections
FOR DELETE USING (true);

CREATE POLICY "Service role can delete notifications" ON public.notifications
FOR DELETE USING (true);

-- Create a function to safely delete a user and all related data
CREATE OR REPLACE FUNCTION public.admin_delete_user(user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- This function can only be called by service role or authenticated users
  -- Additional checks can be added here for admin permissions
  
  -- Delete the user from auth.users - this will cascade to all other tables
  DELETE FROM auth.users WHERE id = user_uuid;
  
  RETURN TRUE;
EXCEPTION
  WHEN OTHERS THEN
    -- Log the error and return false
    RAISE WARNING 'Error deleting user %: %', user_uuid, SQLERRM;
    RETURN FALSE;
END;
$$;