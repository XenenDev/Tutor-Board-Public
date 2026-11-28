import React, { useEffect, useState } from 'react';
import '../App.css';

const BlankModal = ({ onClose, title, children }) => {
    const [isVisible, setIsVisible] = useState(false); // State to manage modal visibility
    const [isClosing, setIsClosing] = useState(false); // State to handle closing animation

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const handleClose = () => {
        setIsClosing(true); // Start the closing animation
        setTimeout(() => {
            onClose(); // Call the onClose prop after animation ends
        }, 300); // Match the duration of the closing animation
    };

    useEffect(() => {
        if (isClosing) {
            setIsVisible(false); // Reset visibility after closing
        }
    }, [isClosing]);

    return (
        <div
            className={`modal-overlay ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
            onClick={handleClose}
        >
            <div
                className={`modal-content ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
                onClick={(e) => e.stopPropagation()} // Prevent click from bubbling to overlay
            >
                <h2 className="modal-title">{title}</h2>
                
                {children}

                <div className="button-container">
                    <button type="button" onClick={handleClose} className="danger-button">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BlankModal;