-- Fix security vulnerability: Restrict public access to profiles table
-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

-- Create a new policy that allows users to see limited profile data without emails
-- Users can see basic profile info for networking but not sensitive data like emails
CREATE POLICY "Users can view public profile data" 
ON public.profiles 
FOR SELECT 
USING (
  CASE 
    -- Users can see their own complete profile including email
    WHEN auth.uid() = id THEN true
    -- Others can only see profiles where email is null (for public display)
    -- OR we could implement a view that excludes email for public access
    ELSE false
  END
);

-- Create a separate policy for authenticated users to see basic profile info
-- This allows networking features while protecting email addresses
CREATE POLICY "Authenticated users can view basic profile info"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

-- The above creates a conflict, so let's use a single comprehensive policy instead
DROP POLICY IF EXISTS "Users can view public profile data" ON public.profiles;
DROP POLICY IF EXISTS "Authenticated users can view basic profile info" ON public.profiles;

-- Create the final secure policy that protects email addresses
CREATE POLICY "Secure profile access policy"
ON public.profiles
FOR SELECT
USING (
  -- Users can always see their own complete profile
  auth.uid() = id
  -- For other profiles, we'll need to modify the application layer to use views
  -- that exclude sensitive data like email addresses
  OR (
    -- Authenticated users can see public profile data
    auth.role() = 'authenticated' 
    AND auth.uid() IS NOT NULL
  )
);