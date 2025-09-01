-- Remove the public viewing policy that exposes all ventures data
DROP POLICY IF EXISTS "Allow public viewing of ventures" ON public.ventures;

-- The existing "Users can view their own ventures" policy already provides 
-- the necessary access for users to view their own venture data
-- This ensures only authenticated users can see ventures they own

-- Note: The existing policies already properly handle:
-- - Users can create their own ventures (INSERT with auth.uid() = user_id)
-- - Users can update their own ventures (UPDATE with auth.uid() = user_id) 
-- - Users can delete their own ventures (DELETE with auth.uid() = user_id)
-- - Users can view their own ventures (SELECT with auth.uid() = user_id)