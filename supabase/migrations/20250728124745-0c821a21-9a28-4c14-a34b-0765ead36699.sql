-- Create founder_profiles table
CREATE TABLE public.founder_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  bio TEXT,
  company_name TEXT,
  industry TEXT,
  tagline TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create cofounder_profiles table
CREATE TABLE public.cofounder_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  bio TEXT,
  skills TEXT[],
  industry_interest TEXT,
  tagline TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create investor_profiles table
CREATE TABLE public.investor_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  bio TEXT,
  investment_range TEXT,
  sectors_of_interest TEXT[],
  company_name TEXT,
  tagline TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS on all profile tables
ALTER TABLE public.founder_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cofounder_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investor_profiles ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for founder_profiles
CREATE POLICY "Users can view their own founder profile" 
ON public.founder_profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own founder profile" 
ON public.founder_profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own founder profile" 
ON public.founder_profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create RLS policies for cofounder_profiles
CREATE POLICY "Users can view their own cofounder profile" 
ON public.cofounder_profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own cofounder profile" 
ON public.cofounder_profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cofounder profile" 
ON public.cofounder_profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create RLS policies for investor_profiles
CREATE POLICY "Users can view their own investor profile" 
ON public.investor_profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own investor profile" 
ON public.investor_profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own investor profile" 
ON public.investor_profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Add triggers for updated_at timestamps
CREATE TRIGGER update_founder_profiles_updated_at
BEFORE UPDATE ON public.founder_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cofounder_profiles_updated_at
BEFORE UPDATE ON public.cofounder_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_investor_profiles_updated_at
BEFORE UPDATE ON public.investor_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to get user profiles across all role tables
CREATE OR REPLACE FUNCTION public.get_user_profiles(user_uuid uuid)
RETURNS TABLE(role text, profile_data jsonb)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  SELECT 'founder'::text AS role, to_jsonb(fp) AS profile_data
  FROM public.founder_profiles fp
  WHERE fp.user_id = user_uuid
  
  UNION ALL
  
  SELECT 'cofounder'::text AS role, to_jsonb(cp) AS profile_data
  FROM public.cofounder_profiles cp
  WHERE cp.user_id = user_uuid
  
  UNION ALL
  
  SELECT 'investor'::text AS role, to_jsonb(ip) AS profile_data
  FROM public.investor_profiles ip
  WHERE ip.user_id = user_uuid;
END;
$$;