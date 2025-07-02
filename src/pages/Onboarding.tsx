
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

const Onboarding: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(2);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: ''
  });
  
  const { signInWithGoogle, signInWithLinkedIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleConfirmDetails = () => {
    if (!formData.fullName || !formData.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in your full name and email.",
        variant: "destructive",
      });
      return;
    }
    
    // Move to next step
    setCurrentStep(3);
    toast({
      title: "Details Confirmed!",
      description: "Moving to role selection...",
    });
  };

  const handleRestart = () => {
    setCurrentStep(1);
    setFormData({
      fullName: '',
      email: '',
      phoneNumber: ''
    });
  };

  const steps = [
    { number: 1, title: "Let's get started", completed: true },
    { number: 2, title: "Tell us who you are", completed: false },
    { number: 3, title: "Select your role", completed: false }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 relative overflow-hidden">
      {/* Background curved lines */}
      <div className="absolute inset-0 overflow-hidden">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1200 800" fill="none">
          <path 
            d="M-100,200 Q300,100 600,300 T1300,250" 
            stroke="rgb(59 130 246 / 0.1)" 
            strokeWidth="2" 
            fill="none"
          />
          <path 
            d="M-200,600 Q200,400 800,500 T1400,450" 
            stroke="rgb(59 130 246 / 0.08)" 
            strokeWidth="2" 
            fill="none"
          />
          <path 
            d="M-50,800 Q350,650 700,750 T1250,700" 
            stroke="rgb(59 130 246 / 0.06)" 
            strokeWidth="2" 
            fill="none"
          />
        </svg>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        {/* Logo */}
        <div className="mb-16">
          <div className="flex items-center justify-center">
            <span className="text-4xl font-semibold text-gray-900">FindMy</span>
            <div className="relative mx-1">
              <span className="text-4xl font-semibold text-blue-600">Co</span>
              {/* Human icons representing "Co" */}
              <div className="absolute -top-1 left-6 flex space-x-1">
                <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
                <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              </div>
            </div>
            <span className="text-4xl font-semibold text-gray-900">under</span>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="mb-16">
          <div className="flex items-center space-x-8">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    step.completed 
                      ? 'bg-green-500 border-green-500 text-white' 
                      : step.number === currentStep
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-gray-300 text-gray-400'
                  }`}>
                    {step.completed ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <span className="text-xs font-semibold">{step.number}</span>
                    )}
                  </div>
                  <span className={`mt-3 text-sm font-medium ${
                    step.number === currentStep ? 'text-blue-600' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-20 h-px mx-6 ${
                    step.completed ? 'bg-blue-600' : 'bg-gray-300'
                  }`}></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div className="w-full max-w-lg space-y-6">
          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <Input
                name="fullName"
                type="text"
                placeholder="Full name"
                value={formData.fullName}
                onChange={handleInputChange}
                className="w-full h-14 px-4 border border-blue-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-base placeholder:text-gray-400 bg-white shadow-sm"
              />
            </div>
            
            <div>
              <Input
                name="email"
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full h-14 px-4 border border-blue-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-base placeholder:text-gray-400 bg-white shadow-sm"
              />
            </div>
            
            <div>
              <Input
                name="phoneNumber"
                type="tel"
                placeholder="Phone number"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                className="w-full h-14 px-4 border border-blue-200 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-base placeholder:text-gray-400 bg-white shadow-sm"
              />
            </div>
          </div>

          {/* Confirm Details Button */}
          <Button
            onClick={handleConfirmDetails}
            className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Confirm Details
          </Button>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center w-full max-w-lg mt-16">
          <button
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            className="flex items-center justify-center w-12 h-12 bg-white hover:bg-gray-50 rounded-full transition-all duration-200 shadow-md border border-gray-200"
            disabled={currentStep === 1}
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          
          <button
            onClick={handleRestart}
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Restart
          </button>
          
          <button
            onClick={() => setCurrentStep(Math.min(3, currentStep + 1))}
            className="flex items-center justify-center w-12 h-12 bg-white hover:bg-gray-50 rounded-full transition-all duration-200 shadow-md border border-gray-200"
            disabled={currentStep === 3}
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
