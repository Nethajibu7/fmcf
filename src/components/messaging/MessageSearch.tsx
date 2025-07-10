
import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface MessageSearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const MessageSearch: React.FC<MessageSearchProps> = ({
  searchQuery,
  onSearchChange
}) => {
  return (
    <div className="p-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search messages"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 bg-muted/50 border-0 rounded-xl focus:bg-background transition-colors"
        />
      </div>
    </div>
  );
};
