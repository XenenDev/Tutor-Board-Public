import React, { useState, useEffect, useCallback } from 'react';
import '../App.css';

const ToastNotification = ({ message, type, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isFadingIn, setIsFadingIn] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Trigger fade in immediately
    setIsVisible(true);
    
    // Use a small timeout to ensure the initial render happens first
    const fadeInTimer = setTimeout(() => {
      setIsFadingIn(true);
    }, 10);

    // Set up fade out timer
    const fadeOutTimer = setTimeout(() => {
      setIsFadingIn(false);
      setIsFadingOut(true);
    }, 3000);

    // Close timer
    const closeTimer = setTimeout(() => {
      setIsVisible(false);
      onClose();
    }, 3300);

    return () => {
      clearTimeout(fadeInTimer);
      clearTimeout(fadeOutTimer);
      clearTimeout(closeTimer);
    };
  }, [message, onClose]);

  if (!isVisible) return null;

  return (
    <div 
      className={`toast ${type === 'success' || type === 'error' ? type : 'success'} 
        ${isFadingIn ? 'fade-in' : ''} 
        ${isFadingOut ? 'fade-out' : ''}
      `}
    >
      <div className="toast-header">
        <h3>{type === 'success' ? "Success Message" : type === "error" ? "Error Message" : type}</h3>
        <button 
          className="toast-close-button" 
          onClick={() => {
            setIsFadingIn(false);
            setIsFadingOut(true);
            setTimeout(() => {
              setIsVisible(false);
              onClose();
            }, 300);
          }}
        >
          ×
        </button>
      </div>
      <p>{message}</p>
    </div>
  );
};

export const useToast = () => {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const closeToast = useCallback(() => {
    setToast(null);
  }, []);

  return {
    toast,
    showToast,
    closeToast,
  };
};

export default ToastNotification;