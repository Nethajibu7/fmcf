
-- Create a table for confession likes
CREATE TABLE public.confession_likes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  confession_id UUID REFERENCES public.venture_confessions(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, confession_id)
);

-- Create a table for confession comments
CREATE TABLE public.confession_comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  confession_id UUID REFERENCES public.venture_confessions(id) ON DELETE CASCADE NOT NULL,
  message TEXT NOT NULL CHECK (length(message) <= 500),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security (RLS) for confession_likes
ALTER TABLE public.confession_likes ENABLE ROW LEVEL SECURITY;

-- Create policies for confession_likes
CREATE POLICY "Anyone can view confession likes" 
  ON public.confession_likes 
  FOR SELECT 
  USING (true);

CREATE POLICY "Users can create their own likes" 
  ON public.confession_likes 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own likes" 
  ON public.confession_likes 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Add Row Level Security (RLS) for confession_comments
ALTER TABLE public.confession_comments ENABLE ROW LEVEL SECURITY;

-- Create policies for confession_comments
CREATE POLICY "Anyone can view confession comments" 
  ON public.confession_comments 
  FOR SELECT 
  USING (true);

CREATE POLICY "Users can create their own comments" 
  ON public.confession_comments 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own comments" 
  ON public.confession_comments 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments" 
  ON public.confession_comments 
  FOR DELETE 
  USING (auth.uid() = user_id);
