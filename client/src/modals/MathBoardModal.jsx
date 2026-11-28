import React, { useEffect, useState } from 'react';
import '../App.css';

const MathBoardModal = ({ onClose, problem, difficulty }) => {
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

    const getDifficultyClass = (difficulty) => {
        switch (difficulty.toLowerCase()) {
            case 'easy':
                return 'difficulty-easy';
            case 'hard':
                return 'difficulty-hard';
            case 'insane':
                return 'difficulty-insane';
            default:
                return '';
        }
    };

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
                        Daily Math Problem - 
                        <span className={`difficulty-badge ${getDifficultyClass(difficulty)}`}>
                            {difficulty}
                        </span>
                    </h2>
                    <button 
                        className="close-board-btn" 
                        onClick={handleClose}
                        title="Close Board"
                    >
                        ✕
                    </button>
                </div>

                <div className="large-blackboard">
                    <div className="problem-section">
                        <div className="chalk-text large-problem">
                            {problem}
                        </div>
                    </div>
                    
                    <div className="work-area">
                        <div className="chalk-guidelines">
                            {/* Guidelines for writing work */}
                            {Array.from({ length: 12 }, (_, i) => (
                                <div key={i} className="guideline"></div>
                            ))}
                        </div>
                        <div className="work-space-label">
                            <span className="chalk-text workspace-text">Work Space</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MathBoardModal;
