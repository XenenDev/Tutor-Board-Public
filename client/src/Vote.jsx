import React, { useState, useEffect } from 'react';
import { useDate } from './contexts/DateContext';
import { useAuth } from './contexts/AuthContext';
import hotTopics from './assets/hot_topics.json';
import ToastNotification, { useToast } from './utils/ToastNotification';
import httpClient from './utils/httpClient';

const Vote = () => {
    const { isAuthenticated } = useAuth();
    const { getRandomNumberOfToday, getDateWithOffset } = useDate();
    const [topic, setTopic] = useState('');
    const [category, setCategory] = useState('');
    const [options, setOptions] = useState([]);
    const [votes, setVotes] = useState({});
    const [classVotes, setClassVotes] = useState({});
    const [hasVoted, setHasVoted] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [todaysTopicId, setTodaysTopicId] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast, showToast, closeToast } = useToast();

    // Use imported JSON data
    const topics = hotTopics;

    const getTopicForToday = () => {
        // Use date-based selection to ensure same topic for all users on same day
        const index = Math.floor(getRandomNumberOfToday() * topics.length);
        return topics[index];
    };

    const fetchClassVotes = async (topicId, userLoggedIn = false) => {
        try {
            const currentDate = getDateWithOffset().toISOString().split('T')[0];
            
            // Fetch class votes
            const publicResponse = await httpClient.get(`/hot-topics/class-votes?topicId=${topicId}&date=${currentDate}`);
            
            if (publicResponse.data) {
                setVotes(publicResponse.data.votes || {});
                
                // If user is logged in, also check if they have voted
                if (userLoggedIn) {
                    try {
                        const authResponse = await httpClient.get(`/hot-topics/class-votes?topicId=${topicId}&date=${currentDate}`);
                        
                        if (authResponse.data) {
                            const authData = authResponse.data;
                            setHasVoted(authData.hasVoted || false);
                            if (authData.hasVoted) {
                                setShowResults(true);
                            }
                        }
                    } catch (authError) {
                        console.log('Could not check vote status with auth, continuing with public results');
                    }
                }
                
                // Always show results if there are votes
                if (Object.keys(publicResponse.data.votes || {}).length > 0) {
                    setShowResults(true);
                }
            } else {
                showToast('Failed to load voting results. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Error fetching class votes:', error);
            const errorMessage = error.response?.data?.message || 'Unable to connect to server. Voting results may not be available.';
            showToast(errorMessage, 'error');
        }
    };

    const handleVoteCountChange = (option, value) => {
        const numValue = parseInt(value) || 0;
        if (numValue < 0) return; // Don't allow negative numbers
        
        setClassVotes(prev => ({
            ...prev,
            [option]: numValue
        }));
    };

    const handleSubmitClassVotes = async () => {
        if (hasVoted) {
            showToast('You have already submitted class votes for today\'s topic!', 'error');
            return;
        }
        
        if (!isAuthenticated) {
            showToast('You must be logged in to submit class votes.', 'error');
            return;
        }

        // Validate that at least one vote is entered
        const totalVotes = Object.values(classVotes).reduce((sum, count) => sum + (count || 0), 0);
        if (totalVotes === 0) {
            showToast('Please enter at least one vote before submitting.', 'error');
            return;
        }

        setIsSubmitting(true);
        
        try {
            const currentDate = getDateWithOffset().toISOString().split('T')[0];
            const response = await httpClient.post('/hot-topics/class-vote', {
                topicId: todaysTopicId,
                votes: classVotes,
                date: currentDate
            });

            if (response.data) {
                setVotes(response.data.votes);
                setHasVoted(true);
                setShowResults(true);
                showToast(`Class votes submitted successfully! Total votes: ${totalVotes}`, 'success');
            }
        } catch (error) {
            console.error('Error submitting class votes:', error);
            const errorMessage = error.response?.data?.message || 'Failed to submit class votes. Please try again.';
            showToast(errorMessage, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const getTotalVotes = () => {
        return Object.values(votes).reduce((total, count) => total + count, 0);
    };

    const getVotePercentage = (option) => {
        const totalVotes = getTotalVotes();
        if (totalVotes === 0) return 0;
        return Math.round(((votes[option] || 0) / totalVotes) * 100);
    };

    const getMostPopular = () => {
        let maxVotes = 0;
        let popular = '';
        Object.entries(votes).forEach(([option, count]) => {
            if (count > maxVotes) {
                maxVotes = count;
                popular = option;
            }
        });
        return popular;
    };

    useEffect(() => {
        const initializeComponent = async () => {
            setIsLoading(true);
            
            try {
                // Get today's topic (consistent for all users)
                const todaysTopic = getTopicForToday();
                setTopic(todaysTopic.topic);
                setCategory(todaysTopic.category);
                setOptions(todaysTopic.options);
                setTodaysTopicId(todaysTopic.id);
                
                // Initialize class votes object with 0s for each option
                const initialVotes = {};
                todaysTopic.options.forEach(option => {
                    initialVotes[option] = 0;
                });
                setClassVotes(initialVotes);
                
                // Fetch class votes
                await fetchClassVotes(todaysTopic.id, isAuthenticated);
            } catch (error) {
                console.error('Error initializing Vote component:', error);
                showToast('Failed to load today\'s hot topic. Please refresh the page.', 'error');
            }
            
            setIsLoading(false);
        };

        initializeComponent();
    }, [getRandomNumberOfToday, getDateWithOffset]);

    useEffect(() => {
        // Auto-refresh votes every 30 seconds
        const interval = setInterval(() => {
            if (todaysTopicId) {
                fetchClassVotes(todaysTopicId, isAuthenticated);
            }
        }, 30000);
        
        return () => clearInterval(interval);
    }, [todaysTopicId, isAuthenticated, getDateWithOffset]);

    if (isLoading) {
        return (
            <div className="board-div">
                <h2 className="board-title">Class Vote on Hot Topic</h2>
                <p>Loading today's topic...</p>
            </div>
        );
    }

    return (
        <div className='board-div'>
            <h2 className="board-title">Class Vote on Hot Topic</h2>
            
            <h3 className="hot-topic-question">{topic}</h3>
            
            {!hasVoted && isAuthenticated && (
                <div className="voting-section">
                    <p className="vote-prompt">Enter the number of students in your class who voted for each option:</p>
                    <div className="class-vote-options">
                        {options.map((option, index) => (
                            <div key={index} className="class-vote-option">
                                <label className="option-label">{option}:</label>
                                <input
                                    type="number"
                                    min="0"
                                    className="vote-count-input"
                                    value={classVotes[option] || ''}
                                    onChange={(e) => handleVoteCountChange(option, e.target.value)}
                                    placeholder="0"
                                />
                            </div>
                        ))}
                    </div>
                    <button 
                        className="submit-votes-btn"
                        onClick={handleSubmitClassVotes}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit Class Votes'}
                    </button>
                </div>
            )}

            {!isAuthenticated && (
                <p className="vote-prompt">Please log in to submit class votes.</p>
            )}
            
            {getTotalVotes() > 0 && showResults && (
                <div className="vote-results">
                    <h4>Results ({getTotalVotes()} total votes)</h4>
                    {options.map((option, index) => (
                        <div key={index} className="result-item">
                            <div className="result-header">
                                <span className="option-name">{option}</span>
                                <span className="vote-count">
                                    {votes[option] || 0} ({getVotePercentage(option)}%)
                                    {option === getMostPopular() && getTotalVotes() > 0 && (
                                        <span className="winner-badge">👑</span>
                                    )}
                                </span>
                            </div>
                            <div className="progress-bar">
                                <div 
                                    className="progress-fill"
                                    style={{ width: `${getVotePercentage(option)}%` }}
                                ></div>
                            </div>
                        </div>
                    ))}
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

export default Vote;
