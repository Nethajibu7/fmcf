import React from 'react';
import { CoFounderDashboardSidebar } from '@/components/dashboard/CoFounderDashboardSidebar';
import { CoFounderHeader } from '@/components/cofounder/CoFounderHeader';

export default function CoFounderDashboard() {
  return (
    <div className="min-h-screen bg-gray-50">
      <CoFounderDashboardSidebar />
      
      <div className="flex-1 lg:ml-64">
        <CoFounderHeader />
        
        <div className="p-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Co-Founder Dashboard
            </h1>
            <p className="text-gray-600">
              Welcome to your co-founder dashboard. This is your central hub for managing your journey.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}