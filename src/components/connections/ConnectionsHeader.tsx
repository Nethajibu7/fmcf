
import React from 'react';
import { Search, Bell, MessageCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface ConnectionsHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const ConnectionsHeader: React.FC<ConnectionsHeaderProps> = ({
  searchQuery,
  onSearchChange
}) => {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Search Connections"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10 bg-gray-50 border-gray-200"
            />
          </div>
        </div>
        
        <div className="flex items-center space-x-4 ml-6">
          <Button variant="ghost" size="icon" className="relative">
            <MessageCircle className="h-5 w-5 text-gray-600" />
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">
              3
            </span>
          </Button>
          
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5 text-gray-600" />
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              6
            </span>
          </Button>
        </div>
      </div>
      
      <div className="mt-4">
          <h2 className="text-xl font-semibold text-gray-900">
              Hello, {loading ? '...' : displayName}
            </h2>
        <p className="text-gray-600 mt-1">Connections create opportunities.</p>
      </div>
    </header>
  );
};
