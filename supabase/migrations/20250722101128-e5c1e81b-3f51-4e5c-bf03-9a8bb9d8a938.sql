-- Add confession_id field to notifications table to enable navigation to specific comments
ALTER TABLE public.notifications ADD COLUMN confession_id uuid;

-- Add comment to explain the new field
COMMENT ON COLUMN public.notifications.confession_id IS 'References the specific confession/message that triggered this notification';