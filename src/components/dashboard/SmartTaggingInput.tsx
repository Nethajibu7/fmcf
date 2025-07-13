
import React, { useState, useRef, useEffect } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Smile } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Connection {
  id: string;
  full_name: string;
  avatar_url?: string;
  isRecent?: boolean;
}

interface SmartTaggingInputProps {
  currentUserName: string;
  currentUserId: string;
  onSubmit: (comment: string, mentionedUsers: string[]) => void;
  placeholder?: string;
}

export const SmartTaggingInput: React.FC<SmartTaggingInputProps> = ({
  currentUserName,
  currentUserId,
  onSubmit,
  placeholder = "Write a comment... Use @username to mention someone 💬"
}) => {
  const { user } = useAuth();
  const [comment, setComment] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [filteredConnections, setFilteredConnections] = useState<Connection[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [mentionStart, setMentionStart] = useState(-1);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch connections
  useEffect(() => {
    const fetchConnections = async () => {
      if (!user) return;

      try {
        // Get accepted connections
        const { data: connectionsData, error: connectionsError } = await supabase
          .from('connections')
          .select('requester_id, recipient_id')
          .or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`)
          .eq('status', 'accepted');

        if (connectionsError) {
          console.error('Error fetching connections:', connectionsError);
          return;
        }

        // Extract connected user IDs
        const connectedUserIds = connectionsData?.map(conn => 
          conn.requester_id === user.id ? conn.recipient_id : conn.requester_id
        ) || [];

        if (connectedUserIds.length === 0) {
          setConnections([]);
          return;
        }

        // Fetch user details from onboarding_data
        const { data: userData, error: userError } = await supabase
          .from('onboarding_data')
          .select('user_id, full_name')
          .in('user_id', connectedUserIds);

        if (userError) {
          console.error('Error fetching user data:', userError);
          return;
        }

        // Fetch profiles for avatar URLs
        const { data: profileData } = await supabase
          .from('profiles')
          .select('id, avatar_url')
          .in('id', connectedUserIds);

        // Combine data and prioritize recent connections (mock recent for now)
        const connectionsWithDetails = userData?.map(user => ({
          id: user.user_id,
          full_name: user.full_name,
          avatar_url: profileData?.find(p => p.id === user.user_id)?.avatar_url,
          isRecent: Math.random() > 0.7 // Mock recent connections
        })) || [];

        // Sort by recent connections first
        connectionsWithDetails.sort((a, b) => {
          if (a.isRecent && !b.isRecent) return -1;
          if (!a.isRecent && b.isRecent) return 1;
          return a.full_name.localeCompare(b.full_name);
        });

        setConnections(connectionsWithDetails);
      } catch (error) {
        console.error('Error:', error);
      }
    };

    fetchConnections();
  }, [user]);

  // Handle text change and detect @ mentions
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart;
    
    setComment(value);
    setCursorPosition(cursorPos);

    // Check for @ symbol before cursor
    const textBeforeCursor = value.substring(0, cursorPos);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    
    if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.substring(lastAtIndex + 1);
      const hasSpaceAfterAt = textAfterAt.includes(' ');
      
      if (!hasSpaceAfterAt) {
        setMentionStart(lastAtIndex);
        const searchTerm = textAfterAt.toLowerCase();
        const filtered = connections.filter(conn => 
          conn.full_name.toLowerCase().includes(searchTerm)
        );
        setFilteredConnections(filtered);
        setShowDropdown(filtered.length > 0);
        setSelectedIndex(0);
      } else {
        setShowDropdown(false);
      }
    } else {
      setShowDropdown(false);
    }
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < filteredConnections.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : filteredConnections.length - 1
        );
        break;
      case 'Enter':
      case 'Tab':
        e.preventDefault();
        if (filteredConnections[selectedIndex]) {
          selectConnection(filteredConnections[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowDropdown(false);
        break;
    }
  };

  // Select a connection from dropdown
  const selectConnection = (connection: Connection) => {
    if (mentionStart === -1) return;

    const beforeMention = comment.substring(0, mentionStart);
    const afterCursor = comment.substring(cursorPosition);
    const newComment = `${beforeMention}@${connection.full_name} ${afterCursor}`;
    
    setComment(newComment);
    setShowDropdown(false);
    
    // Focus back to textarea
    setTimeout(() => {
      if (textareaRef.current) {
        const newCursorPos = mentionStart + connection.full_name.length + 2;
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  };

  const extractMentions = (text: string): string[] => {
    const mentionRegex = /@(\w+(?:\s+\w+)*)/g;
    const mentions: string[] = [];
    let match;
    
    while ((match = mentionRegex.exec(text)) !== null) {
      mentions.push(match[1]);
    }
    
    return mentions;
  };

  const handleSubmit = () => {
    if (!comment.trim()) return;
    
    const mentionedUsers = extractMentions(comment);
    onSubmit(comment.trim(), mentionedUsers);
    setComment('');
    setShowDropdown(false);
  };

  return (
    <div className="relative">
      <div className="flex space-x-3 bg-gray-50 rounded-lg p-3">
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-gradient-to-r from-green-500 to-blue-600 text-white text-xs">
            {currentUserName.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 flex space-x-2">
          <div className="relative flex-1">
            <Textarea
              ref={textareaRef}
              placeholder={placeholder}
              value={comment}
              onChange={handleTextChange}
              onKeyDown={handleKeyDown}
              className="min-h-[60px] resize-none border-gray-200 focus:border-blue-300 rounded-lg bg-white"
            />
            
            {/* Dropdown */}
            {showDropdown && (
              <div 
                ref={dropdownRef}
                className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto z-50 animate-fade-in"
              >
                {filteredConnections.length > 0 ? (
                  <div className="py-2">
                    {filteredConnections.map((connection, index) => (
                      <div
                        key={connection.id}
                        className={`flex items-center space-x-3 px-4 py-2 cursor-pointer transition-colors duration-150 ${
                          index === selectedIndex 
                            ? 'bg-blue-50 border-l-2 border-blue-500' 
                            : 'hover:bg-gray-50'
                        }`}
                        onClick={() => selectConnection(connection)}
                        title={`Click to tag @${connection.full_name}`}
                      >
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-600 text-white text-xs">
                            {connection.full_name.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-gray-900">
                              {connection.full_name}
                            </span>
                            {connection.isRecent && (
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                                Recent
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-4 px-4 text-center text-gray-500">
                    <div className="text-sm">No connections found 🥲</div>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="flex flex-col space-y-2">
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={!comment.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-200 hover:scale-105"
            >
              <Send className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" className="text-gray-500 hover:text-gray-700">
              <Smile className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
