-- Fix critical security vulnerability: Restrict access to pitchdeck_slides table
-- Currently anyone (including unauthenticated users) can view sensitive business information

-- Drop the overly permissive policy that allows public access
DROP POLICY IF EXISTS "Anyone can view all pitchdeck slides" ON public.pitchdeck_slides;

-- Create a new secure policy that requires authentication
-- This allows authenticated users to discover ventures while protecting sensitive data
CREATE POLICY "Authenticated users can view pitchdeck slides" 
ON public.pitchdeck_slides 
FOR SELECT 
USING (auth.role() = 'authenticated');

-- Also create a policy for users to view their own slides with higher priority
CREATE POLICY "Users can view their own pitchdeck slides" 
ON public.pitchdeck_slides 
FOR SELECT 
USING (auth.uid() = user_id);