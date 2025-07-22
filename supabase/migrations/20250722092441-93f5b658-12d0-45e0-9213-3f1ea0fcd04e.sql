-- Update the notifications table check constraint to allow additional notification types
ALTER TABLE public.notifications DROP CONSTRAINT notifications_type_check;

-- Add the updated check constraint with all notification types
ALTER TABLE public.notifications ADD CONSTRAINT notifications_type_check 
CHECK (type IN ('connection_request', 'connection_accepted', 'hug', 'comment', 'mention', 'hug_on_your_liked_post'));