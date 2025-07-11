
import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';
import { SubscriptionModal } from '@/components/subscription/SubscriptionModal';

const Subscription: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Auto-open modal when page loads
  useEffect(() => {
    setIsModalOpen(true);
  }, []);

  const silverFeatures = [
    '30 connection requests per month',
    'Priority in matching algorithm',
    '"Boost" feature to increase visibility',
    'Enhanced profile view',
    'Email support with faster response'
  ];

  const goldFeatures = [
    '50 connection requests per month',
    'Top priority in matching algorithm',
    'Virtual meeting scheduler integration',
    'Premium profile view',
    'Priority customer support'
  ];

  const currentPlanFeatures = [
    '10 monthly connections to your network',
    'Basic profile view'
  ];

  const handleGetStarted = (plan: string) => {
    console.log(`Getting started with ${plan} plan`);
    // TODO: Implement subscription logic
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Subscription Modal */}
      <SubscriptionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />

      {/* Fixed Left Sidebar */}
      <div className="hidden lg:block">
        <div className="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100 shadow-sm z-20">
          <DashboardSidebar />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="lg:ml-64 flex-1 flex flex-col min-h-screen">
        {/* Page Content */}
        <main className="flex-1 bg-gray-50 py-12 px-6">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Find Your Perfect Plan
              </h1>
              <p className="text-lg text-gray-600">
                Discover the ideal plan to fuel your growth.
              </p>
            </div>

            {/* Billing Toggle */}
            <div className="flex justify-center mb-12">
              <div className="bg-white rounded-lg p-1 shadow-sm border">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-6 py-2 rounded-md font-medium transition-all ${
                    billingCycle === 'monthly'
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingCycle('yearly')}
                  className={`px-6 py-2 rounded-md font-medium transition-all ${
                    billingCycle === 'yearly'
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Yearly
                </button>
              </div>
            </div>

            {/* Current Plan Section */}
            <div className="mb-12">
              <div className="bg-white rounded-lg p-6 shadow-sm border flex justify-between mx-auto" style={{ maxWidth: '63rem' }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 font-bold text-xl">FMC</span>
                    </div>
                    {/* <div>
                      <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                        Current Plan
                      </Badge>
                      <h3 className="text-xl font-bold text-gray-900">Basic Plan - FREE Forever</h3>
                    </div> */}
                    <div className="flex items-center gap-2">
  <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200 flex items-center gap-1">
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 52 24" fill="none">
      <path d="M11.1856 17.7395C12.0993 17.5724...Z" fill="url(#paint0_linear_1075_40974)" />
      <path d="M51.0724 22.7371C49.1614 19.8139...Z" fill="url(#paint1_linear_1075_40974)" />
      <path d="M33.6041 14.9148C33.8196 14.796...Z" fill="url(#paint2_linear_1075_40974)" />
      <defs>
        <linearGradient id="paint0_linear_1075_40974" x1="0" y1="11.9303" x2="18.8594" y2="11.9303" gradientUnits="userSpaceOnUse">
          <stop stopColor="#205CD3" />
          <stop offset="1" stopColor="#6734F3" />
        </linearGradient>
        <linearGradient id="paint1_linear_1075_40974" x1="32.7441" y1="11.9303" x2="51.6091" y2="11.9303" gradientUnits="userSpaceOnUse">
          <stop stopColor="#205CD3" />
          <stop offset="1" stopColor="#6734F3" />
        </linearGradient>
        <linearGradient id="paint2_linear_1075_40974" x1="20.7285" y1="12" x2="33.8363" y2="12" gradientUnits="userSpaceOnUse">
          <stop stopColor="#205CD3" />
          <stop offset="1" stopColor="#6734F3" />
        </linearGradient>
      </defs>
    </svg>
    Current Plan
  </Badge>

  <h3 className="text-xl font-bold text-gray-900">Basic Plan - FREE Forever</h3>
</div>

                  </div>
                </div>
                <div className="grid gap-4">
                  {currentPlanFeatures.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <Check className="w-5 h-5 text-green-500" />
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Subscription Plans */}
            <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {/* Silver Plan */}
              <div className="bg-gray-800 text-white rounded-2xl p-8 shadow-lg">
                <div className="mb-6">
                  <div className="w-16 h-12 rounded-lg flex items-center justify-center mb-4">
                      <img 
                    src="/lovable-uploads/31079f5e-2f59-4f91-b6fd-d4f03c26fcea.png" 
                    alt="Gold logo" 
                    className="w-12 h-6 mx-auto"
                  />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Silver</h3>
                  <p className="text-gray-300 mb-6">Start building your venture network today</p>
                  
                  <div className="mb-6">
                    <span className="text-4xl font-bold">
                      ${billingCycle === 'monthly' ? '34' : '340'}
                    </span>
                    <span className="text-gray-300 ml-2">
                      per {billingCycle === 'monthly' ? 'month' : 'year'}
                    </span>
                  </div>
                </div>

                <div className="border-t border-gray-700 pt-6 mb-8">
                  <div className="space-y-4">
                    {silverFeatures.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                        <span className="text-gray-200">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={() => handleGetStarted('Silver')}
                  className="w-full bg-gray-600 hover:bg-gray-500 text-white font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-105"
                >
                  Get Started
                </Button>
              </div>

              {/* Gold Plan */}
              <div className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-gray-900 rounded-2xl p-8 shadow-lg relative">
                <Badge className="absolute top-4 right-4 bg-yellow-800 text-yellow-100 hover:bg-yellow-800">
                  Best value
                </Badge>
                
                <div className="mb-6">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <img 
                    src="/lovable-uploads/f90dce80-ee57-4e5d-a3aa-c15fa0aed237.png" 
                    alt="Silver logo" 
                    className="w-16 h-6"
                  />
                </div>
                  <h3 className="text-2xl font-bold mb-2 text-yellow-900">Gold</h3>
                  <p className="text-yellow-800 mb-6">Scale your connections and grow faster</p>
                  
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-yellow-900">
                      ${billingCycle === 'monthly' ? '56' : '560'}
                    </span>
                    <span className="text-yellow-800 ml-2">
                      per {billingCycle === 'monthly' ? 'month' : 'year'}
                    </span>
                  </div>
                </div>

                <div className="border-t border-yellow-700 pt-6 mb-8">
                  <div className="space-y-4">
                    {goldFeatures.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <Check className="w-5 h-5 text-yellow-900 flex-shrink-0" />
                        <span className="text-yellow-900">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={() => handleGetStarted('Gold')}
                  className="w-full bg-yellow-800 hover:bg-yellow-900 text-yellow-100 font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-105"
                >
                  Get Started
                </Button>
              </div>
            </div>

            {/* Button to reopen modal */}
            <div className="text-center mt-8">
              <Button
                onClick={() => setIsModalOpen(true)}
                variant="outline"
                className="px-6 py-2"
              >
                View Special Offer
              </Button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Subscription;
