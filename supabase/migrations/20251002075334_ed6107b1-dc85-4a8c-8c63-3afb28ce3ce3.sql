-- Enable RLS on onboarding_data table (if not already enabled)
ALTER TABLE public.onboarding_data ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to recreate them properly
DROP POLICY IF EXISTS "Users can insert their own onboarding data" ON public.onboarding_data;
DROP POLICY IF EXISTS "Users can update their own onboarding data" ON public.onboarding_data;
DROP POLICY IF EXISTS "Users can view their own onboarding data" ON public.onboarding_data;
DROP POLICY IF EXISTS "Service role can delete onboarding_data" ON public.onboarding_data;

-- Create comprehensive RLS policies for onboarding_data

-- SELECT: Users can only view their own onboarding data
CREATE POLICY "Users can view only their own onboarding data"
ON public.onboarding_data
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- INSERT: Users can only insert their own onboarding data
CREATE POLICY "Users can insert only their own onboarding data"
ON public.onboarding_data
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- UPDATE: Users can only update their own onboarding data
CREATE POLICY "Users can update only their own onboarding data"
ON public.onboarding_data
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- DELETE: Users can delete their own onboarding data
CREATE POLICY "Users can delete only their own onboarding data"
ON public.onboarding_data
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Service role has full access (for admin operations)
CREATE POLICY "Service role has full access to onboarding_data"
ON public.onboarding_data
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);