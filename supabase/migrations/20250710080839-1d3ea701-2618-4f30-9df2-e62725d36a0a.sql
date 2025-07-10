
-- Update RLS policies to allow connected users to see each other's content

-- Update pitchdeck_slides policy to include connected users
DROP POLICY IF EXISTS "Users can view their own pitchdeck slides" ON public.pitchdeck_slides;
CREATE POLICY "Users can view their own and connected users pitchdeck slides" 
  ON public.pitchdeck_slides 
  FOR SELECT 
  USING (
    auth.uid() = user_id OR 
    EXISTS (
      SELECT 1 FROM public.connections 
      WHERE ((requester_id = auth.uid() AND recipient_id = user_id) OR 
             (recipient_id = auth.uid() AND requester_id = user_id)) 
      AND status = 'accepted'
    )
  );

-- Update venture_confessions policy to include connected users
DROP POLICY IF EXISTS "Anyone can view confessions" ON public.venture_confessions;
CREATE POLICY "Users can view their own and connected users confessions" 
  ON public.venture_confessions 
  FOR SELECT 
  USING (
    auth.uid() = user_id OR 
    EXISTS (
      SELECT 1 FROM public.connections 
      WHERE ((requester_id = auth.uid() AND recipient_id = user_id) OR 
             (recipient_id = auth.uid() AND requester_id = user_id)) 
      AND status = 'accepted'
    )
  );

-- Update venture_weather_updates policy to include connected users
DROP POLICY IF EXISTS "Users can view their own weather updates" ON public.venture_weather_updates;
CREATE POLICY "Users can view their own and connected users weather updates" 
  ON public.venture_weather_updates 
  FOR SELECT 
  USING (
    auth.uid() = user_id OR 
    EXISTS (
      SELECT 1 FROM public.connections 
      WHERE ((requester_id = auth.uid() AND recipient_id = user_id) OR 
             (recipient_id = auth.uid() AND requester_id = user_id)) 
      AND status = 'accepted'
    )
  );

-- Enable realtime updates for all tables
ALTER TABLE public.pitchdeck_slides REPLICA IDENTITY FULL;
ALTER TABLE public.venture_confessions REPLICA IDENTITY FULL;
ALTER TABLE public.venture_weather_updates REPLICA IDENTITY FULL;
ALTER TABLE public.connections REPLICA IDENTITY FULL;

-- Add tables to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.pitchdeck_slides;
ALTER PUBLICATION supabase_realtime ADD TABLE public.venture_confessions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.venture_weather_updates;
ALTER PUBLICATION supabase_realtime ADD TABLE public.connections;
