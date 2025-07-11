
import React from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Users, MessageCircle, CreditCard, Settings, LayoutDashboard, Building2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export const DashboardSidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">FMC</span>
          </div>
          <div>
            <h1 className="font-bold text-lg text-gray-900">FindMyCoFounder</h1>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 p-6">
        <nav className="space-y-2">
          <Button
            variant={isActive('/dashboard') ? 'secondary' : 'ghost'}
            className={`w-full justify-start ${
              isActive('/dashboard') 
                ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => navigate('/dashboard')}
          >
            <LayoutDashboard className="w-5 h-5 mr-3" />
            Dashboard
          </Button>
          
          <Button 
            variant={isActive('/dashboard/ventures') ? 'secondary' : 'ghost'}
            className={`w-full justify-start ${
              isActive('/dashboard/ventures') 
                ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => navigate('/dashboard/ventures')}
          >
            <Building2 className="w-5 h-5 mr-3" />
            Ventures
          </Button>
          
          <Button 
            variant={isActive('/connections') ? 'secondary' : 'ghost'}
            className={`w-full justify-start ${
              isActive('/connections') 
                ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => navigate('/connections')}
          >
            <MessageCircle className="w-5 h-5 mr-3" />
            Connections
          </Button>
          
          <Button 
            variant={isActive('/subscription') ? 'secondary' : 'ghost'}
            className={`w-full justify-start ${
              isActive('/subscription') 
                ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => navigate('/subscription')}
          >
            <CreditCard className="w-5 h-5 mr-3" />
            Subscription
          </Button>
        </nav>

        {/* Status Boxes */}
        <div className="mt-8 space-y-4">
          <div className="p-4 border border-gray-200 rounded-lg bg-white">
            <div className="text-center">
              <div className="text-sm font-medium text-gray-900">Connected Founder 0/10</div>
            </div>
          </div>
          
          <div className="p-4 border border-gray-200 rounded-lg bg-white">
            <div className="mb-3">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Ventures Matched</span>
                <span>0/25</span>
              </div>
              <Progress value={0} className="h-2" />
            </div>
            <p className="text-xs text-gray-500 text-center">
              Upgrade your plan for more founders/ventures
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
