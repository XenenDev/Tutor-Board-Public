import React, { useEffect, useState, useCallback } from 'react';
import '../App.css';

const NewsletterModal = ({ onClose, children }) => {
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

    return (
        <div
            className={`modal-overlay ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
            onClick={handleClose}
        >
            <div
                className={`modal-content ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="modal-title">HHIS Newsletter</h2>
                {children}
                <div className="button-container">
                    <button 
                        type="button" 
                        onClick={handleClose} 
                        className="danger-button"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NewsletterModal;