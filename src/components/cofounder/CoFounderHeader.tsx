import React from 'react';
import { Search } from 'lucide-react';
import { NotificationDropdown } from '@/components/notifications/NotificationDropdown';
import { MessageNotificationDropdown } from '@/components/messaging/MessageNotificationDropdown';
import { ProfileProgressCircle } from '@/components/dashboard/ProfileProgressCircle';

export const CoFounderHeader: React.FC = () => {
  return (
    <header className="bg-[#F7F5F6] px-6 py-4 border border-[#EFF6FF]">
      <div className="flex items-center justify-between">
        <div className="relative">
          <form className="bg-white border-blue-50 border flex items-center gap-7 text-base text-gray-600 font-normal px-[30px] rounded-[100px] border-solid max-md:px-5">
            <Search className="h-5 w-5 text-purple-600" />
            <label htmlFor="search-input" className="sr-only">Search venture/connections</label>
            <input
              id="search-input"
              type="search"
              placeholder="Search venture/connections..."
              className="border-blue-50 basis-auto grow shrink border-solid bg-transparent py-[18px] outline-none min-w-[350px]"
              aria-label="Search ventures and connections"
              disabled
            />
          </form>
        </div>

        <div className="flex-1 text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            Hello, Co-Founder!
          </h2>
          <p className="text-sm text-gray-600">
            Welcome back and let's create something today
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <ProfileProgressCircle size={48} strokeWidth={3} />
          <MessageNotificationDropdown onOpenChat={() => {}} />
          <NotificationDropdown unreadCount={0} />
        </div>
      </div>
    </header>
  );
};