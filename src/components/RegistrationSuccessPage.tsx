'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRegistration } from '@/context/RegistrationContext';

interface RegistrationSuccessPageProps {
  onStartOver?: () => void;
}

export default function RegistrationSuccessPage({ onStartOver }: RegistrationSuccessPageProps) {
  const { associationData, clearData } = useRegistration();
  const router = useRouter();

  // Add debug logging and redirect if no association data is available
  useEffect(() => {
    console.log('RegistrationSuccessPage - associationData:', associationData);
    
    if (!associationData) {
      router.push('/');
    }
  }, [associationData, router]);

  if (!associationData) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md text-center">
        <div className="animate-pulse">
          <div className="rounded-full bg-gray-200 h-16 w-16 mx-auto mb-4"></div>
          <div className="h-6 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
        </div>
      </div>
    ); // Loading state while redirecting
  }

  // Format the URL for display
  const fullPortalUrl = associationData.url || '';

  // Handle starting over (clear data and navigate to registration)
  const handleStartOver = () => {
    clearData();
    
    if (onStartOver) {
      // Use the provided callback if available (for multi-step flow)
      onStartOver();
    } else {
      // Otherwise navigate to the registration page
      router.push('/register');
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white shadow-sm rounded-lg p-6">
        <div className="text-center">
          <svg className="mx-auto h-16 w-16 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h1 className="mt-4 text-3xl font-extrabold text-gray-900">Registration Successful!</h1>
          <p className="mt-2 text-lg text-gray-600">
            {associationData.name} has been successfully registered.
          </p>
        </div>

        <div className="mt-8 bg-gray-50 p-6 rounded-md">
          <h2 className="text-lg font-medium text-gray-900">Association Details</h2>
          <div className="mt-4 space-y-3">
            <p><strong>Name:</strong> {associationData.name}</p>
            <p><strong>ID:</strong> {associationData.page_id}</p>
            {associationData.category && (
              <p>
                <strong>Category:</strong> {associationData.category}
                {associationData.sub_category && ` - ${associationData.sub_category}`}
              </p>
            )}
            {associationData.description && (
              <p><strong>Description:</strong> {associationData.description}</p>
            )}
          </div>
        </div>

        <div className="mt-8 bg-gray-50 p-6 rounded-md">
          <h2 className="text-lg font-medium text-gray-900">Your Association Portal URL</h2>
          {fullPortalUrl ? (
            <div className="mt-2 flex items-center justify-between bg-white border border-gray-300 rounded-md px-3 py-2">
              <a href={fullPortalUrl} target="_blank" rel="noopener noreferrer" className="text-[#FF9500] hover:text-[#e68600] font-medium break-all">
                {fullPortalUrl}
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(fullPortalUrl);
                  alert('Portal URL copied to clipboard!');
                }}
                className="ml-2 flex-shrink-0 p-1 text-gray-400 hover:text-gray-500"
              >
                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                  <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                </svg>
              </button>
            </div>
          ) : (
            <p className="mt-2 text-gray-600">No portal URL is available.</p>
          )}
        </div>

        <div className="mt-8 space-y-4">
          <h2 className="text-lg font-medium text-gray-900">Next Steps</h2>
          <ul className="space-y-3">
            <li className="flex">
              <svg className="flex-shrink-0 h-6 w-6 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="ml-3 text-gray-700">Check your email for login instructions and verification</span>
            </li>
            <li className="flex">
              <svg className="flex-shrink-0 h-6 w-6 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="ml-3 text-gray-700">Log in to your portal using the admin credentials you provided</span>
            </li>
            <li className="flex">
              <svg className="flex-shrink-0 h-6 w-6 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="ml-3 text-gray-700">Customize your association portal with your branding and content</span>
            </li>
            <li className="flex">
              <svg className="flex-shrink-0 h-6 w-6 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="ml-3 text-gray-700">Invite members to join your association</span>
            </li>
          </ul>
        </div>

        <div className="mt-8 flex justify-center space-x-4">
          {fullPortalUrl && (
            <a 
              href={fullPortalUrl}
              target="_blank"
              rel="noopener noreferrer" 
              className="inline-flex items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#FF9500] hover:bg-[#e68600] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FF9500]"
            >
              Go to Your Portal
            </a>
          )}
          <button
            onClick={handleStartOver}
            className="inline-flex items-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FF9500]"
          >
            Register Another Association
          </button>
        </div>
      </div>
    </div>
  );
}