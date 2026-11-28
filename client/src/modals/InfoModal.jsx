import React, { useEffect, useState } from 'react';
import Leaderboard from '../utils/Leaderboard';
import '../App.css';

const InfoModal = ({ onClose, leaderboardData: { loading, classScores, currentClass } }) => {
    const [isVisible, setIsVisible] = useState(false); // State to manage modal visibility
    const [isClosing, setIsClosing] = useState(false); // State to handle closing animation

    useEffect(() => {
        setIsVisible(true); // Trigger opening animation when modal is rendered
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
                <h2 className="modal-title">Tutor Group Trivia Information</h2>
                <h3>How does it work?</h3>
                <p>Each day starting from 27-Jan and ending on 31-Jan, your class can play a 15 question trivia game. Each question answered correct is worth 1000 points.</p>
                <h3>What are the questions about?</h3>
                <p>Each class has a the same set of questions each day, and these questions have varying topics, from teacher trivia, to geography.</p>
                <h3>How will the winner be decided?</h3>
                <p>The winning class will be decided based on who has the highest number of points by the 31th of January 2025. The live point count for each class can be seen on the leaderboard.</p>
                <h3>Is the 'Trivia Questions' board the same as this?</h3>
                <p>No that board will always be there and doesn't keep track of any score, this board is a limited time event which gives classes a chance to compete against each other!</p>
                <h3>What's the prize for winning?</h3>
                <p>That will be a surprise at the end of the 30 days. Stay tuned!</p>

                <h3>Leaderboard for all classes:</h3>
                {loading ? (
                    <p>Loading ... </p>
                ) : classScores === null ? (
                    <p>There's an error with fetching the leaderboard</p>
                ) : (
                    <Leaderboard classScores={classScores} currentClass={currentClass} topNo={-1} />
                )}

                <div className="button-container">
                    <button type="button" onClick={handleClose} className="danger-button">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InfoModal;
