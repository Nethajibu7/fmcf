-- First create the update_updated_at_column function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create separate tables for each role with strict isolation
-- Founders table
CREATE TABLE public.founders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  company_name TEXT,
  industry TEXT,
  location_city TEXT,
  tagline TEXT,
  bio TEXT,
  avatar_url TEXT,
  phone_number TEXT,
  country_code TEXT DEFAULT '+1',
  equity_expectations TEXT,
  venture_status TEXT[],
  value_i_add TEXT[],
  what_i_look_for TEXT[],
  portfolio_highlights JSONB,
  remote_preference TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Co-founders table
CREATE TABLE public.cofounders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  company_name TEXT,
  industry TEXT,
  location_city TEXT,
  tagline TEXT,
  bio TEXT,
  avatar_url TEXT,
  phone_number TEXT,
  country_code TEXT DEFAULT '+1',
  equity_expectations TEXT,
  venture_status TEXT[],
  value_i_add TEXT[],
  what_i_look_for TEXT[],
  portfolio_highlights JSONB,
  remote_preference TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Investors table
CREATE TABLE public.investors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  company_name TEXT,
  investment_range TEXT,
  location_city TEXT,
  tagline TEXT,
  bio TEXT,
  avatar_url TEXT,
  phone_number TEXT,
  country_code TEXT DEFAULT '+1',
  sectors_of_interest TEXT[],
  investment_stage_preference TEXT[],
  portfolio_highlights JSONB,
  remote_preference TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all role-specific tables
ALTER TABLE public.founders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cofounders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investors ENABLE ROW LEVEL SECURITY;

-- Create strict RLS policies for founders
CREATE POLICY "Founders can view their own data" ON public.founders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Founders can insert their own data" ON public.founders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Founders can update their own data" ON public.founders
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Founders can delete their own data" ON public.founders
  FOR DELETE USING (auth.uid() = user_id);

-- Create strict RLS policies for cofounders
CREATE POLICY "Cofounders can view their own data" ON public.cofounders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Cofounders can insert their own data" ON public.cofounders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Cofounders can update their own data" ON public.cofounders
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Cofounders can delete their own data" ON public.cofounders
  FOR DELETE USING (auth.uid() = user_id);

-- Create strict RLS policies for investors
CREATE POLICY "Investors can view their own data" ON public.investors
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Investors can insert their own data" ON public.investors
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Investors can update their own data" ON public.investors
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Investors can delete their own data" ON public.investors
  FOR DELETE USING (auth.uid() = user_id);

-- Create function to get user's role from role-specific tables
CREATE OR REPLACE FUNCTION public.get_user_role(user_uuid UUID)
RETURNS TEXT AS $$
BEGIN
  -- Check if user exists in founders table
  IF EXISTS (SELECT 1 FROM public.founders WHERE user_id = user_uuid) THEN
    RETURN 'founder';
  END IF;
  
  -- Check if user exists in cofounders table
  IF EXISTS (SELECT 1 FROM public.cofounders WHERE user_id = user_uuid) THEN
    RETURN 'cofounder';
  END IF;
  
  -- Check if user exists in investors table
  IF EXISTS (SELECT 1 FROM public.investors WHERE user_id = user_uuid) THEN
    RETURN 'investor';
  END IF;
  
  -- Return null if user doesn't exist in any role table
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Create triggers for updated_at timestamps
CREATE TRIGGER update_founders_updated_at
  BEFORE UPDATE ON public.founders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cofounders_updated_at
  BEFORE UPDATE ON public.cofounders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_investors_updated_at
  BEFORE UPDATE ON public.investors
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();