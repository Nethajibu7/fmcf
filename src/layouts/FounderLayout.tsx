
import React from 'react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import UserProfileDropdown from '@/components/dashboard/UserProfileDropdown';

interface FounderLayoutProps {
  children: React.ReactNode;
  CustomSidebar?: React.ComponentType<{}>;
  onProfileComplete?: () => void;
}

export const FounderLayout: React.FC<FounderLayoutProps> = ({ children, CustomSidebar, onProfileComplete }) => {
  const SidebarComponent = CustomSidebar || DashboardSidebar;
  return (
    <div className="min-h-screen flex">
      {/* Fixed Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100 shadow-sm z-20">
          <SidebarComponent />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="lg:ml-64 flex-1 flex flex-col min-h-screen">
        {/* Fixed Header */}
        <div className="sticky top-0 z-10">
          <DashboardHeader onProfileComplete={onProfileComplete} />
        </div>

        {/* Page Content */}
        <main className="flex-1 bg-[#F7F5F6]">
          {children}
        </main>
      </div>
    </div>
  );
};
