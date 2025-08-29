import React, { useState, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Heart, MessageCircle, Edit3, Trash2, Send, Smile } from 'lucide-react';

interface Comment {
  id: string;
  message: string;
  user_id: string;
  confession_id: string;
  created_at: string;
  user_name: string;
  user_avatar: string;
  parent_comment_id?: string;
  reply_count: number;
}

interface CommentsListProps {
  comments: Comment[];
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
  onReply: (commentId: string, message: string, mentions: string[]) => void;
  onEditComment?: (commentId: string, newMessage: string) => void;
  onDeleteComment?: (commentId: string) => void;
}

export const CommentsList: React.FC<CommentsListProps> = ({
  comments,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  onReply,
  onEditComment,
  onDeleteComment,
}) => {
  const [replyingToCommentId, setReplyingToCommentId] = useState<string | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [deleteCommentId, setDeleteCommentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const extractMentions = (text: string): string[] => {
    const mentions = text.match(/@(\w+)/g);
    return mentions ? mentions.map(mention => mention.slice(1)) : [];
  };

  const handleReplySubmit = (commentId: string) => {
    if (!replyText.trim()) return;
    
    const mentions = extractMentions(replyText);
    onReply(commentId, replyText.trim(), mentions);
    setReplyText('');
    setReplyingToCommentId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, commentId: string) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleReplySubmit(commentId);
    }
  };

  const handleEditSubmit = (commentId: string) => {
    if (!editText.trim() || !onEditComment) return;
    
    onEditComment(commentId, editText.trim());
    setEditText('');
    setEditingCommentId(null);
  };

  const handleDeleteConfirm = () => {
    if (!deleteCommentId || !onDeleteComment) return;
    
    onDeleteComment(deleteCommentId);
    setDeleteCommentId(null);
  };

  const insertEmoji = (emoji: string) => {
    const textarea = textareaRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const currentText = replyText;
      const newText = currentText.substring(0, start) + emoji + currentText.substring(end);
      setReplyText(newText);
      
      // Set cursor position after emoji
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + emoji.length, start + emoji.length);
      }, 0);
    }
    setShowEmojiPicker(false);
  };

  const commonEmojis = [
    '😀', '😂', '😍', '🤔', '👍', '👎', '❤️', '🔥', '💯', '🎉',
    '😎', '🤝', '👏', '🚀', '💪', '🙌', '✨', '💡', '🎯', '🏆',
    '😅', '🤗', '🙏', '👀', '💰', '📈', '🌟', '⚡', '💼', '🎊'
  ];

  const renderCommentWithMentions = (text: string) => {
    const mentionRegex = /@(\w+)/g;
    const parts = text.split(mentionRegex);
    
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return (
          <span key={index} className="text-blue-600 font-medium hover:text-blue-800 cursor-pointer">
            @{part}
          </span>
        );
      }
      return part;
    });
  };

  const topLevelComments = comments.filter(comment => !comment.parent_comment_id);
  const replies = comments.filter(comment => comment.parent_comment_id);
  
  const repliesByParent = replies.reduce((acc, reply) => {
    if (!acc[reply.parent_comment_id!]) {
      acc[reply.parent_comment_id!] = [];
    }
    acc[reply.parent_comment_id!].push(reply);
    return acc;
  }, {} as { [parentId: string]: Comment[] });

  const renderComment = (comment: Comment, isReply = false) => (
    <div key={comment.id} className={`${isReply ? 'pl-12 mt-4' : ''}`}>
      <div className="flex space-x-3">
        <Avatar className="h-8 w-8">
          <AvatarImage src={comment.user_avatar} alt={comment.user_name} />
          <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-600 text-white text-xs">
            {comment.user_name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <span className="font-medium text-sm text-gray-900">{comment.user_name}</span>
            <span className="text-xs text-gray-500">
              {new Date(comment.created_at).toLocaleDateString()}
            </span>
          </div>
          
          {editingCommentId === comment.id ? (
            <div className="space-y-2">
              <Textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="min-h-[60px] resize-none text-sm"
              />
              <div className="flex space-x-2">
                <Button size="sm" onClick={() => handleEditSubmit(comment.id)}>
                  Save
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => {
                    setEditingCommentId(null);
                    setEditText('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-800 leading-relaxed mb-2">
              {renderCommentWithMentions(comment.message)}
            </p>
          )}
          
          {!isReply && (
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <button 
                onClick={() => setReplyingToCommentId(replyingToCommentId === comment.id ? null : comment.id)}
                className="flex items-center space-x-1 hover:text-blue-600"
              >
                <MessageCircle className="h-3 w-3" />
                <span>Reply</span>
              </button>
              
              {comment.user_id === currentUserId && (
                <>
                  <button 
                    onClick={() => {
                      setEditingCommentId(comment.id);
                      setEditText(comment.message);
                    }}
                    className="flex items-center space-x-1 hover:text-blue-600"
                  >
                    <Edit3 className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                  
                  <button 
                    onClick={() => setDeleteCommentId(comment.id)}
                    className="flex items-center space-x-1 hover:text-red-600"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Delete</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      
      {!isReply && replyingToCommentId === comment.id && (
        <div className="mt-3 pl-11">
          <div className="flex space-x-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={currentUserAvatar} alt={currentUserName} />
              <AvatarFallback className="bg-gradient-to-r from-green-500 to-blue-600 text-white text-xs">
                {currentUserName.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-2">
              <div className="relative">
                <Textarea
                  ref={textareaRef}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  className="min-h-[60px] resize-none text-sm"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleReplySubmit(comment.id);
                    }
                  }}
                />
                {showEmojiPicker && (
                  <div className="absolute bottom-full mb-2 left-0 bg-background border border-border rounded-lg shadow-lg p-3 z-50 w-80">
                    <div className="grid grid-cols-10 gap-1">
                      {commonEmojis.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => insertEmoji(emoji)}
                          className="p-2 hover:bg-muted rounded text-lg transition-colors"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  onClick={() => handleReplySubmit(comment.id)}
                  disabled={!replyText.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Send className="h-3 w-3" />
                </Button>
                <button
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="p-2 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
                >
                  <Smile className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4 max-h-96 overflow-y-auto">
      {topLevelComments.map((comment) => (
        <div key={comment.id}>
          {renderComment(comment)}
          
          {repliesByParent[comment.id] && (
            <div className="space-y-3 mt-4">
              {repliesByParent[comment.id].map((reply) => 
                renderComment(reply, true)
              )}
            </div>
          )}
        </div>
      ))}
      
      <AlertDialog open={deleteCommentId !== null} onOpenChange={() => setDeleteCommentId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Comment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this comment? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};