-- Allow public viewing of ventures for the ViewVenture page
CREATE POLICY "Allow public viewing of ventures" 
ON public.ventures 
FOR SELECT 
USING (true);