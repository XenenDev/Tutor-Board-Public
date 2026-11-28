import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

// Create axios instance with default config
const httpClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for cookies
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Queue to store failed requests during token refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  
  failedQueue = [];
};

// Request interceptor
httpClient.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling 403 errors and token refresh
httpClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Don't retry /validate-token requests that fail with 400 (no token)
    if (originalRequest.url?.includes('/validate-token') && error.response?.status === 400) {
      return Promise.reject(error);
    }

    // Handle 401/403 errors (token expired/invalid) but not 400 errors during logout
    if ((error.response?.status === 401 || error.response?.status === 403) && 
        !originalRequest._retry && 
        !originalRequest.url?.includes('/logout')) {
      
      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(() => {
          return httpClient(originalRequest);
        }).catch((err) => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Attempt to refresh the token
        const response = await axios.post(`${API_BASE_URL}/refresh-token`, {}, {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
          }
        });

        if (response.status === 200) {
          // Token refreshed successfully, process the queue
          processQueue(null, 'refreshed');
          isRefreshing = false;
          
          // Retry the original request
          return httpClient(originalRequest);
        }
      } catch (refreshError) {
        // Token refresh failed
        console.error('Token refresh failed:', refreshError);
        processQueue(refreshError, null);
        isRefreshing = false;

        // Only trigger logout if it's not already a logout request
        if (typeof window !== 'undefined' && !originalRequest.url?.includes('/logout')) {
          // Trigger global logout event for AuthContext to handle
          const event = new CustomEvent('auth:logout', { 
            detail: { reason: 'Token refresh failed' }
          });
          window.dispatchEvent(event);
        }

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export { httpClient };
export default httpClient;
