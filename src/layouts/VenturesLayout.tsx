import React from 'react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import venturesBanner from '@/assets/ventures-banner.jpg';

interface VenturesLayoutProps {
  children: React.ReactNode;
}

export const VenturesLayout: React.FC<VenturesLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex">
      {/* Fixed Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100 shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      {/* Main Content Area - No Header */}
      <div className="lg:ml-64 flex-1 flex flex-col min-h-screen">
        {/* Ventures Banner */}
        <div className="relative h-64 overflow-hidden">
          <img 
            src={venturesBanner} 
            alt="Ventures Banner" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/50 to-purple-900/50"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white">
              <h1 className="text-4xl font-bold mb-2">Your Ventures</h1>
              <p className="text-xl opacity-90">Manage and create your business ventures</p>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 bg-[#F7F5F6]">
          {children}
        </main>
      </div>
    </div>
  );
};