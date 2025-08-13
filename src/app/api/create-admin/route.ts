import { NextRequest, NextResponse } from 'next/server';

/**
 * API Route to create an admin user
 */
export async function POST(request: NextRequest) {
  try {
    // Get form data from the request
    const formData = await request.formData();
    
    // Get environment variables
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://waocard.co/app/api';
    const SERVER_KEY = process.env.API_SERVER_KEY || '105b1bb6bb635934dc758a8831a201ac';
    
    // Create a new FormData object for the external API request
    const apiFormData = new FormData();
    apiFormData.append('server_key', SERVER_KEY);
    
    // Add required fields for creating an admin
    apiFormData.append('username', formData.get('username')?.toString() || '');
    apiFormData.append('password', formData.get('password')?.toString() || '');
    apiFormData.append('email', formData.get('email')?.toString() || '');
    apiFormData.append('confirm_password', formData.get('confirm_password')?.toString() || '');
    apiFormData.append('first_name', formData.get('first_name')?.toString() || '');
    apiFormData.append('last_name', formData.get('last_name')?.toString() || '');
    
    // Optional fields
    if (formData.has('phone_number')) {
      apiFormData.append('phone_number', formData.get('phone_number')?.toString() || '');
    }
    
    // Make the request to the external API
    const response = await fetch(`${API_BASE_URL}/create-account`, {
      method: 'POST',
      body: apiFormData,
    });
    
    // Parse the response
    const data = await response.json();
    
    // Check for response with an API status code indicating success (2xx)
    const apiStatusCode = data.api_status as string | number;
    const isApiSuccess = typeof apiStatusCode === 'number' 
      ? (apiStatusCode >= 200 && apiStatusCode < 300)
      : (apiStatusCode ? apiStatusCode.toString().startsWith('2') : false);
      
    // Check if the request was successful - consider both HTTP status and api_status
    if (!response.ok || !isApiSuccess) {
      // Handle specific error format: { "api_status": "400", "errors": { "error_id": 4, "error_text": "Username is already taken" } }
      if (data.errors && data.errors.error_text) {
        return NextResponse.json(
          { 
            success: false, 
            message: data.errors.error_text,
            api_status: data.api_status,
            errors: data.errors,
          }, 
          { status: parseInt(data.api_status, 10) || response.status }
        );
      }
      
      // Handle other error formats
      return NextResponse.json(
        { 
          success: false, 
          message: data.error_message || data.message || 'Failed to create admin account',
          error: data.error_code || data.error || 'Unknown error',
          api_status: data.api_status,
        }, 
        { status: parseInt(data.api_status, 10) || response.status }
      );
    }
    
    // Return the successful response, maintaining the original API response format
    // Sample: {"api_status": 200, "access_token": "token", "user_id": "70260"}
    return NextResponse.json({
      success: true,
      api_status: data.api_status,
      message: data.message || 'Registration successful!',
      user_id: data.user_id,
      access_token: data.access_token || null,
    });
    
  } catch (error) {
    console.error('Create admin error:', error);
    
    // Return an error response
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to create admin account', 
        error: error instanceof Error ? error.message : 'Unknown error',
      }, 
      { status: 500 }
    );
  }
}