-- Fix security issue: Restrict profile access to only legitimate business relationships
-- Remove the overly permissive policy that allows all authenticated users to see all profiles
DROP POLICY IF EXISTS "Secure profile access policy" ON public.profiles;

-- Create new restrictive policies for profile access
-- 1. Users can always view their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
FOR SELECT USING (auth.uid() = id);

-- 2. Users can view profiles of people they have connections with
CREATE POLICY "Users can view connected profiles" ON public.profiles
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.connections 
    WHERE (
      (requester_id = auth.uid() AND recipient_id = profiles.id) OR 
      (recipient_id = auth.uid() AND requester_id = profiles.id)
    ) AND status = 'accepted'
  )
);

-- 3. Users can view profiles when they have pending connection requests
CREATE POLICY "Users can view profiles with pending connections" ON public.profiles
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.connections 
    WHERE (
      (requester_id = auth.uid() AND recipient_id = profiles.id) OR 
      (recipient_id = auth.uid() AND requester_id = profiles.id)
    ) AND status = 'pending'
  )
);

-- 4. Allow viewing profiles for connection discovery (but limit sensitive data exposure)
-- This allows users to see basic profile info for connection purposes but should be used carefully
-- For now, we'll be more restrictive and only allow the above cases