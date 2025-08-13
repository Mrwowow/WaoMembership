import { NextRequest, NextResponse } from 'next/server';

/**
 * POST handler for authentication
 * Generates an access token by calling the external authentication API
 */
export async function POST(request: NextRequest) {
  try {
    // Get form data from the request
    const formData = await request.formData();
    
    // Get environment variables
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://waocard.co/app/api';
    const SERVER_KEY = process.env.API_SERVER_KEY || '105b1bb6bb635934dc758a8831a201ac';
    const USERNAME = process.env.API_USERNAME || 'admin';
    const PASSWORD = process.env.API_PASSWORD || 'Possible@2024';
    
    // Create a new FormData object for the external API request
    const apiFormData = new FormData();
    apiFormData.append('server_key', SERVER_KEY);
    apiFormData.append('username', USERNAME);
    apiFormData.append('password', PASSWORD);
    apiFormData.append('device_type', formData.get('device_type')?.toString() || 'windows');
    
    // Make the request to the external authentication API
    const response = await fetch(`${API_BASE_URL}/auth`, {
      method: 'POST',
      body: apiFormData,
      headers: {
        // The fetch API will automatically set the Content-Type header for FormData
      },
    });
    
    // Parse the response as JSON
    const data = await response.json();
    
    // Check if the authentication was successful
    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          message: data.message || 'Authentication failed',
          error: data.error || 'Unknown error'
        }, 
        { status: response.status }
      );
    }
    
    // Return the successful response with the access token
    return NextResponse.json({
      success: true,
      access_token: data.access_token,
      user_id: data.user_id,
      expires_in: data.expires_in || process.env.ACCESS_TOKEN_EXPIRY,
      // Include any other relevant data from the response
    });
    
  } catch (error) {
    console.error('Authentication error:', error);
    
    // Return an error response
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to authenticate', 
        error: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}