
import React, { useState } from 'react';
import { FounderLayout } from '@/layouts/FounderLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Check, Users, Eye, Zap, Calendar, Crown, Headphones } from 'lucide-react';

const Subscription: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const features = {
    basic: [
      { icon: Users, text: "10 monthly connections to your network" },
      { icon: Eye, text: "Basic profile view" }
    ],
    silver: [
      { icon: Users, text: "30 connection requests per month" },
      { icon: Zap, text: "Priority in matching algorithm" },
      { icon: Crown, text: '"Boost" feature to increase visibility' },
      { icon: Eye, text: "Enhanced profile view" },
      { icon: Headphones, text: "Email support with faster response" }
    ],
    gold: [
      { icon: Users, text: "50 connection requests per month" },
      { icon: Zap, text: "Top priority in matching algorithm" },
      { icon: Calendar, text: "Virtual meeting scheduler integration" },
      { icon: Eye, text: "Premium profile view" },
      { icon: Headphones, text: "Priority customer support" }
    ]
  };

  const prices = {
    silver: { monthly: 34, yearly: 28 },
    gold: { monthly: 56, yearly: 47 }
  };

  return (
    <FounderLayout>
      <div className="p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Find Your Perfect Plan</h1>
          <p className="text-xl text-gray-600">Discover the ideal plan to fuel your growth.</p>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center mb-12">
          <Tabs value={billingCycle} onValueChange={(value) => setBillingCycle(value as 'monthly' | 'yearly')} className="w-auto">
            <TabsList className="grid w-full grid-cols-2 bg-gray-100 p-1 rounded-lg">
              <TabsTrigger value="monthly" className="px-8 py-2 text-sm font-medium">Monthly</TabsTrigger>
              <TabsTrigger value="yearly" className="px-8 py-2 text-sm font-medium">Yearly</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Current Plan */}
        <div className="mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold text-gray-900">Basic Plan</h2>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    Current Plan
                  </Badge>
                </div>
                <p className="text-lg text-gray-600 font-medium">FREE Forever</p>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center gap-8 text-gray-600">
            {features.basic.map((feature, index) => (
              <div key={index} className="flex items-center gap-2">
                <feature.icon className="w-4 h-4" />
                <span className="text-sm">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Plan Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Silver Plan */}
          <Card className="relative overflow-hidden border-2 border-gray-200 hover:border-gray-300 transition-all duration-200">
            <CardHeader className="bg-gray-800 text-white pb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold">Silver</CardTitle>
              </div>
              <p className="text-gray-300 mb-6">Start building your venture network today</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold">${prices.silver[billingCycle]}</span>
                <span className="text-gray-300">per month</span>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-4 mb-8">
                {features.silver.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-5 h-5 bg-gray-100 rounded-full flex items-center justify-center mt-0.5">
                      <feature.icon className="w-3 h-3 text-gray-600" />
                    </div>
                    <span className="text-gray-700 text-sm leading-relaxed">{feature.text}</span>
                  </div>
                ))}
              </div>
              <Button className="w-full bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg font-medium">
                Get Started
              </Button>
            </CardContent>
          </Card>

          {/* Gold Plan */}
          <Card className="relative overflow-hidden border-2 border-yellow-400 hover:border-yellow-500 transition-all duration-200 shadow-lg">
            <div className="absolute top-4 right-4">
              <Badge className="bg-yellow-500 text-yellow-900 hover:bg-yellow-500 font-medium">
                Best value
              </Badge>
            </div>
            <CardHeader className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-yellow-900 pb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-yellow-900/20 rounded-lg flex items-center justify-center">
                  <Crown className="w-5 h-5 text-yellow-900" />
                </div>
                <CardTitle className="text-2xl font-bold">Gold</CardTitle>
              </div>
              <p className="text-yellow-900/80 mb-6">Scale your connections and grow faster</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold">${prices.gold[billingCycle]}</span>
                <span className="text-yellow-900/80">per month</span>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-4 mb-8">
                {features.gold.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-5 h-5 bg-yellow-100 rounded-full flex items-center justify-center mt-0.5">
                      <feature.icon className="w-3 h-3 text-yellow-600" />
                    </div>
                    <span className="text-gray-700 text-sm leading-relaxed">{feature.text}</span>
                  </div>
                ))}
              </div>
              <Button className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-yellow-900 py-3 rounded-lg font-medium shadow-lg">
                Get Started
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </FounderLayout>
  );
};

export default Subscription;
