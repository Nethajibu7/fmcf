-- Drop the existing restrictive policy for weather updates
DROP POLICY IF EXISTS "Users can view their own and connected users weather updates" ON public.venture_weather_updates;

-- Create a new policy that allows anyone to view all weather updates
CREATE POLICY "Anyone can view all weather updates" 
ON public.venture_weather_updates 
FOR SELECT 
USING (true);