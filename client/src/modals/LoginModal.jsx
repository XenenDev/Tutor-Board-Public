import React, { useEffect, useState, useCallback } from 'react';
import '../App.css';

const LoginModal = ({ onClose, onSubmit, isLoading, message }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    // Use useCallback to memoize the close handler
    const handleClose = useCallback(() => {
        setIsClosing(true);
        const closeTimer = setTimeout(() => {
            onClose();
        }, 300);

        // Clean up the timer to prevent memory leaks
        return () => clearTimeout(closeTimer);
    }, [onClose]);

    // Initialize visibility when component mounts
    useEffect(() => {
        setIsVisible(true);
    }, []);

    // Reset visibility when closing
    useEffect(() => {
        if (isClosing) {
            setIsVisible(false);
        }
    }, [isClosing]);

    // Memoize form submit handler
    const handleFormSubmit = useCallback((event) => {
        event.preventDefault();
        const formData = new FormData(event.target);
        const data = Object.fromEntries(formData.entries());

        // Trim name if exists
        if (data.name) {
            data.name = data.name.trim();
        }

        // Only submit if not already loading
        if (!isLoading) {
            onSubmit(data);
        }
    }, [isLoading, onSubmit]);

    return (
        <div
            className={`modal-overlay ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
            onClick={handleClose}
        >
            <div
                className={`modal-content ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="modal-title">Log in as a Teacher</h2>
                <form id="notice-form" onSubmit={handleFormSubmit}>
                    <div>
                        <h3>Tutor Group:</h3>
                        <input 
                            type="text" 
                            className="name" 
                            name="name" 
                            maxLength="255" 
                            required 
                        />
                    </div>

                    <div>
                        <h3>Password:</h3>
                        <input 
                            type="password" 
                            className="password" 
                            name="password" 
                            maxLength="255" 
                            required 
                        />
                    </div>

                    {/* Status message rendering */}
                    {isLoading ? (
                        <p>Logging you in...</p>
                    ) : message ? (
                        <p className={message === "Login Successful!" ? 'correct-label' : 'incorrect-label'}>
                            {message}
                        </p>
                    ) : (
                        <p>Enter your login details!</p>
                    )}

                    <div className="button-container">
                        <button 
                            type="button" 
                            onClick={handleClose} 
                            className="danger-button"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="green-button" 
                            disabled={isLoading}
                        >
                            Log in
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginModal;