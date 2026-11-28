import React, { useState, useEffect, useCallback } from 'react';
import NewsletterModal from './modals/NewsletterModal';
import { useAuth } from './contexts/AuthContext';
import { useDate } from './contexts/DateContext';
import ToastNotification, { useToast } from './utils/ToastNotification'; // Importing toast
import httpClient from './utils/httpClient';

const HHISNewsletter = () => {
    const { isAuthenticated } = useAuth();
    const { getDateWithOffset } = useDate();
    const [isModalOpen, setModalOpen] = useState(false);
    const [isFormOpen, setFormOpen] = useState(false);
    const [newsletterURL, setNewsletterURL] = useState(""); 
    const [newsletterDate, setNewsletterDate] = useState(null);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState(null);
    const [isFormValid, setIsFormValid] = useState(false);

    const { toast, showToast, closeToast } = useToast();


    useEffect(() => {
        const getTodayDate = () => {
            const today = new Date();
            return today.toISOString().split('T')[0];
        };
    
        setFormData({ publishedDate: getTodayDate(), newsletterURL: "" }); // Call the function
    }, [isFormOpen]);
    

    useEffect(() => {
        // Validate form data to enable/disable the button
        if (formData === null) {
            setIsFormValid(false)
        } else {
            setIsFormValid(
                formData.publishedDate.trim() !== "" && formData.newsletterURL.trim() !== ""
            );
        }
    }, [formData]);

    const fetchPreviousNewsletter = async () => {
        try {
            setLoading(true);
            // Format the date to match the expected format (YYYY-MM-DD)
            const formattedDate = getDateWithOffset().toISOString().split('T')[0];

            const response = await httpClient.get(`/newsletters?date=${encodeURIComponent(formattedDate)}`);

            if (response.data && response.data.newsletter) {
                // Update the state with the fetched newsletter data
                setNewsletterURL(response.data.newsletter.url);
                setNewsletterDate(new Date(response.data.newsletter.published));
            } else {
                setNewsletterURL("");
                setNewsletterDate(null);
            }
        } catch (error) {
            if (error.response?.status === 404) {
                setNewsletterURL("");
                setNewsletterDate(null);
            } else {
                console.error('Unexpected error while fetching the newsletter:', error);
            }
        } finally {
            setLoading(false);
        }
    };

    // Fetch the previous newsletter whenever the component mounts or the `newsletterDate` changes
    useEffect(() => {
        // Fetch the previous newsletter when component mounts or `newsletterDate` changes
        fetchPreviousNewsletter();
    }, [getDateWithOffset]); // Re-fetch when date changes

    const formatDate = (date) => {
        return date.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const submitNewsletter = useCallback(async (event) => {
        event.preventDefault();
    
        if (!isFormValid) {
            console.error("Form data is invalid. Make sure all fields are filled.");
            return;
        }
    
        try {
            // Extract the form data
            const { newsletterURL, publishedDate } = formData;
    
            // Make a POST request to the backend API
            const response = await httpClient.post('/newsletters', {
                url: newsletterURL,
                date_published: publishedDate,
            });
    
            // Handle the API response
            if (response.data) {
                // Display a success message
                showToast("Newsletter successfully added!", 'success');
        
                // Clear the form fields
                setNewsletterURL("");
                setNewsletterDate("");
                setFormData({ publishedDate: "", newsletterURL: "" });
                setFormOpen(false);
                await fetchPreviousNewsletter();
            }
        } catch (error) {
            // Handle any unexpected errors (e.g., network issues)
            const errorMessage = error.response?.data?.message || "An unexpected error occurred. Please try again.";
            console.error("Unexpected error occurred:", error);
            showToast(`Failed to add newsletter: ${errorMessage}`, 'error');
        }
    }, [formData, isFormValid]);

    return (
        <div className="board-div">
            <h2 className="board-title">HHIS Newsletter</h2>

            {
                loading ?
                    <p>Fetching...</p> :
                    (
                        newsletterURL === "" ?
                            <p>There's no newsletter from this date or before</p> :
                            <p>From: {formatDate(new Date(newsletterDate))}</p>
                    )
            }

            <button onClick={() => { setModalOpen(true); }} disabled={loading || newsletterURL === ""}>Read Now</button>

            {isModalOpen && <NewsletterModal onClose={() => { setModalOpen(false); }}>
                <p>From: {formatDate(new Date(newsletterDate))}</p>
                <div className="newsletter-container">
                    <iframe className="newsletter-window" src={newsletterURL} allow="autoplay"></iframe>
                </div>
            </NewsletterModal>}
                        
            {isAuthenticated && 
                <div>
                <button onClick={() => {setFormOpen(prev => !prev)}}>{isFormOpen ? "Close Update Form" : "Open Update Form"}</button>
                {isFormOpen &&
                <form onSubmit={submitNewsletter} className="newsletter-form">
                    <input 
                        type="date" 
                        name="publishedDate" 
                        className="default-text-input" 
                        value={formData.publishedDate}
                        onChange={handleFormChange}
                        required
                    />
                    <br />
                    <input 
                        type="text" 
                        placeholder="Paste the newsletter URL" 
                        name="newsletterURL" 
                        className="default-text-input" 
                        value={formData.newsletterURL}
                        onChange={handleFormChange}
                        required
                    />
                    <br />
                    <button 
                        type="submit" 
                        className="green-button" 
                        disabled={!isFormValid} // Disable button if form is invalid
                    >
                        Update Newsletter
                    </button>
                </form>
                }
                </div>
            }

            {toast && (
                <ToastNotification
                    message={toast.message}
                    type={toast.type}
                    onClose={closeToast}
                />
            )}
        </div>
    );
}

export default HHISNewsletter;
