
import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TicketCheck } from 'lucide-react';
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
            <div className="text-center mb-8">
              <h3 className="text-4xl font-bold text-gray-900 mb-4">
                Find Your Perfect Plan
              </h3>
              <p className="text-lg text-gray-600">
                Discover the ideal plan to fuel your growth.
              </p>
            </div>

            {/* Billing Toggle */}
            <div className="flex justify-center mb-12">
              <div className="bg-white rounded-[10px] p-2 shadow-sm border">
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
  <div className="bg-white py-5 px-[25px] shadow-sm border mx-auto rounded-[30px]" style={{ maxWidth: '63rem' }}>
    <div className="flex justify-between items-center gap-4">

      {/* LEFT SIDE */}
      <div className="flex flex-col items-start gap-4">
        <div className="flex items-center gap-3">
          {/* SVG ICON */}
                    <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 52 24" fill="none">
                      <path d="M11.1856 17.7395C12.0993 17.5724 13.0465 17.2418 14.0234 16.7403C17.0096 14.7773 18.5251 12.2108 18.5251 9.11117V8.77502C18.5251 7.32459 18.1314 5.87972 17.3458 4.46829C15.4162 1.51542 12.8886 0.0185547 9.83362 0.0185547H9.38047C7.93561 0.0185547 6.47403 0.436414 5.01988 1.26656C2.14501 3.19986 0.689002 5.7033 0.689002 8.71002V9.17988C0.689002 10.6136 1.09943 12.0752 1.92029 13.5405C3.5323 15.9158 5.52688 17.3198 7.86504 17.7376C6.65232 17.9234 5.43588 18.3579 4.21945 19.0506C2.19144 20.4156 0.781861 22.0165 0 23.8402H3.77373C5.17217 21.8531 7.02189 20.8614 9.33776 20.8614H9.58662C10.296 20.8614 11.0686 20.9988 11.8709 21.2625C13.3529 21.9385 14.4691 22.7984 15.2305 23.8421H18.8594C18.7089 23.4688 18.5251 23.1067 18.3208 22.7389C16.4098 19.8158 14.0233 18.1574 11.1838 17.7414L11.1856 17.7395ZM3.90559 9.06103V8.82702C3.90559 8.26616 4.01888 7.62545 4.24173 6.92159C5.44888 4.45157 7.1686 3.25 9.50119 3.25H9.71847C10.283 3.25 10.9126 3.35957 11.5626 3.56386C14.0865 4.71901 15.3122 6.4573 15.3122 8.87902V8.99603C15.3122 9.71846 15.1599 10.4613 14.8702 11.1819C13.6835 13.4773 11.9489 14.6399 9.71847 14.6399H9.50119C8.93847 14.6399 8.3089 14.5359 7.57718 14.3205C5.10902 13.1133 3.90745 11.3936 3.90745 9.06288L3.90559 9.06103Z" fill="url(#paint0_linear)"/>
                      <path d="M51.0724 22.7371C49.1614 19.8139 46.7749 18.1555 43.9316 17.7395C44.8453 17.5724 45.7925 17.2418 46.7694 16.7403C49.7557 14.7773 51.2711 12.2108 51.2711 9.11117V8.77502C51.2711 7.32459 50.8774 5.88158 50.0918 4.46829C48.1622 1.51542 45.6346 0.0185547 42.5796 0.0185547H42.1265C40.6816 0.0185547 39.22 0.436414 37.7659 1.26656C34.891 3.19986 33.435 5.7033 33.435 8.71002V9.17988C33.435 10.6136 33.8454 12.0752 34.6663 13.5405C36.2783 15.9158 38.2729 17.3198 40.6092 17.7376C39.3965 17.9234 38.18 18.3579 36.9692 19.0506C34.9356 20.4156 33.5316 22.0165 32.7441 23.8402H36.5179C37.9163 21.8531 39.7716 20.8614 42.0819 20.8614H42.3308C43.0458 20.8614 43.8128 20.9988 44.6206 21.2625C46.1026 21.9385 47.2188 22.7984 47.9802 23.8421H51.6091C51.4512 23.4688 51.2748 23.1067 51.0705 22.7389L51.0724 22.7371ZM36.6497 9.06103V8.82702C36.6497 8.26802 36.763 7.6273 36.9859 6.92159C38.193 4.45157 39.9146 3.25 42.2453 3.25H42.4626C43.0272 3.25 43.6568 3.35957 44.3068 3.56386C46.8288 4.71901 48.0564 6.45916 48.0564 8.87902V8.99603C48.0564 9.71846 47.9041 10.4613 47.6144 11.1819C46.4276 13.4773 44.6931 14.6399 42.4626 14.6399H42.2453C41.6826 14.6399 41.053 14.5359 40.3213 14.3205C37.8532 13.1133 36.6516 11.3936 36.6516 9.06288L36.6497 9.06103Z" fill="url(#paint1_linear)"/>
                      <path d="M33.6041 14.9148C33.8196 14.796 33.8994 14.5248 33.7824 14.3075L32.8483 12.5878C32.7907 12.4819 32.696 12.4058 32.5809 12.3724C32.4676 12.3389 32.345 12.3519 32.2373 12.4095L23.999 17.0338V3.24633H32.3654C32.5419 3.24633 32.6496 3.13862 32.6496 2.96776V0.256316C32.6496 0.204316 32.631 0.0353149 32.3877 2.90243e-05H21.0071C20.8659 -0.00182813 20.7601 0.085458 20.7285 0.256316V23.7214C20.7285 23.896 20.8325 24 21.0071 24H23.7167C23.8912 24 23.9952 23.896 23.9952 23.7214V20.2894L33.5986 14.9148H33.6041Z" fill="url(#paint2_linear)"/>
                      <defs>
                        <linearGradient id="paint0_linear" x1="0" y1="11.9303" x2="18.8594" y2="11.9303" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#205CD3"/>
                          <stop offset="1" stopColor="#6734F3"/>
                        </linearGradient>
                        <linearGradient id="paint1_linear" x1="32.7441" y1="11.9303" x2="51.6091" y2="11.9303" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#205CD3"/>
                          <stop offset="1" stopColor="#6734F3"/>
                        </linearGradient>
                        <linearGradient id="paint2_linear" x1="20.7285" y1="12" x2="33.8363" y2="12" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#205CD3"/>
                          <stop offset="1" stopColor="#6734F3"/>
                        </linearGradient>
                      </defs>
                    </svg>

                    {/* Badge */}
          <Badge variant="secondary" className="bg-blue-50 text-sm text-blue-700 border-blue-200">
            Current Plan
          </Badge>
        </div>

        {/* Plan Title */}
        <h3 className="text-xl font-bold text-gray-900">Basic Plan - FREE Forever</h3>
      </div>

      {/* RIGHT SIDE */}
          <div className="text-right space-y-1">
            <div className="flex justify-lrft items-center gap-2">
              <TicketCheck className="w-5 h-5 text-gray-500" />
              <p className="text-base font-semibold text-gray-500">10 monthly connections to your network</p>
            </div>
            <div className="flex justify-left items-center gap-2">
              <TicketCheck className="w-5 h-5 text-gray-500" />
              <p className="text-base font-semibold text-gray-500">Basic profile view</p>
          </div>
        </div>
      </div>
    </div>
  </div>

            {/* Subscription Plans */}
            <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {/* Silver Plan */}
              <div className="relative bg-[#52525B] text-white rounded-[30px] p-8 shadow-lg overflow-hidden">
                {/* Background Image */}
                {/* <div 
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
                  style={{
                    backgroundImage: `url('/lovable-uploads/8dc5dea2-7dc7-44b6-852b-d92bf64034c8.png')`
                  }}
                /> */}
                {/* Semi-transparent overlay */}
                <div className="absolute inset-0" />
                
                {/* Content */}
                <div className="relative z-10">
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

                  <div className="border-t border-white-700 pt-6 mb-8">
                    <div className="space-y-4">
                      {silverFeatures.map((feature, index) => (
                        <div key={index} className="flex items-center space-x-3">
                          <TicketCheck className="w-5 h-5 text-white-900 flex-shrink-0" />
                          <span className="text-gray-200">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={() => handleGetStarted('Silver')}
                    className="w-full bg-[#A1A1AA] hover:bg-gray-500 text-white font-[inter] py-3 h-[50px] border-[1px] border-white text-[21px] font-normal leading-[40px] rounded-[20px] transition-all duration-200 transform hover:scale-105 "
                  >
                    Get Started
                  </Button>
                </div>
              </div>

              {/* Gold Plan */}
              <div className="relative bg-gradient-to-br from-yellow-400 to-yellow-600 text-gray-900 rounded-[30px] p-8 shadow-lg overflow-hidden">
                {/* Background Image */}
                <div 
                  className="absolute inset-0 bg-auto bg-center bg-no-repeat opacity-15"
                  style={{
                    backgroundImage: `url('/lovable-uploads/8dc5dea2-7dc7-44b6-852b-d92bf64034c8.png')`
                  }}
                />
                {/* Semi-transparent overlay for better text contrast */}
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 via-transparent to-yellow-600/20" />
                
                {/* Content */}
                <div className="relative z-10">
                  <div className="mb-6">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                    <img 
                      src="/lovable-uploads/f90dce80-ee57-4e5d-a3aa-c15fa0aed237.png" 
                      alt="Silver logo" 
                      className="w-16 h-6"
                    />
                  </div>
                    <div className="flex gap-5">
                      <h3 className="text-2xl font-bold mb-2 text-yellow-900">Gold</h3>
                      <Badge className=" text-sm text-white rounded-[10px] border-blue-200 bg-transparent h-8">
                         Best value
                      </Badge>
                    </div>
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
                          <TicketCheck className="w-5 h-5 text-block-900 flex-shrink-0" />
                          <span className="text-yellow-900">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <Button
                    onClick={() => handleGetStarted('Gold')}
                    className="w-full bg-[#CA8A04] hover:bg-white-900 text-white font-[inter] h-[50px] text-[21px] font-normal py-5 px-[25px] rounded-[20px] transition-all duration-200 transform hover:scale-105 tm-lorg"
                  >
                    Get Started
                  </Button>
                </div>
              </div>
            </div>

            {/* Button to reopen modal */}
            {/* <div className="text-center mt-8">
              <Button
                onClick={() => setIsModalOpen(true)}
                variant="outline"
                className="px-6 py-2"
              >
                View Special Offer
              </Button>
            </div> */}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Subscription;
