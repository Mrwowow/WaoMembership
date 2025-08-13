import { NextRequest, NextResponse } from 'next/server';
import { getAccessToken } from '@/utils/auth';

/**
 * API Route to register a new association (page)
 */
export async function POST(request: NextRequest) {
  try {
    // Get form data from the request
    const formData = await request.formData();
    
    // Get environment variables
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://waocard.co/app/api';
    const SERVER_KEY = process.env.API_SERVER_KEY || '5119e950c9496e9ee5e80bbf2a411160';
    
    // Get access token for the authenticated user
    let accessToken = formData.get('access_token')?.toString();
    
    // If no token provided in the request, get one using our utility
    if (!accessToken) {
      try {
        accessToken = await getAccessToken();
        console.log('Using default token from utility');
      } catch (error) {
        console.error('Failed to get access token:', error);
        return NextResponse.json(
          { 
            success: false, 
            message: 'Authentication required',
            api_status: 401,
          }, 
          { status: 401 }
        );
      }
    } else {
      console.log('Using provided token from registration flow');
    }
    
    // Create a new FormData object for the external API request
    const apiFormData = new FormData();
    apiFormData.append('server_key', SERVER_KEY);
    
    // Add required fields for creating an association
    apiFormData.append('page_name', formData.get('page_name')?.toString() || '');
    apiFormData.append('page_title', formData.get('page_title')?.toString() || '');
    apiFormData.append('page_category', formData.get('page_category')?.toString() || '');
    apiFormData.append('page_description', formData.get('page_description')?.toString() || '');
    
    // Add optional fields if present
    if (formData.has('page_sub_category')) {
      apiFormData.append('page_sub_category', formData.get('page_sub_category')?.toString() || '');
    }
    
    // Add additional fields if they exist in the request
    [
      'website', 'facebook', 'twitter', 'location', 'phone', 
      'email', 'about', 'address', 'impast_cover', 'impast_avatar'
    ].forEach(field => {
      if (formData.has(field)) {
        apiFormData.append(field, formData.get(field)?.toString() || '');
      }
    });
    
    // Make the request to the external API
    const apiUrl = `${API_BASE_URL}/create-page?access_token=${accessToken}`;
    const response = await fetch(apiUrl, {
      method: 'POST',
      body: apiFormData,
    });
    
    // Parse the response
    const data = await response.json();
    console.log('External API response:', data);
    
    // Check for response with an API status code indicating success (2xx)
    const apiStatusCode = data.api_status as string | number;
    const isApiSuccess = typeof apiStatusCode === 'number' 
      ? (apiStatusCode >= 200 && apiStatusCode < 300)
      : (apiStatusCode ? apiStatusCode.toString().startsWith('2') : false);
    
    // Check if the request was successful - consider both HTTP status and api_status
    if (!response.ok || !isApiSuccess) {
      // Handle specific error format: { "api_status": "400", "errors": { "error_id": 4, "error_text": "..." } }
      if (data.errors && data.errors.error_text) {
        return NextResponse.json(
          { 
            success: false, 
            message: data.errors.error_text,
            api_status: data.api_status,
            errors: data.errors,
          }, 
          { status: parseInt(data.api_status?.toString() || '400', 10) }
        );
      }
      
      // Handle other error formats
      return NextResponse.json(
        { 
          success: false, 
          message: data.error_message || data.message || 'Failed to create association',
          error: data.error_code || data.error || 'Unknown error',
          api_status: data.api_status,
        }, 
        { status: parseInt(data.api_status?.toString() || response.status.toString(), 10) }
      );
    }
    
    // Return the successful response with the full page_data
    return NextResponse.json({
      success: true,
      api_status: data.api_status,
      message: data.message || 'Association registered successfully',
      // Include the entire page_data object from the external API
      page_data: data.page_data,
      // Also include these fields at the top level for backward compatibility
      page_id: data.page_data?.page_id || data.page_id,
      page_name: data.page_data?.page_name || data.page_name,
      url: data.page_data?.url || data.url
    });
    
  } catch (error) {
    console.error('Create association error:', error);
    
    // Return an error response
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to create association', 
        error: error instanceof Error ? error.message : 'Unknown error',
        api_status: 500,
      }, 
      { status: 500 }
    );
  }
}