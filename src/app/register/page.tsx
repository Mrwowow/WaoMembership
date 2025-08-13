'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminRegistrationForm from '@/components/AdminRegistrationForm';
import AssociationRegistrationForm from '@/components/AssociationRegistrationForm';
import RegistrationSuccessPage from '@/components/RegistrationSuccessPage';
import { useAuth } from '@/hooks/useAuth';
import { RegistrationProvider, useRegistration } from '@/context/RegistrationContext';

// Registration steps
enum RegistrationStep {
ADMIN = 'admin',
ASSOCIATION = 'association',
SUCCESS = 'success'
}

function RegistrationContent() {
const { isAuthenticated, isLoading } = useAuth();
const { adminToken, userId, associationData } = useRegistration();
const [currentStep, setCurrentStep] = useState<RegistrationStep>(RegistrationStep.ADMIN);
const router = useRouter();

// Handle start over (return to admin registration)
const handleStartOver = () => {
  setCurrentStep(RegistrationStep.ADMIN);
};

// Check if we already have registration data to determine the current step
useEffect(() => {
  if (associationData) {
    setCurrentStep(RegistrationStep.SUCCESS);
  } else if (adminToken && userId) {
    setCurrentStep(RegistrationStep.ASSOCIATION);
  } else {
    setCurrentStep(RegistrationStep.ADMIN);
  }
}, [adminToken, userId, associationData]);

// Handle admin registration success
const handleAdminRegistrationSuccess = (token: string | null, userId: string | null) => {
  if (token && userId) {
    setCurrentStep(RegistrationStep.ASSOCIATION);
  }
};

// Handle association registration success
const handleAssociationRegistrationSuccess = (data: any) => {
  setCurrentStep(RegistrationStep.SUCCESS);
};

// Generate the step indicator class
const stepClass = (step: RegistrationStep) => {
  let baseClass = 'flex items-center';
  
  if (step === currentStep) {
    baseClass += ' text-[#FF9500] font-bold';
  } else {
    baseClass += ' text-gray-500';
  }
  
  return baseClass;
};



return (
  <div className="min-h-screen bg-gray-50 py-12">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Organization Registration</h1>
        <p className="mt-4 text-lg text-gray-600">
          Create your admin account and register your organization
        </p>
      </div>

      {/* Step Indicator */}
      <div className="flex justify-center mb-8">
        <div className="flex items-center space-x-4">
          <div className={stepClass(RegistrationStep.ADMIN)}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 ${
              currentStep === RegistrationStep.ADMIN ? 'bg-[#FF9500] text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              1
            </div>
            <span>Admin Account</span>
          </div>
          
          <div className="border-t border-gray-300 w-8"></div>
          
          <div className={stepClass(RegistrationStep.ASSOCIATION)}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 ${
              currentStep === RegistrationStep.ASSOCIATION ? 'bg-[#FF9500] text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              2
            </div>
            <span>Association Details</span>
          </div>
          
          <div className="border-t border-gray-300 w-8"></div>
          
          <div className={stepClass(RegistrationStep.SUCCESS)}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 ${
              currentStep === RegistrationStep.SUCCESS ? 'bg-[#FF9500] text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              3
            </div>
            <span>Complete</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        {currentStep === RegistrationStep.ADMIN && (
          <AdminRegistrationForm onSuccess={handleAdminRegistrationSuccess} />
        )}
        
        {currentStep === RegistrationStep.ASSOCIATION && (
          <AssociationRegistrationForm 
            onSuccess={handleAssociationRegistrationSuccess}
            adminToken={adminToken}
          />
        )}
        
        {currentStep === RegistrationStep.SUCCESS && (
          <RegistrationSuccessPage onStartOver={handleStartOver} />
        )}
      </div>
    </div>
  </div>
);
}

export default function CreateOrganizationsPage() {
return (
  <RegistrationProvider>
    <RegistrationContent />
  </RegistrationProvider>
);
}

function setCurrentStep(ADMIN: RegistrationStep) {
  throw new Error('Function not implemented.');
}
