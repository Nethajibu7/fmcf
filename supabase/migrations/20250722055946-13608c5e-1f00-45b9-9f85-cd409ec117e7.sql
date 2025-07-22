-- Create table for extended founder profile data
CREATE TABLE public.founder_profile_extended (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Startup Stage & Vision
  startup_stage TEXT,
  quick_pitch TEXT,
  market_tested TEXT,
  funding_plans TEXT,
  
  -- Partnership Preferences
  equity_split_approach TEXT,
  open_to_multiple_cofounders TEXT,
  vesting_schedule_preference TEXT,
  values_and_dealbreakers TEXT,
  
  -- Long-Term Vision
  three_year_vision TEXT
);

-- Enable Row Level Security
ALTER TABLE public.founder_profile_extended ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own extended profile" 
ON public.founder_profile_extended 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own extended profile" 
ON public.founder_profile_extended 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own extended profile" 
ON public.founder_profile_extended 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_founder_profile_extended_updated_at
BEFORE UPDATE ON public.founder_profile_extended
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();