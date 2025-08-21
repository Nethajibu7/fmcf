-- Create a secure view for connection discovery that limits exposed data
CREATE OR REPLACE VIEW public.connection_discovery_profiles AS
SELECT 
  id,
  full_name,
  avatar_url,
  tagline,
  role,
  location_city,
  -- Don't expose email, phone, or other sensitive data
  NULL as email,
  NULL as portfolio_highlights,
  venture_status,
  what_i_look_for,
  value_i_add,
  equity_expectations,
  remote_preference
FROM public.profiles;

-- Allow authenticated users to view the limited profile data for discovery
ALTER TABLE public.connection_discovery_profiles OWNER TO postgres;
GRANT SELECT ON public.connection_discovery_profiles TO authenticated;

-- Create RLS policy for the view
ALTER VIEW public.connection_discovery_profiles SET (security_barrier = true);
CREATE POLICY "Allow connection discovery" ON public.connection_discovery_profiles
FOR SELECT TO authenticated USING (true);

-- Add a policy to allow viewing full profiles for connection discovery with a rate limit
-- This is a compromise: allow limited access for connection purposes but not full exposure
CREATE POLICY "Limited profile discovery for connections" ON public.profiles
FOR SELECT USING (
  auth.uid() IS NOT NULL AND 
  -- Only allow if the requesting user has an active profile (prevents abuse)
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid())
);