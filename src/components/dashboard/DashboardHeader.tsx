
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Mail, Bell } from 'lucide-react';

// interface DashboardHeaderProps {
//   userName?: string;
// }

interface UserProfileDropdownProps {
  displayName: string;
  userRole: string;
}

// export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ userName }) => {
export const UserProfileDropdown: React.FC<UserProfileDropdownProps> = ({
  displayName,
  userRole,
  }) => {
  // const displayName = userName || 'Friend';

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Search */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search venture/connections"
              className="pl-10 pr-4 py-2 w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Welcome Message */}
        <div className="flex-1 text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            Hello, {displayName}! 👋
            {displayName || 'User'}
          </h2>
          <p className="text-sm text-gray-600">
            Welcome back and let's create something amazing today
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" className="relative">
            <Mail className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
              2
            </span>
          </Button>
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
              5
            </span>
          </Button>
        </div>
      </div>
    </header>
  );
};
