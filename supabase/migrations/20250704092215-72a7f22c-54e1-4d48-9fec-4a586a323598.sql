
-- Create a table for venture confessions
CREATE TABLE public.venture_confessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  message TEXT NOT NULL CHECK (length(message) <= 300),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security (RLS)
ALTER TABLE public.venture_confessions ENABLE ROW LEVEL SECURITY;

-- Create policy that allows users to SELECT all confessions (public reading)
CREATE POLICY "Anyone can view confessions" 
  ON public.venture_confessions 
  FOR SELECT 
  USING (true);

-- Create policy that allows users to INSERT their own confessions
CREATE POLICY "Users can create their own confessions" 
  ON public.venture_confessions 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create policy that allows users to UPDATE their own confessions
CREATE POLICY "Users can update their own confessions" 
  ON public.venture_confessions 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create policy that allows users to DELETE their own confessions
CREATE POLICY "Users can delete their own confessions" 
  ON public.venture_confessions 
  FOR DELETE 
  USING (auth.uid() = user_id);
