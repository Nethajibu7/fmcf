-- Fix 1: Create app_role enum for proper role management
CREATE TYPE public.app_role AS ENUM ('founder', 'cofounder', 'investor');

-- Fix 2: Create security definer function to check roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role::text
  )
$$;

-- Fix 3: Update profiles RLS policy to restrict to connected users only
DROP POLICY IF EXISTS "Allow authenticated users to view profiles for connections" ON public.profiles;

CREATE POLICY "Users can view connected profiles"
ON public.profiles FOR SELECT
USING (
  auth.uid() = id OR
  EXISTS (
    SELECT 1 FROM public.connections
    WHERE status = 'accepted'
    AND ((requester_id = auth.uid() AND recipient_id = profiles.id)
      OR (recipient_id = auth.uid() AND requester_id = profiles.id))
  )
);

-- Fix 4: Tighten role-specific table policies to prevent self-assignment abuse
-- Update founders table policies
DROP POLICY IF EXISTS "Founders can insert their own data" ON public.founders;

CREATE POLICY "Founders can insert with valid role"
ON public.founders FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  public.has_role(auth.uid(), 'founder'::app_role)
);

-- Update cofounders table policies
DROP POLICY IF EXISTS "Cofounders can insert their own data" ON public.cofounders;

CREATE POLICY "Cofounders can insert with valid role"
ON public.cofounders FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  public.has_role(auth.uid(), 'cofounder'::app_role)
);

-- Update investors table policies
DROP POLICY IF EXISTS "Investors can insert their own data" ON public.investors;

CREATE POLICY "Investors can insert with valid role"
ON public.investors FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  public.has_role(auth.uid(), 'investor'::app_role)
);