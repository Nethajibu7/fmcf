-- Create founder_ProfileProgressCircle table to store profile completion data
CREATE TABLE public.founder_ProfileProgressCircle (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  startup_stage TEXT,
  quick_pitch TEXT,
  market_tested TEXT,
  funding_plans TEXT,
  equity_split_approach TEXT,
  open_to_multiple_cofounders TEXT,
  vesting_schedule_preference TEXT,
  values_and_dealbreakers TEXT,
  three_year_vision TEXT,
  is_complete BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable Row Level Security
ALTER TABLE public.founder_ProfileProgressCircle ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own profile progress" 
ON public.founder_ProfileProgressCircle 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own profile progress" 
ON public.founder_ProfileProgressCircle 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile progress" 
ON public.founder_ProfileProgressCircle 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_founder_profile_progress_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_founder_profile_progress_updated_at
BEFORE UPDATE ON public.founder_ProfileProgressCircle
FOR EACH ROW
EXECUTE FUNCTION public.update_founder_profile_progress_updated_at();