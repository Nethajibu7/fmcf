-- Add parent_comment_id column to confession_comments table for threaded replies
ALTER TABLE public.confession_comments 
ADD COLUMN parent_comment_id UUID REFERENCES public.confession_comments(id) ON DELETE CASCADE;

-- Create index for better performance when querying threaded comments
CREATE INDEX idx_confession_comments_parent_comment_id ON public.confession_comments(parent_comment_id);

-- Create function to get threaded comments with proper nesting
CREATE OR REPLACE FUNCTION public.get_threaded_comments(confession_uuid uuid)
RETURNS TABLE(
  id uuid,
  user_id uuid,
  confession_id uuid,
  parent_comment_id uuid,
  message text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  user_name text,
  user_avatar text,
  reply_count bigint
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