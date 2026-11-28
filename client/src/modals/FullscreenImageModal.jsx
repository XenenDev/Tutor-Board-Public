import { useEffect, useState } from 'react';
import '../App.css';

const FullScreenImageModal = ({ imageUrl, title, onClose }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            onClose();
        }, 300);
    };

    useEffect(() => {
        if (isClosing) {
            setIsVisible(false);
        }
    }, [isClosing]);

    return (
        <div
            className={`modal-overlay math-board-overlay ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
            onClick={handleClose}
        >
            <div
                className={`modal-content math-board-modal ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="math-board-header">
                    <h2 className="math-board-title">
                        {title || 'Image'}
                    </h2>
                    <button 
                        className="close-board-btn" 
                        onClick={handleClose}
                        title="Close"
                    >
                        ✕
                    </button>
                </div>

                <img 
                    src={imageUrl} 
                    alt={title || 'Fullscreen image'}
                    className="fullscreen-image"
                    style={{ maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain' }}
                />
            </div>
        </div>
    );
};

export default FullScreenImageModal;
