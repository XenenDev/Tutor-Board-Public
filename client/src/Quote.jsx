import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from './contexts/AuthContext';
import { httpClient } from './utils/httpClient';
import { useDate } from './contexts/DateContext';
import ToastNotification, { useToast } from './utils/ToastNotification';

const Quote = () => {
    const [showTextBox, setShowTextBox] = useState(false);
    const [quoteText, setQuoteText] = useState('');
    const [quotes, setQuotes] = useState(null);
    const [error, setError] = useState(null);
    const inAction = useRef(false);

    // Integrating toast and auth
    const { toast, showToast, closeToast } = useToast();
    const { isAuthenticated } = useAuth();
    const { getDateWithOffset, getDayOffset } = useDate();

    useEffect(() => {
        fetchQuotes();

        const intervalId = setInterval(() => {
            fetchQuotes();
        }, 15000); //Refreshes every 15 seconds

        return () => clearInterval(intervalId);
    }, [getDateWithOffset]); // Re-fetch when date changes

    const fetchQuotes = async () => {
        try {    
            // If date is provided, include it as a query parameter in the request
            const url = `/quotes?currentDate=${encodeURIComponent(getDateWithOffset())}`
    
            const response = await httpClient.get(url);
    
            setQuotes([...response.data].sort(() => Math.random() - 0.5)); // Randomly shuffle quotes
            setError(null);
        } catch (error) {
            console.error('Error fetching quotes:', error);
            setError('There has been an error fetching quotes.');
        }
    };
    

    const handleAddQuoteClick = () => {
        setQuoteText('');
        setShowTextBox((prev) => !prev);
    };

    const handleSubmitQuote = async (event) => {
        event.preventDefault();

        if (!isAuthenticated) return;
        if (quoteText.length > 100) return;
        if (inAction.current) return;

        inAction.current = true;

        if (quoteText.length === 0) return;

        try {
            await httpClient.post('/quotes', { quote: quoteText });
            
            setQuoteText('');
            setShowTextBox(false);
            showToast('Added your quote!', 'success');
            await fetchQuotes();
        } catch (error) {
            console.error('Error submitting quote:', error);
            const errorMessage = error.response?.data?.message || 'There was an error submitting your quote.';
            showToast(errorMessage, 'error');
        } finally {
            inAction.current = false;
        }
    };

    const handleRemoveQuote = async () => {
        if (!isAuthenticated) return;
        if (inAction.current) return;
        if (!window.confirm("Are you sure you want to remove all quotes that you've made? This action cannot be undone.")) return;

        inAction.current = true;

        try {
            await httpClient.delete('/quotes');
            fetchQuotes();
            showToast('Deleted Quote!', 'success');
        } catch (error) {
            if (error.response?.status === 404) {
                showToast("There's no quotes from you to delete!", 'error');
            } else {
                console.error('Error deleting quote:', error);
                const errorMessage = error.response?.data?.message || 'There was an error deleting your quote.';
                showToast(errorMessage, 'error');
            }
        } finally {
            inAction.current = false;
        }
    };

    return (
        <div className='board-div'>
            <h2>Quotes from the School</h2>
            <div className='quotes'>
                {
                    error ? (
                        <p>{error}</p>
                    ) : (
                        quotes === null ? <p>Loading Quotes ...</p> : (
                            quotes.length === 0 ? (
                                (getDayOffset() === 0 ? <p>There's no quotes yet, add one!</p> : <p>There's no quotes at this point in space-time!</p>)
                            ) : (
                                quotes.map(quote => (
                                    <p key={quote.id}>{quote.class} said: {quote.text}</p>
                                ))
                            )
                        )
                    )
                }
            </div>

            {(isAuthenticated && getDayOffset() === 0) && (
                <div>
                    <button onClick={handleAddQuoteClick} className={showTextBox ? "danger-button" : "green-button"}>
                        {showTextBox ? "Cancel" : "Add a Quote"}
                    </button>
                    <button onClick={handleRemoveQuote}>Remove Quote</button>
                    {showTextBox && (
                        <form onSubmit={handleSubmitQuote}>
                            <input
                                className="default-text-input"
                                type="text"
                                value={quoteText}
                                onChange={(e) => setQuoteText(e.target.value)}
                                maxLength={100}
                                placeholder="Enter quote, stays up for 48 hours"
                            />
                            <button className="green-button" type='submit' disabled={quoteText === ""}>Submit</button>
                        </form>
                    )}
                </div>
            )}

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

export default Quote;
