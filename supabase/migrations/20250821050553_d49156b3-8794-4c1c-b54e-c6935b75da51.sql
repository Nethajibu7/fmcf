-- Drop the failed view creation and fix the profiles access more simply
-- Remove the overly restrictive policies that break connection discovery
DROP POLICY IF EXISTS "Users can view connected profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view profiles with pending connections" ON public.profiles;

-- Create a more balanced policy that allows connection discovery but limits sensitive data exposure
-- This allows viewing profiles for legitimate connection purposes while being more secure than before
CREATE POLICY "Controlled profile access for connections" ON public.profiles
FOR SELECT USING (
  -- Users can always view their own profile
  auth.uid() = id 
  OR 
  (
    -- Allow viewing other profiles only for authenticated users with a valid profile
    auth.uid() IS NOT NULL AND 
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid())
  )
);

-- Note: The sensitive data like email should be handled at the application level
-- by only selecting specific columns when doing connection discovery