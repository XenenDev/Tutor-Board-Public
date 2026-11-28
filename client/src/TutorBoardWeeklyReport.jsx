import React, { useState, useEffect } from 'react';
import ToastNotification, { useToast } from './utils/ToastNotification';
import httpClient from './utils/httpClient';

function TutorBoardWeeklyReport() {
    const { toast, showToast, closeToast } = useToast();
    const [formData, setFormData] = useState({
        responsePreference: ''
    });
    const [isModalOpen, setIsModalOpen] = useState(false); // State to manage modal visibility

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleGoogleSignup = async () => {
        try {
            // Store the preferences so they persist across redirects
            localStorage.setItem('responsePreference', formData.responsePreference);
            const response = await httpClient.get('/auth/google');
            window.location.href = response.data.url; // Redirect to Google's OAuth URL
        } catch (error) {
            console.error('Error initiating Google signup:', error);
            showToast('Failed to initiate Google signup.', 'error');
        }
    };

    // New useEffect hook to handle the callback
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');

        if (code) {
            // Retrieve the responsePreference from localStorage
            const storedResponsePreference = localStorage.getItem('responsePreference') || '';
            // Send the code to your backend
            const sendCodeToBackend = async (code) => {
                try {
                    const response = await httpClient.post('/auth/google/callback', { 
                        code, 
                        responsePreference: storedResponsePreference 
                    });

                    if (response.data) {
                        showToast('Successfully signed up for the weekly report!', 'success');
                        // Clear form and localStorage
                        setFormData({
                            responsePreference: ''
                        });
                        localStorage.removeItem('responsePreference');
                    }
                } catch (error) {
                    console.error('Error sending code to backend:', error);
                    const errorMessage = error.response?.data?.message || 'Error signing up for weekly report';
                    showToast(errorMessage, 'error');
                } finally {
                    // Always remove the code from the URL to prevent infinite loop
                    window.history.replaceState({}, document.title, window.location.pathname);
                }
            };
            sendCodeToBackend(code);
        }
    }, [showToast]);

    const fillTextArea = (text) => {
        setFormData(prev => ({
            ...prev,
            responsePreference: text
        }));
    };

    return (
        <div className='board-div'>
            <h2>Tutor Board Personalized Weekly Report Sign Up</h2>
            <p>Sign up for a personalized weekly mail system to stay up-to-date and on top of your Google Classroom feed. Perfect for students who want to be ahead of their assignments! <em className="clickable" onClick={() => setIsModalOpen(true)}>To unsubscribe click here.</em></p>
            <h3>Response Style Preferences:</h3>
            <div>
                <button type="button" onClick={() => fillTextArea("I want a letter that is formal and professional. To the point, yet still covers everything. Perfect for those who appreciate a business-like approach.")}>😐Formal</button>
                <button type="button" onClick={() => fillTextArea("I want a letter that is casual and friendly. The tone should be inviting, conversational, and self-reflective. Like getting updates from a supportive friend.")}>☺️Friendly</button>
                <button type="button" onClick={() => fillTextArea("I want a letter that is like that of a wise, old mentor, giving advice about time managent and commenting on the progress with tasks.")}>🧓Mentor</button>
                <button type="button" onClick={() => fillTextArea("I want a letter that is written in Shakespearean English. Thou shalt receive thy updates in most eloquent verse.")}>✒️Shakespeare</button>
                <button type="button" onClick={() => fillTextArea("I want a letter that has a very strict manner, will get angry if I have overdue assignments or haven't done any homework. Includes tough love reminders to keep you on track.")}>😡Strict</button>
                <button type="button" onClick={() => fillTextArea("I want a letter that repeats word for word what comes out of Google Classroom. No interpretation, just pure information as it appears.")}>😀Verbatim</button>
                <button type="button" onClick={() => fillTextArea("I want a letter that is concise and to the point. Keep things short, yet comprehensive and leave out notices that aren't important. Ideal for busy students who need quick updates.")}>👌Concise</button>
                <button type="button" onClick={() => fillTextArea("I want a letter that is humorous and light-hearted and makes jokes to cheer you up a little (without being annoying). Makes learning updates fun and entertaining.")}>😂Humorous</button>
                <button type="button" onClick={() => fillTextArea("I want a letter that is encouraging and motivational, focusing on celebrating achievements and progress while providing gentle reminders for upcoming tasks. Perfect for those who need positivity in their academic journey.")}>🌟Motivational</button>
            </div>
            <textarea
                name="responsePreference"
                value={formData.responsePreference}
                onChange={handleInputChange}
                placeholder="What tone, style, or other instruction would you like the weekly report to be written with?"
                maxLength={1024}
                className="default-text-input"
            /><br/>
            <button
                type="button"
                className='special-button'
                onClick={handleGoogleSignup}
            >
                Sign Up with Google
            </button>

            {toast && (
                <ToastNotification
                    message={toast.message}
                    type={toast.type}
                    onClose={closeToast}
                />
            )}

            {isModalOpen && <UnsubscribeModal onClose={() => setIsModalOpen(false)} onUnsubscribe={(email) => showToast(`Successfully unsubscribed '${email}' from the mailing list!`, "success")}/>}
        </div>
    );
}


const UnsubscribeModal = ({ onClose, onUnsubscribe }) => {
    const [isVisible, setIsVisible] = useState(false); // State to manage modal visibility
    const [isClosing, setIsClosing] = useState(false); // State to handle closing animation
    const [email, setEmail] = useState(''); // State to manage email input
    const { toast, showToast, closeToast } = useToast();

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const handleClose = () => {
        setIsClosing(true); // Start the closing animation
        setTimeout(() => {
            onClose(); // Call the onClose prop after animation ends, true inficates unsubscribe was successful
        }, 300); // Match the duration of the closing animation
    };

    const handleUnsubscribe = async (e) => {
        e.preventDefault();
        try {
            const response = await httpClient.delete(`/mailing-list/${email}`);
            
            if (response.data) {
                onUnsubscribe(email);
                setEmail(''); // Clear the email input after successful unsubscribe
                handleClose();
            }
        } catch (error) {   
            console.error('Error unsubscribing:', error);
            if (error.response?.status === 404) {
                showToast('Email not found in mailing list. Please check your email and try again.', 'error');
            } else {
                showToast('Failed to unsubscribe. Please check your email or try again later', 'error');
            }
        }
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
                <h2 className="modal-title">Unsubscribe From Your Personalized Weekly Emails</h2>
                
                <form onSubmit={handleUnsubscribe}>
                    <h3>Email to unsubscribe:</h3>
                    <input type="email" placeholder="Enter your email to unsubscribe" onChange={(e) => setEmail(e.target.value)} value={email} required/><br/>

                    <div className="button-container">
                        <button type="button" onClick={handleClose} className="danger-button">
                            Close
                        </button>
                        <button type="submit" className="special-button">
                            Unsubscribe
                        </button>
                    </div>
                </form>
            </div>
            {toast && (
                    <ToastNotification
                        message={toast.message}
                        type={toast.type}
                        onClose={closeToast}
                    />
            )}
        </div>
    );
};

export default TutorBoardWeeklyReport;