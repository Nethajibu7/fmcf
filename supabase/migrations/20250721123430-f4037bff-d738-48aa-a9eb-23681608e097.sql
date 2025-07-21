-- Create response tables for each role's questionnaire responses
CREATE TABLE public.founder_questionnaire_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  question_id UUID NOT NULL REFERENCES public.founder_questions(id) ON DELETE CASCADE,
  response TEXT NOT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, question_id)
);

CREATE TABLE public.cofounder_questionnaire_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  question_id UUID NOT NULL REFERENCES public.cofounder_questions(id) ON DELETE CASCADE,
  response TEXT NOT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, question_id)
);

CREATE TABLE public.investor_questionnaire_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  question_id UUID NOT NULL REFERENCES public.investor_questions(id) ON DELETE CASCADE,
  response TEXT NOT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, question_id)
);

-- Enable RLS on all response tables
ALTER TABLE public.founder_questionnaire_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cofounder_questionnaire_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investor_questionnaire_responses ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for founder responses
CREATE POLICY "Users can view their own founder responses" 
  ON public.founder_questionnaire_responses 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own founder responses" 
  ON public.founder_questionnaire_responses 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own founder responses" 
  ON public.founder_questionnaire_responses 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own founder responses" 
  ON public.founder_questionnaire_responses 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create RLS policies for cofounder responses
CREATE POLICY "Users can view their own cofounder responses" 
  ON public.cofounder_questionnaire_responses 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cofounder responses" 
  ON public.cofounder_questionnaire_responses 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cofounder responses" 
  ON public.cofounder_questionnaire_responses 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own cofounder responses" 
  ON public.cofounder_questionnaire_responses 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create RLS policies for investor responses
CREATE POLICY "Users can view their own investor responses" 
  ON public.investor_questionnaire_responses 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own investor responses" 
  ON public.investor_questionnaire_responses 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own investor responses" 
  ON public.investor_questionnaire_responses 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own investor responses" 
  ON public.investor_questionnaire_responses 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Add updated_at triggers for all response tables
CREATE TRIGGER update_founder_questionnaire_responses_updated_at
  BEFORE UPDATE ON public.founder_questionnaire_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cofounder_questionnaire_responses_updated_at
  BEFORE UPDATE ON public.cofounder_questionnaire_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_investor_questionnaire_responses_updated_at
  BEFORE UPDATE ON public.investor_questionnaire_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();