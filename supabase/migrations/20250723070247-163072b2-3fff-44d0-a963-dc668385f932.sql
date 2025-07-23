-- Create cofounder profile questions table
CREATE TABLE public.cofounder_profile_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  collaboration_style TEXT,
  domain_interest TEXT,
  commitment_level TEXT,
  partnership_expectations TEXT,
  communication_preference TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create investor profile questions table  
CREATE TABLE public.investor_profile_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  preferred_sectors TEXT[],
  funding_range TEXT,
  engagement_level TEXT,
  investment_stage TEXT,
  geographic_focus TEXT,
  decision_timeline TEXT,
  portfolio_size TEXT,
  mentorship_involvement TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.cofounder_profile_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investor_profile_questions ENABLE ROW LEVEL SECURITY;

-- Create policies for cofounder profile questions
CREATE POLICY "Users can view their own cofounder questions" 
  ON public.cofounder_profile_questions 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cofounder questions" 
  ON public.cofounder_profile_questions 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cofounder questions" 
  ON public.cofounder_profile_questions 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own cofounder questions" 
  ON public.cofounder_profile_questions 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create policies for investor profile questions
CREATE POLICY "Users can view their own investor questions" 
  ON public.investor_profile_questions 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own investor questions" 
  ON public.investor_profile_questions 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own investor questions" 
  ON public.investor_profile_questions 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own investor questions" 
  ON public.investor_profile_questions 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Add triggers for automatic timestamp updates
CREATE TRIGGER update_cofounder_profile_questions_updated_at
  BEFORE UPDATE ON public.cofounder_profile_questions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_investor_profile_questions_updated_at
  BEFORE UPDATE ON public.investor_profile_questions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_cofounder_profile_questions_user_id ON public.cofounder_profile_questions(user_id);
CREATE INDEX idx_investor_profile_questions_user_id ON public.investor_profile_questions(user_id);