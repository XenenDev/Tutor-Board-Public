/**
 * Extracts error message from an axios error response
 * @param {Error} error - The axios error object
 * @param {string} fallbackMessage - Default message if no specific error message is found
 * @returns {string} - The error message to display
 */
export const getErrorMessage = (error, fallbackMessage = 'An unexpected error occurred') => {
  // Check if we have a response with a message
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  
  // Check for network errors
  if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
    return 'Unable to connect to server. Please check your connection and try again.';
  }
  
  // Check for timeout errors
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.';
  }
  
  // Return fallback message
  return fallbackMessage;
};

/**
 * Gets appropriate error message based on HTTP status code
 * @param {Error} error - The axios error object
 * @param {Object} statusMessages - Map of status codes to custom messages
 * @param {string} fallbackMessage - Default message if no specific error message is found
 * @returns {string} - The error message to display
 */
export const getErrorMessageByStatus = (error, statusMessages = {}, fallbackMessage) => {
  const status = error.response?.status;
  
  // First check if we have a server-provided message
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  
  // Check for status-specific messages
  if (status && statusMessages[status]) {
    return statusMessages[status];
  }
  
  // Fall back to general error handling
  return getErrorMessage(error, fallbackMessage);
};
