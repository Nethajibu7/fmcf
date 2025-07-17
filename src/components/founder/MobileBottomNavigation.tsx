import React from 'react';
import { LayoutDashboard, Briefcase, Plus, Users, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate, useLocation } from 'react-router-dom';

export const MobileBottomNavigation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    {
      icon: LayoutDashboard,
      label: 'Dashboard',
      path: '/dashboard',
      active: location.pathname === '/dashboard'
    },
    {
      icon: Briefcase,
      label: 'Ventures',
      path: '/ventures',
      active: location.pathname === '/ventures'
    },
    {
      icon: Plus,
      label: 'Create',
      path: '/create',
      active: false,
      isCreate: true
    },
    {
      icon: Users,
      label: 'Connections',
      path: '/connections',
      active: location.pathname === '/connections'
    },
    {
      icon: MessageSquare,
      label: 'Messages',
      path: '/messages',
      active: location.pathname === '/messages'
    }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 z-50 max-w-sm mx-auto sm:max-w-md">
      <div className="flex items-center justify-around">
        {navItems.map((item) => (
          <Button
            key={item.label}
            variant="ghost"
            size="sm"
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg ${
              item.active 
                ? 'text-primary bg-primary/10' 
                : item.isCreate
                ? 'text-white bg-primary hover:bg-primary/90'
                : 'text-gray-600 hover:text-primary hover:bg-primary/5'
            }`}
          >
            <item.icon className={`h-5 w-5 ${item.isCreate ? 'text-white' : ''}`} />
            <span className={`text-xs font-medium ${item.isCreate ? 'text-white' : ''}`}>
              {item.label}
            </span>
          </Button>
        ))}
      </div>
    </nav>
  );
};