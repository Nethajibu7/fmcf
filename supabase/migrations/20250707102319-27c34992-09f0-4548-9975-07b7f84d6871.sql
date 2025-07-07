
-- Update the profiles table RLS policy to allow users to view all profiles
-- but only update their own profile
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;

-- Create new policy that allows users to view all profiles
CREATE POLICY "Users can view all profiles" ON public.profiles
  FOR SELECT USING (true);

-- Keep the existing policies for insert and update (users can only modify their own)
-- The insert and update policies already exist and are correct
