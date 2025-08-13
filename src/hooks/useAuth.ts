'use client';

import { useState, useEffect } from 'react';

interface AuthState {
  isLoading: boolean;
  isAuthenticated: boolean;
  token: string | null;
  error: string | null;
}

interface UseAuthResult extends AuthState {
  login: (deviceType?: string) => Promise<void>;
  logout: () => void;
}

/**
 * Hook for handling authentication in client components
 */
export function useAuth(): UseAuthResult {
  const [authState, setAuthState] = useState<AuthState>({
    isLoading: true,
    isAuthenticated: false,
    token: null,
    error: null,
  });

  // Initialize auth state from localStorage on component mount
  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token');
    const expiresAt = localStorage.getItem('auth_expires_at');
    
    if (storedToken && expiresAt && new Date().getTime() < parseInt(expiresAt, 10)) {
      // Token exists and is not expired
      setAuthState({
        isLoading: false,
        isAuthenticated: true,
        token: storedToken,
        error: null,
      });
    } else {
      // No token or expired token
      if (storedToken) {
        // Clear expired token
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_expires_at');
      }
      
      setAuthState({
        isLoading: false,
        isAuthenticated: false,
        token: null,
        error: null,
      });
    }
  }, []);

  /**
   * Login function - calls the authentication API endpoint
   */
  const login = async (deviceType: string = 'windows') => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Create form data for the request
      const formData = new FormData();
      formData.append('device_type', deviceType);
      
      // Call our internal auth API endpoint
      const response = await fetch('/api/auth', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Authentication failed');
      }
      
      // Calculate expiration time
      const expiresIn = parseInt(data.expires_in || '3600', 10);
      const expiresAt = new Date().getTime() + expiresIn * 1000;
      
      // Store the token in localStorage
      localStorage.setItem('auth_token', data.access_token);
      localStorage.setItem('auth_expires_at', expiresAt.toString());
      
      // Update auth state
      setAuthState({
        isLoading: false,
        isAuthenticated: true,
        token: data.access_token,
        error: null,
      });
    } catch (error) {
      console.error('Login error:', error);
      
      setAuthState({
        isLoading: false,
        isAuthenticated: false,
        token: null,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      });
    }
  };

  /**
   * Logout function - clears the stored token
   */
  const logout = () => {
    // Remove token from localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_expires_at');
    
    // Update auth state
    setAuthState({
      isLoading: false,
      isAuthenticated: false,
      token: null,
      error: null,
    });
  };

  return {
    ...authState,
    login,
    logout,
  };
}