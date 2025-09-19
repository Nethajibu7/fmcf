import React from 'react';
import { ModernDashboardSidebar } from '@/components/dashboard/ModernDashboardSidebar';

const SidebarDemo: React.FC = () => {
  return (
    <div className="min-h-screen flex w-full bg-background">
      <ModernDashboardSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-foreground mb-6">
            Modern Dashboard Sidebar Demo
          </h1>
          
          <div className="grid gap-6 md:grid-cols-2">
            <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
              <h2 className="text-xl font-semibold text-foreground mb-4">Features</h2>
              <ul className="space-y-2 text-muted-foreground">
                <li>✅ Collapsible sidebar with toggle button</li>
                <li>✅ Smooth animations and transitions</li>
                <li>✅ Modern, clean design with rounded corners</li>
                <li>✅ Active state highlighting</li>
                <li>✅ Responsive design (desktop & tablet)</li>
                <li>✅ Icon-only mode when collapsed</li>
                <li>✅ Hover effects on menu items</li>
                <li>✅ User profile section with avatar</li>
              </ul>
            </div>
            
            <div className="bg-card rounded-lg p-6 border border-border shadow-sm">
              <h2 className="text-xl font-semibold text-foreground mb-4">Try It Out</h2>
              <p className="text-muted-foreground mb-4">
                Click the toggle button in the sidebar to collapse/expand it and see the smooth animations in action.
              </p>
              <p className="text-muted-foreground">
                Navigate between different menu items to see the active state highlighting.
              </p>
            </div>
          </div>
          
          <div className="mt-8 bg-card rounded-lg p-6 border border-border shadow-sm">
            <h2 className="text-xl font-semibold text-foreground mb-4">Design System</h2>
            <p className="text-muted-foreground mb-4">
              This sidebar component follows the project's design system using semantic tokens for colors, 
              spacing, and typography. It adapts automatically to light and dark modes.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="text-center">
                <div className="w-8 h-8 bg-primary rounded mx-auto mb-2"></div>
                <span className="text-sm text-muted-foreground">Primary</span>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 bg-accent rounded mx-auto mb-2"></div>
                <span className="text-sm text-muted-foreground">Accent</span>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 bg-muted rounded mx-auto mb-2"></div>
                <span className="text-sm text-muted-foreground">Muted</span>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 bg-border rounded mx-auto mb-2"></div>
                <span className="text-sm text-muted-foreground">Border</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SidebarDemo;