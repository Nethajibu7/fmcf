-- Fix the profiles RLS policy to allow authenticated users to view other profiles for connections
-- Drop the overly restrictive policy
DROP POLICY IF EXISTS "Controlled profile access for connections" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;

-- Create a more permissive policy for connection discovery
-- Users can view their own profile and other users' profiles when authenticated
CREATE POLICY "Allow authenticated users to view profiles for connections" 
ON public.profiles 
FOR SELECT 
USING (
  auth.uid() = id OR 
  (auth.uid() IS NOT NULL AND auth.role() = 'authenticated')
);