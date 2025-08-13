'use client';

import { useState } from 'react';
import { useRegistration } from '@/context/RegistrationContext';

interface AdminFormData {
  username: string;
  password: string;
  confirm_password: string;
  email: string;
  first_name: string;
  last_name: string;
  phone_number?: string;
}

interface AdminRegistrationResponse {
  success: boolean;
  api_status?: number | string;
  access_token?: string;
  user_id?: string | number;
  message?: string;
  error?: string;
  errors?: {
    error_id?: number;
    error_text?: string;
  };
}

interface AdminRegistrationFormProps {
  onSuccess?: (token: string | null, userId: string | null) => void;
}

export default function AdminRegistrationForm({ onSuccess }: AdminRegistrationFormProps) {
  const { setAdminCredentials } = useRegistration();
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [responseData, setResponseData] = useState<any>(null);
  
  const [formData, setFormData] = useState<AdminFormData>({
    username: '',
    password: '',
    confirm_password: '',
    email: '',
    first_name: '',
    last_name: '',
  });
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);
    
    try {
      // Validate form data
      if (formData.password !== formData.confirm_password) {
        throw new Error('Passwords do not match');
      }
      
      // Create FormData object
      const apiFormData = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) apiFormData.append(key, value);
      });
      
      // Make API request
      const response = await fetch('/api/create-admin', {
        method: 'POST',
        body: apiFormData,
      });
      
      const data: AdminRegistrationResponse = await response.json();
      
      // Check for response with an API status code indicating success (2xx)
      const apiStatusCode = data.api_status as string | number;
      const isApiSuccess = typeof apiStatusCode === 'number' 
        ? (apiStatusCode >= 200 && apiStatusCode < 300)
        : (apiStatusCode ? apiStatusCode.toString().startsWith('2') : false);
      
      // Handle API error responses
      // Sample failure response: { "api_status": "400", "errors": { "error_id": 4, "error_text": "Username is already taken" } }
      if (!response.ok || !isApiSuccess || !data.success) {
        // Check for specific error messages in the response
        if (data.errors?.error_text) {
          throw new Error(data.errors.error_text);
        } else if (data.error) {
          throw new Error(data.error);
        } else if (data.message && !data.success) {
          throw new Error(data.message);
        } else {
          throw new Error(`Failed to create admin account (Status: ${data.api_status || response.status})`);
        }
      }
      
      // Handle success
      setSuccess(true);
      setResponseData(data);
      
      // Reset form
      setFormData({
        username: '',
        password: '',
        confirm_password: '',
        email: '',
        first_name: '',
        last_name: '',
      });
      
      // Store the access token and user ID
      const token = data.access_token || null;
      const userId = data.user_id ? data.user_id.toString() : null;
      
      setAdminCredentials(token, userId);
        
      // Call the onSuccess callback if provided to move to next step
      if (onSuccess) {
        setTimeout(() => {
          onSuccess(token, userId);
        }, 2000); // Delay to allow the user to see the success message
      }
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center">Create Admin Account</h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}
      
      {success && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
          <p className="font-bold">Admin account created successfully!</p>
          <p className="mt-1 text-sm">Proceeding to Association Registration...</p>
          {responseData && (
            <div className="mt-2">
              <p>{responseData.message}</p>
              <p><strong>User ID:</strong> {responseData.user_id}</p>
            </div>
          )}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="first_name">
              First Name
            </label>
            <input
              id="first_name"
              name="first_name"
              type="text"
              required
              value={formData.first_name}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="last_name">
              Last Name
            </label>
            <input
              id="last_name"
              name="last_name"
              type="text"
              required
              value={formData.last_name}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          
          <div className="col-span-2">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              value={formData.username}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          
          <div className="col-span-2">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              value={formData.password}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="confirm_password">
              Confirm Password
            </label>
            <input
              id="confirm_password"
              name="confirm_password"
              type="password"
              required
              minLength={8}
              value={formData.confirm_password}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          
          <div className="col-span-2">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="phone_number">
              Phone Number (Optional)
            </label>
            <input
              id="phone_number"
              name="phone_number"
              type="tel"
              value={formData.phone_number || ''}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
        </div>
        
        <div className="mt-6">
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full bg-[#FF9500] text-white py-2 px-4 rounded-md hover:bg-[#e68600] transition-colors ${
              isLoading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isLoading ? 'Creating Account...' : 'Create Admin Account'}
          </button>
        </div>
      </form>
    </div>
  );
}