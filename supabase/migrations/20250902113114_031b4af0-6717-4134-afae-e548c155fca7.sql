-- Update RLS policy to allow viewing all ventures
DROP POLICY IF EXISTS "Users can view their own ventures" ON public.ventures;

-- Create new policy to allow authenticated users to view all ventures
CREATE POLICY "Authenticated users can view all ventures" 
ON public.ventures 
FOR SELECT 
USING (auth.role() = 'authenticated');