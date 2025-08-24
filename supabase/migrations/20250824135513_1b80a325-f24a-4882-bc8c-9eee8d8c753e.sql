-- Fix security vulnerability: Restrict access to sensitive business data
-- Update RLS policies to only allow authenticated users to view confessions and weather updates

-- Drop existing overly permissive policies
DROP POLICY IF EXISTS "Anyone can view all confessions" ON public.venture_confessions;
DROP POLICY IF EXISTS "Anyone can view investor confessions" ON public.investor_confessions;
DROP POLICY IF EXISTS "Anyone can view all weather updates" ON public.venture_weather_updates;

-- Create new secure policies that require authentication
CREATE POLICY "Authenticated users can view venture confessions" 
ON public.venture_confessions 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can view investor confessions" 
ON public.investor_confessions 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can view weather updates" 
ON public.venture_weather_updates 
FOR SELECT 
TO authenticated
USING (true);

-- Also secure confession comments and likes to be consistent
DROP POLICY IF EXISTS "Anyone can view confession comments" ON public.confession_comments;
DROP POLICY IF EXISTS "Anyone can view confession likes" ON public.confession_likes;
DROP POLICY IF EXISTS "Anyone can view weather update likes" ON public.weather_update_likes;
DROP POLICY IF EXISTS "Anyone can view weather card likes" ON public.weather_card_likes;

CREATE POLICY "Authenticated users can view confession comments" 
ON public.confession_comments 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can view confession likes" 
ON public.confession_likes 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can view weather update likes" 
ON public.weather_update_likes 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can view weather card likes" 
ON public.weather_card_likes 
FOR SELECT 
TO authenticated
USING (true);