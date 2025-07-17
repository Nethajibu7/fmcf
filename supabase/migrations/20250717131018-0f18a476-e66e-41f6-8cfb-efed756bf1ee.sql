
-- Create a user_roles table to support multiple roles per user
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('founder', 'cofounder', 'investor')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create policies for user_roles
CREATE POLICY "Users can view their own roles" 
  ON public.user_roles 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own roles" 
  ON public.user_roles 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own roles" 
  ON public.user_roles 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create function to get all user roles
CREATE OR REPLACE FUNCTION public.get_user_roles(user_uuid uuid)
RETURNS TABLE(role text)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT ur.role
  FROM public.user_roles ur
  WHERE ur.user_id = user_uuid;
END;
$$;

-- Create trigger to automatically add role to user_roles when added to specific tables
CREATE OR REPLACE FUNCTION public.sync_role_to_user_roles()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Insert the role into user_roles table
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.user_id, TG_ARGV[0])
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- Create triggers for each role table
CREATE TRIGGER sync_founder_role
  AFTER INSERT ON public.founders
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_role_to_user_roles('founder');

CREATE TRIGGER sync_cofounder_role
  AFTER INSERT ON public.cofounders
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_role_to_user_roles('cofounder');

CREATE TRIGGER sync_investor_role
  AFTER INSERT ON public.investors
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_role_to_user_roles('investor');

-- Backfill existing data
INSERT INTO public.user_roles (user_id, role)
SELECT user_id, 'founder' FROM public.founders
ON CONFLICT (user_id, role) DO NOTHING;

INSERT INTO public.user_roles (user_id, role)
SELECT user_id, 'cofounder' FROM public.cofounders
ON CONFLICT (user_id, role) DO NOTHING;

INSERT INTO public.user_roles (user_id, role)
SELECT user_id, 'investor' FROM public.investors
ON CONFLICT (user_id, role) DO NOTHING;
