'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRegistration } from '@/context/RegistrationContext';

interface AssociationFormData {
  page_name: string;
  page_title: string;
  page_category: string;
  page_description: string;
  page_sub_category?: string;
  website?: string;
  phone?: string;
  email?: string;
  address?: string;
  about?: string;
}

interface PageData {
  page_id?: string;
  user_id?: string;
  page_name?: string;
  page_title?: string;
  page_description?: string;
  avatar?: string;
  cover?: string;
  about?: string;
  url?: string;
  name?: string;
  category?: string;
  page_category?: string;
  page_sub_category?: string;
  sub_category?: string;
  [key: string]: any; // For other fields
}

interface AssociationRegistrationResponse {
  success: boolean;
  api_status?: string | number;
  page_id?: string;
  page_name?: string;
  url?: string;
  message?: string;
  error?: string;
  errors?: {
    error_id?: number;
    error_text?: string;
  };
  page_data?: PageData;
}

interface AssociationRegistrationFormProps {
  onSuccess?: (associationData: any) => void;
  adminToken?: string | null;
}

// Page categories (you should replace these with actual categories from your API)
const PAGE_CATEGORIES = [
  { id: '2', name: 'Association' },
  { id: '4', name: 'Club' },
  { id: '3', name: 'Community' },
  { id: '5', name: 'Education' },
  { id: '1', name: 'Others' },
];

// Sub-categories (you should replace these with actual sub-categories from your API)
const PAGE_SUB_CATEGORIES = [
  { id: '1', categoryId: '2', name: 'Professional Association' },
  { id: '2', categoryId: '2', name: 'Trade Association' },
  { id: '3', categoryId: '2', name: 'Community Association' },
  { id: '4', categoryId: '3', name: 'Neighborhood' },
  { id: '7', categoryId: '3', name: 'Religious Group' },
  { id: '8', categoryId: '5', name: 'School' },
  { id: '9', categoryId: '5', name: 'University' },
];


export default function AssociationRegistrationForm({ onSuccess, adminToken }: AssociationRegistrationFormProps) {
  const { isAuthenticated, token, login } = useAuth();
  const { setAssociationData } = useRegistration();
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [responseData, setResponseData] = useState<any>(null);
  
  const [formData, setFormData] = useState<AssociationFormData>({
    page_name: '',
    page_title: '',
    page_category: '2', // Default to Association
    page_description: '',
    page_sub_category: '2', // Default to Trade Association
  });
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // If category changes, reset sub-category
    if (name === 'page_category') {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value,
        page_sub_category: PAGE_SUB_CATEGORIES.find(sc => sc.categoryId === value)?.id || '',
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);
    
    try {
      // Use provided admin token if available, otherwise fall back to regular auth
      const accessToken = adminToken || token;
      
      // Check if an access token is available
      if (!accessToken) {
        throw new Error('Authentication required to create an association');
      }
      
      // Create FormData object
      const apiFormData = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) apiFormData.append(key, value);
      });
      
      // Add access token to the request
      apiFormData.append('access_token', accessToken);
      
      // Make API request
      const response = await fetch('/api/create-association', {
        method: 'POST',
        body: apiFormData,
      });
      
      const data: AssociationRegistrationResponse = await response.json();
      
      console.log('API Response received:', data);
      console.log('API Response structure:', Object.keys(data));
      if (data.page_data) {
        console.log('page_data fields:', Object.keys(data.page_data));
      }
      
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
          throw new Error(`Failed to create association (Status: ${data.api_status || response.status})`);
        }
      }
      
      // Set success and store response data
      setSuccess(true);
      
      // Store the original API response in the context
      // The context will handle the data transformation
      setAssociationData(data);
      
      // Store the response data for display in this component
      setResponseData({
        name: data.page_data?.name || data.page_data?.page_title || data.page_name,
        url: data.page_data?.url || data.url
      });
      
      // Reset form
      setFormData({
        page_name: '',
        page_title: '',
        page_category: '2',
        page_description: '',
        page_sub_category: '2',
      });
      
      console.log('Passing data to success step:', data);
      
      // Call onSuccess to advance to next step
      if (onSuccess) {
        setTimeout(() => {
          onSuccess(data); // Pass the original API response data
        }, 2000); // Delay to allow the user to see the success message
      }
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Filter sub-categories based on selected category
  const filteredSubCategories = PAGE_SUB_CATEGORIES.filter(
    sc => sc.categoryId === formData.page_category
  );
  
  // Render login prompt if not authenticated and no admin token is provided
  if (!isAuthenticated && !adminToken) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Register Association</h2>
        <div className="mb-4 p-3 bg-yellow-100 text-yellow-700 rounded-md">
          You need to log in before creating an association.
        </div>
        <button
          onClick={() => login('windows')}
          className="w-full bg-[#FF9500] text-white py-2 px-4 rounded-md hover:bg-[#e68600] transition-colors"
        >
          Log In
        </button>
      </div>
    );
  }
  
  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center">Register Association</h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}
      
      {success && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
          <p className="font-bold">Association registered successfully!</p>
          <p className="mt-1 text-sm">Please wait, redirecting to the success page...</p>
          {responseData && (
            <div className="mt-2">
              <p><strong>Name:</strong> {responseData.name}</p>
              {responseData.url && (
                <p>
                  <strong>URL:</strong>{' '}
                  <a 
                    href={responseData.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[#FF9500] hover:underline"
                  >
                    {responseData.url}
                  </a>
                </p>
              )}
            </div>
          )}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="page_name">
              Association Handle
            </label>
            <input
              id="page_name"
              name="page_name"
              type="text"
              required
              value={formData.page_name}
              onChange={handleChange}
              placeholder="e.g. acme_association (no spaces)"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <p className="mt-1 text-xs text-gray-500">
              This will be used in your association's URL. No spaces or special characters.
            </p>
          </div>
          
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="page_title">
              Association Name
            </label>
            <input
              id="page_title"
              name="page_title"
              type="text"
              required
              value={formData.page_title}
              onChange={handleChange}
              placeholder="e.g. ACME Professional Association"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="page_category">
              Category
            </label>
            <select
              id="page_category"
              name="page_category"
              required
              value={formData.page_category}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            >
              {PAGE_CATEGORIES.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="page_sub_category">
              Sub-Category
            </label>
            <select
              id="page_sub_category"
              name="page_sub_category"
              required
              value={formData.page_sub_category}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            >
              {filteredSubCategories.map(subCategory => (
                <option key={subCategory.id} value={subCategory.id}>
                  {subCategory.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="page_description">
              Description
            </label>
            <textarea
              id="page_description"
              name="page_description"
              required
              value={formData.page_description}
              onChange={handleChange}
              rows={4}
              placeholder="Describe your association..."
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          
          {/* Optional fields - can be expanded as needed */}
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="website">
              Website (Optional)
            </label>
            <input
              id="website"
              name="website"
              type="url"
              value={formData.website || ''}
              onChange={handleChange}
              placeholder="https://www.example.com"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="phone">
                Phone (Optional)
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone || ''}
                onChange={handleChange}
                placeholder="+1 (555) 123-4567"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              />
            </div>
            
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
                Email (Optional)
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email || ''}
                onChange={handleChange}
                placeholder="info@example.com"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              />
            </div>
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
            {isLoading ? 'Registering Association...' : 'Register Association'}
          </button>
        </div>
      </form>
    </div>
  );
}