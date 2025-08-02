-- Update RLS policy for pitchdeck_slides to allow all users to view all slides
-- This will enable new users to see all pitch deck cards from other users

DROP POLICY IF EXISTS "Users can view their own and connected users pitchdeck slides" ON public.pitchdeck_slides;

CREATE POLICY "Anyone can view all pitchdeck slides" 
ON public.pitchdeck_slides 
FOR SELECT 
USING (true);