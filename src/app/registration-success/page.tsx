'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function RegistrationSuccess() {
  const searchParams = useSearchParams();
  const organizationName = searchParams.get('organizationName');
  const portalUrl = searchParams.get('portalUrl');
  
  // Create the full portal URL including the domain
  const fullPortalUrl = `${window.location.origin}${portalUrl}`;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <Link href="/" className="flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="text-xl font-bold text-gray-900">MemberHub</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white shadow-sm rounded-lg p-6">
            <div className="text-center">
              <svg className="mx-auto h-16 w-16 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h1 className="mt-4 text-3xl font-extrabold text-gray-900">Registration Successful!</h1>
              <p className="mt-2 text-lg text-gray-600">
                {organizationName} has been successfully registered on MemberHub.
              </p>
            </div>

            <div className="mt-8 bg-gray-50 p-6 rounded-md">
              <h2 className="text-lg font-medium text-gray-900">Your Custom Portal URL</h2>
              <div className="mt-2 flex items-center justify-between bg-white border border-gray-300 rounded-md px-3 py-2">
                <a href={portalUrl ?? '/'} className="text-indigo-600 hover:text-indigo-500 font-medium break-all">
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
                  <span className="ml-3 text-gray-700">Customize your portal with your branding and content</span>
                </li>
                <li className="flex">
                  <svg className="flex-shrink-0 h-6 w-6 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="ml-3 text-gray-700">Import your existing members or start adding new ones</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 flex justify-center space-x-4">
              <Link 
                href={portalUrl ?? '/'}
                className="inline-flex items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Go to Your Portal
              </Link>
              <Link 
                href="/help/getting-started" 
                className="inline-flex items-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                View Getting Started Guide
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}