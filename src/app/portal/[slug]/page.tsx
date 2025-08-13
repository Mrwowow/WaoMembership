'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

// Mock function to fetch organization data - in a real app, this would be an API call
const fetchOrganizationData = async (slug: string) => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Return mock data for demo purposes
  return {
    id: '123',
    name: slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' '),
    organizationType: 'association',
    email: `info@${slug}.org`,
    settings: {
      primaryColor: '#4f46e5', // indigo-600
      logoUrl: '/org-logo.png',
    }
  };
};

export default function OrganizationPortal() {
  const params = useParams();
  const slug = params.slug as string; // Type assertion as we expect slug to be defined
  
  // Alternative approach with type checking:
  // const slug = Array.isArray(params.slug) ? params.slug[0] : (params.slug || '');
  interface Organization {
    id: string;
    name: string;
    organizationType: string;
    email: string;
    settings: {
      primaryColor: string;
      logoUrl: string;
    };
  }

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  
  useEffect(() => {
    const loadOrganization = async () => {
      try {
        const data = await fetchOrganizationData(slug);
        setOrganization(data);
      } catch (error) {
        console.error('Error fetching organization:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadOrganization();
  }, [slug]);
  
  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // In a real app, this would authenticate with the backend
    alert('Login functionality would be implemented here');
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }
  
  if (!organization) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Organization Not Found</h1>
          <p className="mt-2 text-gray-600">The organization you are looking for does not exist.</p>
          <Link href="/" className="mt-4 inline-block text-indigo-600 hover:text-indigo-500">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }
  
  const { name, organizationType, email: orgEmail } = organization;
  const portalTitle = `${name} ${organizationType.charAt(0).toUpperCase() + organizationType.slice(1)} Portal`;
  
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-indigo-700">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-white">
            {name}
          </h1>
          <p className="mt-1 text-sm text-indigo-100">
            {organizationType.charAt(0).toUpperCase() + organizationType.slice(1)} Membership Portal
          </p>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-8">
                <h2 className="text-2xl font-bold text-gray-900">Welcome to our Membership Portal</h2>
                <p className="mt-4 text-gray-600">
                  This is your gateway to all member resources, events, and communications. 
                  Members can log in to access exclusive content, register for events, and connect with other members.
                </p>
                
                <div className="mt-8 space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">Membership Benefits</h3>
                  <ul className="space-y-3">
                    <li className="flex">
                      <svg className="flex-shrink-0 h-6 w-6 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="ml-3 text-gray-700">Access to exclusive content and resources</span>
                    </li>
                    <li className="flex">
                      <svg className="flex-shrink-0 h-6 w-6 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="ml-3 text-gray-700">Member directory and networking opportunities</span>
                    </li>
                    <li className="flex">
                      <svg className="flex-shrink-0 h-6 w-6 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="ml-3 text-gray-700">Discounted event registration</span>
                    </li>
                    <li className="flex">
                      <svg className="flex-shrink-0 h-6 w-6 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="ml-3 text-gray-700">Professional development opportunities</span>
                    </li>
                  </ul>
                </div>
                
                <div className="mt-8">
                  <h3 className="text-lg font-medium text-gray-900">Upcoming Events</h3>
                  <div className="mt-4 border-t border-gray-200 pt-4">
                    <p className="text-gray-500 italic">Login to view upcoming events.</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 px-6 py-4">
                <div className="text-sm">
                  <Link href={`/portal/${slug}/join`} className="font-medium text-indigo-600 hover:text-indigo-500">
                    Not a member yet? Apply for membership &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-12 lg:mt-0 lg:col-span-5">
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-8">
                <h2 className="text-2xl font-bold text-gray-900">Member Login</h2>
                <form className="mt-6" onSubmit={handleLogin}>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                      Email address
                    </label>
                    <input
                      type="email"
                      name="email"
                      id="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>
                  
                  <div className="mt-4">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                      Password
                    </label>
                    <input
                      type="password"
                      name="password"
                      id="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center">
                      <input
                        id="remember_me"
                        name="remember_me"
                        type="checkbox"
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                      />
                      <label htmlFor="remember_me" className="ml-2 block text-sm text-gray-700">
                        Remember me
                      </label>
                    </div>
                    
                    <div className="text-sm">
                      <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">
                        Forgot your password?
                      </a>
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <button
                      type="submit"
                      className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      Sign in
                    </button>
                  </div>
                </form>
              </div>
            </div>
            
            <div className="mt-6 bg-white shadow rounded-lg">
              <div className="px-6 py-8">
                <h2 className="text-lg font-medium text-gray-900">Contact Information</h2>
                <div className="mt-4 space-y-3">
                  <p className="text-sm text-gray-600">
                    If you have any questions about your membership or need assistance, please contact us:
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Email:</strong> {orgEmail}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Phone:</strong> (555) 123-4567
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <footer className="bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex justify-center md:order-2">
              <Link href="/" className="text-gray-400 hover:text-gray-500">
                <span className="sr-only">MemberHub</span>
                <span className="text-sm text-gray-500">Powered by MemberHub</span>
              </Link>
            </div>
            <div className="mt-8 md:mt-0 md:order-1">
              <p className="text-center text-sm text-gray-400">
                &copy; {new Date().getFullYear()} {name}. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}