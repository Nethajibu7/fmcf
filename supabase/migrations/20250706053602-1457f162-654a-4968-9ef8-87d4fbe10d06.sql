
-- Create a table for ventures with comprehensive fields
CREATE TABLE public.ventures (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  venture_name TEXT NOT NULL,
  industry TEXT,
  business_model TEXT[],
  target_market TEXT,
  funding_stage TEXT,
  team_size INTEGER,
  location TEXT,
  revenue_model TEXT,
  competitive_advantage TEXT,
  growth_strategy TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security (RLS) to ensure users can only see their own ventures
ALTER TABLE public.ventures ENABLE ROW LEVEL SECURITY;

-- Create policy that allows users to SELECT their own ventures
CREATE POLICY "Users can view their own ventures" 
  ON public.ventures 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Create policy that allows users to INSERT their own ventures
CREATE POLICY "Users can create their own ventures" 
  ON public.ventures 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create policy that allows users to UPDATE their own ventures
CREATE POLICY "Users can update their own ventures" 
  ON public.ventures 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create policy that allows users to DELETE their own ventures
CREATE POLICY "Users can delete their own ventures" 
  ON public.ventures 
  FOR DELETE 
  USING (auth.uid() = user_id);
