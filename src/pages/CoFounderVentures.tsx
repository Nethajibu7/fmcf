import React from 'react';
import { CoFounderDashboardSidebar } from '@/components/dashboard/CoFounderDashboardSidebar';

const CoFounderVentures: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
          <CoFounderDashboardSidebar />
        </div>
      </div>

      {/* Main Content - Blank area */}
      <div className="flex-1 lg:ml-64">
        {/* This is intentionally blank as requested */}
      </div>
    </div>
  );
};

export default CoFounderVentures;