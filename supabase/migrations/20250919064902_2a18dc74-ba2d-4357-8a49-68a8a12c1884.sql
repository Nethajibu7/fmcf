-- Create venture_requests table to track connection requests for ventures
CREATE TABLE public.venture_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  requester_id UUID NOT NULL,
  venture_id UUID NOT NULL,
  venture_owner_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(requester_id, venture_id)
);

-- Enable RLS
ALTER TABLE public.venture_requests ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view requests they made or received"
ON public.venture_requests
FOR SELECT
USING (auth.uid() = requester_id OR auth.uid() = venture_owner_id);

CREATE POLICY "Users can create venture requests"
ON public.venture_requests
FOR INSERT
WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Venture owners can update request status"
ON public.venture_requests
FOR UPDATE
USING (auth.uid() = venture_owner_id);

-- Create trigger for updated_at
CREATE TRIGGER update_venture_requests_updated_at
BEFORE UPDATE ON public.venture_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();