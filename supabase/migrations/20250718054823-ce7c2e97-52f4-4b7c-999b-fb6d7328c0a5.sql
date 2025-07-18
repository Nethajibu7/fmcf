-- Create a table for investor confessions
CREATE TABLE public.investor_confessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  message TEXT NOT NULL CHECK (length(message) <= 600),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.investor_confessions ENABLE ROW LEVEL SECURITY;

-- Create policies for investor confessions
CREATE POLICY "Anyone can view investor confessions" 
  ON public.investor_confessions 
  FOR SELECT 
  USING (true);

CREATE POLICY "Users can create their own investor confessions" 
  ON public.investor_confessions 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own investor confessions" 
  ON public.investor_confessions 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own investor confessions" 
  ON public.investor_confessions 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_investor_confessions_updated_at
  BEFORE UPDATE ON public.investor_confessions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();