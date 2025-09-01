import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Edit, BarChart3, TrendingUp, Users } from 'lucide-react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';

interface Venture {
  id: string;
  venture_name: string;
  industry?: string;
  business_model?: string[];
  target_market?: string;
  funding_stage?: string;
  team_size?: number;
  location?: string;
  revenue_model?: string;
  competitive_advantage?: string;
  growth_strategy?: string;
  tagline?: string;
  logo_url?: string;
  equity_range?: string;
  created_at: string;
}

const ViewVenture: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [venture, setVenture] = useState<Venture | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchVenture = async () => {
      if (!user || !id) return;

      try {
        const { data, error } = await supabase
          .from('ventures')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) {
          console.error('Error fetching venture:', error);
          navigate('/dashboard/ventures');
        } else {
          setVenture(data);
        }
      } catch (error) {
        console.error('Error fetching venture:', error);
        navigate('/dashboard/ventures');
      } finally {
        setLoading(false);
      }
    };

    fetchVenture();
  }, [user, id, navigate]);

  // Generate initials from venture name
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <div className="hidden lg:block">
          <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
            <DashboardSidebar />
          </div>
        </div>
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading venture details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!venture) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <div className="hidden lg:block">
          <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
            <DashboardSidebar />
          </div>
        </div>
        <div className="flex-1 lg:ml-64 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Venture not found</h2>
            <p className="text-gray-600 mb-4">The venture you're looking for doesn't exist or you don't have access to it.</p>
            <Button onClick={() => navigate('/dashboard/ventures')} className="bg-blue-600 hover:bg-blue-700">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Ventures
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Background Section */}
        <div 
          className="min-h-screen bg-cover bg-center bg-no-repeat relative"
          style={{ backgroundImage: `url(/lovable-uploads/46b6a495-b563-4fb1-ab66-e3b72c0630a0.png)` }}
        >
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/40"></div>
          
          {/* Content Container */}
          <div className="relative z-10 flex items-center justify-center min-h-screen p-8">
            {/* Main Card */}
            <Card className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
              {/* Header Section */}
              <div className="bg-white px-8 py-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Logo */}
                    <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center overflow-hidden">
                      {venture.logo_url ? (
                        <img 
                          src={venture.logo_url} 
                          alt={venture.venture_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-white text-lg font-bold">
                          {getInitials(venture.venture_name)}
                        </span>
                      )}
                    </div>
                    
                    <div>
                      {/* Industry Tag */}
                      <div className="mb-1">
                        <span className="text-sm text-blue-600 font-medium">
                          {venture.industry || 'Agritech'}
                        </span>
                      </div>
                      
                      {/* Venture Name */}
                      <h1 className="text-3xl font-bold text-gray-900">
                        {venture.venture_name}
                      </h1>
                      
                      {/* Tagline */}
                      <p className="text-gray-500 mt-1 text-lg">
                        {venture.tagline || venture.target_market || 'Smart Roots. Stronger Harvests.'}
                      </p>
                    </div>
                  </div>
                  
                  {/* Edit Button */}
                  <Button className="bg-black hover:bg-gray-800 text-white px-6 py-2.5 rounded-full flex items-center space-x-2">
                    <Edit className="h-4 w-4" />
                    <span>Edit Venture</span>
                  </Button>
                </div>
          </div>

              {/* Navigation Tabs */}
              <div className="px-8 border-b border-gray-100">
                <nav className="flex space-x-8">
                  {[
                    { id: 'overview', label: 'Overview', icon: BarChart3 },
                    { id: 'progress', label: 'Progress Trends', icon: TrendingUp },
                    { id: 'makers', label: 'Makers & Backers', icon: Users }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${
                        activeTab === tab.id
                          ? 'border-blue-600 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      <tab.icon className="h-4 w-4" />
                      <span className="font-medium">{tab.label}</span>
                    </button>
                  ))}
                </nav>
              </div>

              {/* Content Area */}
              <div className="px-8 py-8">
                {/* Key Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-gray-50 rounded-xl p-6 text-center">
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">
                      {venture.funding_stage || 'Pre-seed'}
                    </h3>
                    <p className="text-gray-500 font-medium">Funding Status</p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-6 text-center">
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">Live</h3>
                    <p className="text-gray-500 font-medium">Stage of Venture</p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-6 text-center">
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">
                      {venture.equity_range || '10 - 20%'}
                    </h3>
                    <p className="text-gray-500 font-medium">Equity Offered</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewVenture;