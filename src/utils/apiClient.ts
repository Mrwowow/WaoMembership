import { getAccessToken } from './auth';

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: Record<string, any> | FormData;
  headers?: Record<string, string>;
  useAuth?: boolean;
}

/**
 * API client for making authenticated and unauthenticated requests
 */
export class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://waocard.co/app/api';
  }

  /**
   * Make an API request with optional authentication
   */
  async request<T = any>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const {
      method = 'GET',
      body,
      headers = {},
      useAuth = true,
    } = options;

    // Build the request URL
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    // Prepare headers
    const requestHeaders: Record<string, string> = {
      ...headers,
    };

    // Add authentication token if required
    if (useAuth) {
      try {
        const token = await getAccessToken();
        requestHeaders['Authorization'] = `Bearer ${token}`;
      } catch (error) {
        console.error('Failed to get authentication token:', error);
        throw new Error('Authentication error: Unable to get access token');
      }
    }

    // Prepare the request options
    const requestOptions: RequestInit = {
      method,
      headers: requestHeaders,
    };

    // Add body if provided
    if (body) {
      if (body instanceof FormData) {
        // FormData - the fetch API will set the correct content type
        requestOptions.body = body;
      } else {
        // JSON body
        requestOptions.body = JSON.stringify(body);
        requestHeaders['Content-Type'] = 'application/json';
      }
    }

    try {
      // Make the request
      const response = await fetch(url, requestOptions);
      
      // Parse the response
      const data = await response.json();
      
      // Check if the request was successful
      if (!response.ok) {
        throw new Error(data.message || `Request failed with status ${response.status}`);
      }
      
      return data as T;
    } catch (error) {
      console.error(`API request error for ${url}:`, error);
      throw error;
    }
  }

  /**
   * GET request helper
   */
  async get<T = any>(endpoint: string, options: Omit<ApiOptions, 'method' | 'body'> = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  /**
   * POST request helper
   */
  async post<T = any>(endpoint: string, body: Record<string, any> | FormData, options: Omit<ApiOptions, 'method' | 'body'> = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'POST', body });
  }

  /**
   * PUT request helper
   */
  async put<T = any>(endpoint: string, body: Record<string, any> | FormData, options: Omit<ApiOptions, 'method' | 'body'> = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'PUT', body });
  }

  /**
   * DELETE request helper
   */
  async delete<T = any>(endpoint: string, options: Omit<ApiOptions, 'method'> = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }

  /**
   * PATCH request helper
   */
  async patch<T = any>(endpoint: string, body: Record<string, any> | FormData, options: Omit<ApiOptions, 'method' | 'body'> = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'PATCH', body });
  }
}

// Export a singleton instance
const apiClient = new ApiClient();
export default apiClient;