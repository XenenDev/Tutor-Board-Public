// Backwards compatibility layer for components still using old auth methods
import { useAuth } from '../contexts/AuthContext';

// Hook for components that need checkIsAdmin functionality
export const useAuthCompat = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  
  // Backwards compatible function that returns a promise like the old checkIsAdmin
  const checkIsAdmin = async () => {
    return isAuthenticated;
  };
  
  // Backwards compatible function for checking login status
  const checkLoginStatus = async () => {
    return isAuthenticated;
  };
  
  return {
    checkIsAdmin,
    checkLoginStatus,
    isLoggedIn: isAuthenticated,
    isAdmin: isAuthenticated,
    isLoading,
    user
  };
};

export default useAuthCompat;
