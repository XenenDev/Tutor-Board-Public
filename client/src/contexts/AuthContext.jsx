import React, { createContext, useContext, useState, useEffect } from 'react';
import httpClient from '../utils/httpClient';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    isLoading: true,
    user: null,
    error: null
  });

  const [isValidating, setIsValidating] = useState(false);

  const validateToken = async () => {
    // Prevent multiple simultaneous validation calls
    if (isValidating) {
      console.log('Already validating, skipping duplicate call');
      return authState.isAuthenticated;
    }

    console.log('Making validate-token request');
    setIsValidating(true);

    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

      const response = await httpClient.post('/validate-token');

      if (response.data && response.data.decoded) {
        setAuthState({
          isAuthenticated: true,
          isLoading: false,
          user: {
            id: response.data.decoded.id,
            username: response.data.decoded.name
          },
          error: null
        });
        console.log('Token validation successful');
        return true;
      }
    } catch (error) {
      console.log('Token validation failed:', error.response?.status);
      setAuthState({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: error.response?.data?.message || 'Authentication failed'
      });
      return false;
    } finally {
      setIsValidating(false);
    }
  };

  const login = async (credentials) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await httpClient.post('/login', credentials);
      
      if (response.data && response.data.success) {
        // Token is now in httpOnly cookie, validate to get user info
        const isValid = await validateToken();
        if (isValid) {
          return { success: true, message: 'Login successful!' };
        } else {
          throw new Error('Token validation failed after login');
        }
      } else {
        throw new Error(response.data?.message || 'Login failed');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      setAuthState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: errorMessage 
      }));
      return { success: false, message: errorMessage };
    }
  };

  const logout = async () => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      await httpClient.post('/logout');
      
      setAuthState({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: null
      });
      
      // Preserve theme, font, and UI preferences during logout
      const preservedData = {
        'tutorboard-theme': localStorage.getItem('tutorboard-theme'),
        'tutorboard-font': localStorage.getItem('tutorboard-font'),
        'tutorboard-buttons-visible': localStorage.getItem('tutorboard-buttons-visible'),
        'weatherData': localStorage.getItem('weatherData'),
        'weatherTime': localStorage.getItem('weatherTime'),
        'dayOffset': localStorage.getItem('dayOffset'),
        'showLoginMessage': localStorage.getItem('showLoginMessage'),
        'showLogoutMessage': localStorage.getItem('showLogoutMessage')
      };
      
      localStorage.clear();
      
      // Restore preserved data
      Object.entries(preservedData).forEach(([key, value]) => {
        if (value !== null) {
          localStorage.setItem(key, value);
        }
      });
      
      localStorage.setItem('firstVisit', false);
      return { success: true, message: 'Logout successful!' };
    } catch (error) {
      console.error('Logout error:', error);
      // Even if logout fails, clear local auth state
      setAuthState({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: null
      });
      return { success: false, message: 'Logout failed' };
    }
  };

  const refreshAuth = async () => {
    return await validateToken();
  };

  // Initial token validation on app load - ONLY ONCE
  useEffect(() => {
    // Set flag to indicate AuthContext is available
    if (typeof window !== 'undefined') {
      window.__AUTH_CONTEXT_AVAILABLE__ = true;
      
      // Override global fetch to block validate-token requests
      const originalFetch = window.fetch;
      window.fetch = function(...args) {
        const url = args[0];
        if (typeof url === 'string' && url.includes('/validate-token')) {
          console.warn('🚫 BLOCKED direct fetch to validate-token - use AuthContext instead');
          return Promise.reject(new Error('Direct validate-token calls are blocked. Use AuthContext.'));
        }
        return originalFetch.apply(this, args);
      };
    }
    
    // Only validate once on mount
    validateToken();

    // Listen for global logout events from httpClient
    const handleGlobalLogout = (event) => {
      console.log('Global logout triggered:', event.detail?.reason);
      setAuthState({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: event.detail?.reason || 'Session expired'
      });
      
      // Preserve theme, font, and UI preferences during global logout
      const preservedData = {
        'tutorboard-theme': localStorage.getItem('tutorboard-theme'),
        'tutorboard-font': localStorage.getItem('tutorboard-font'),
        'tutorboard-buttons-visible': localStorage.getItem('tutorboard-buttons-visible'),
        'weatherData': localStorage.getItem('weatherData'),
        'weatherTime': localStorage.getItem('weatherTime'),
        'dayOffset': localStorage.getItem('dayOffset'),
        'showLoginMessage': localStorage.getItem('showLoginMessage'),
        'showLogoutMessage': localStorage.getItem('showLogoutMessage')
      };
      
      localStorage.clear();
      
      // Restore preserved data
      Object.entries(preservedData).forEach(([key, value]) => {
        if (value !== null) {
          localStorage.setItem(key, value);
        }
      });
      
      localStorage.setItem('firstVisit', false);
    };

    window.addEventListener('auth:logout', handleGlobalLogout);

    return () => {
      window.removeEventListener('auth:logout', handleGlobalLogout);
      if (typeof window !== 'undefined') {
        window.__AUTH_CONTEXT_AVAILABLE__ = false;
        // Restore original fetch
        if (window.fetch.__original) {
          window.fetch = window.fetch.__original;
        }
      }
    };
  }, []); // NO DEPENDENCIES - only run once

  const value = {
    ...authState,
    login,
    logout,
    refreshAuth,
    validateToken
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
