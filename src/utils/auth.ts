/**
 * Authentication utility functions
 */

interface TokenData {
    access_token: string;
    user_id: string;
    expires_at: number; // Timestamp when the token expires
  }
  
  // In-memory token cache (only used server-side)
  let tokenCache: TokenData | null = null;
  
  /**
   * Generates a new access token or returns a cached one if still valid
   */
  export async function getAccessToken(): Promise<string> {
    // Check if we have a cached token that's still valid
    if (tokenCache && Date.now() < tokenCache.expires_at) {
      return tokenCache.access_token;
    }
  
    try {
      // Create form data for the auth request
      const formData = new FormData();
      formData.append('server_key', process.env.API_SERVER_KEY || '105b1bb6bb635934dc758a8831a201ac');
      formData.append('username', process.env.API_USERNAME || 'admin');
      formData.append('password', process.env.API_PASSWORD || 'Possible@2024');
      formData.append('device_type', 'server');
  
      // Make the request to the auth endpoint
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://waocard.co/app/api';
      const response = await fetch(`${API_BASE_URL}/auth`, {
        method: 'POST',
        body: formData,
      });
  
      // Parse the response
      const data = await response.json();
  
      if (!response.ok || !data.access_token) {
        throw new Error(data.message || 'Failed to get access token');
      }
  
      // Calculate token expiration time
      const expiresIn = parseInt(data.expires_in || process.env.ACCESS_TOKEN_EXPIRY || '3600', 10);
      const expiresAt = Date.now() + expiresIn * 1000;
  
      // Update the token cache
      tokenCache = {
        access_token: data.access_token,
        user_id: data.user_id,
        expires_at: expiresAt,
      };
  
      return data.access_token;
    } catch (error) {
      console.error('Failed to get access token:', error);
      throw error;
    }
  }
  
  /**
   * Clears the token cache, forcing a new token to be generated on the next request
   */
  export function clearTokenCache(): void {
    tokenCache = null;
  }
  
  /**
   * Checks if a token is valid by making a test request to the API
   */
  export async function verifyToken(token: string): Promise<boolean> {
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://waocard.co/app/api';
      const response = await fetch(`${API_BASE_URL}/verify-token`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
      return response.ok;
    } catch (error) {
      console.error('Token verification failed:', error);
      return false;
    }
  }