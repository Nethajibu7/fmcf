-- Add support for threaded replies in confession_comments
ALTER TABLE public.confession_comments 
ADD COLUMN parent_comment_id UUID REFERENCES public.confession_comments(id) ON DELETE CASCADE;

-- Create index for better performance on nested queries
CREATE INDEX idx_confession_comments_parent_id ON public.confession_comments(parent_comment_id);

-- Create function to get comment threads
CREATE OR REPLACE FUNCTION get_comment_thread(confession_uuid UUID)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  confession_id UUID,
  parent_comment_id UUID,
  message TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  user_name TEXT,
  user_avatar TEXT,
  reply_count BIGINT
) 
LANGUAGE plpgsql
STABLE SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  WITH RECURSIVE comment_tree AS (
    -- Base case: top-level comments
    SELECT 
      c.id,
      c.user_id,
      c.confession_id,
      c.parent_comment_id,
      c.message,
      c.created_at,
      c.updated_at,
      COALESCE(p.full_name, 'Anonymous') as user_name,
      p.avatar_url as user_avatar,
      0::bigint as reply_count
    FROM confession_comments c
    LEFT JOIN profiles p ON c.user_id = p.id
    WHERE c.confession_id = confession_uuid 
    AND c.parent_comment_id IS NULL
    
    UNION ALL
    
    -- Recursive case: replies
    SELECT 
      c.id,
      c.user_id,
      c.confession_id,
      c.parent_comment_id,
      c.message,
      c.created_at,
      c.updated_at,
      COALESCE(p.full_name, 'Anonymous') as user_name,
      p.avatar_url as user_avatar,
      0::bigint as reply_count
    FROM confession_comments c
    LEFT JOIN profiles p ON c.user_id = p.id
    INNER JOIN comment_tree ct ON c.parent_comment_id = ct.id
  )
  SELECT 
    ct.*,
    (SELECT COUNT(*) FROM confession_comments WHERE parent_comment_id = ct.id) as reply_count
  FROM comment_tree ct
  ORDER BY ct.created_at ASC;
END;
$$;

-- Create notification function for new comments
CREATE OR REPLACE FUNCTION create_comment_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  confession_owner_id UUID;
  commenter_name TEXT;
BEGIN
  -- Get the confession owner
  SELECT user_id INTO confession_owner_id
  FROM venture_confessions
  WHERE id = NEW.confession_id;
  
  -- Get the commenter's name
  SELECT COALESCE(full_name, email, 'Someone') INTO commenter_name
  FROM profiles
  WHERE id = NEW.user_id;
  
  -- Don't create notification if user is commenting on their own confession
  IF confession_owner_id = NEW.user_id THEN
    RETURN NEW;
  END IF;
  
  -- Create notification for confession owner
  INSERT INTO notifications (user_id, type, title, message, related_user_id)
  VALUES (
    confession_owner_id,
    'comment',
    '✨ New Comment',
    commenter_name || ' commented on your message!',
    NEW.user_id
  );
  
  RETURN NEW;
END;
$$;

-- Create trigger for comment notifications
CREATE TRIGGER trigger_comment_notification
  AFTER INSERT ON confession_comments
  FOR EACH ROW
  EXECUTE FUNCTION create_comment_notification();