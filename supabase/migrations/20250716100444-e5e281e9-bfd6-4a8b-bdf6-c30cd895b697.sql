-- Update RLS policy for venture_confessions to make them publicly visible
DROP POLICY IF EXISTS "Users can view their own and connected users confessions" ON public.venture_confessions;

-- Create new policy allowing everyone to view all confessions
CREATE POLICY "Anyone can view all confessions" 
  ON public.venture_confessions 
  FOR SELECT 
  USING (true);