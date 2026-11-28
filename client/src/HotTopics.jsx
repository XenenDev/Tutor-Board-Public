import React, { useState, useEffect } from 'react';
import { useDate } from './contexts/DateContext';
import { useAuth } from './contexts/AuthContext';
import httpClient from './utils/httpClient';
import { getErrorMessage } from './utils/errorUtils';
import hotTopics from './assets/hot_topics.json';
import ToastNotification, { useToast } from './utils/ToastNotification';

const HotTopics = () => {
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('');
  const [options, setOptions] = useState([]);
  const [votes, setVotes] = useState({});
  const [classVotes, setClassVotes] = useState({});
  const [hasVoted, setHasVoted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [todaysTopicId, setTodaysTopicId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast, showToast, closeToast } = useToast();
  const { isAuthenticated } = useAuth();
  const { getRandomNumberOfToday, getDateWithOffset, getDayOffset } = useDate();

  // Use imported JSON data
  const topics = hotTopics

  const getTopicForToday = () => {
    // Use date-based selection to ensure same topic for all users on same day
    const index = Math.floor(getRandomNumberOfToday() * topics.length);
    return topics[index];
  };

  const fetchClassVotes = async (topicId, userLoggedIn = false) => {
    try {
      const currentDate = getDateWithOffset().toISOString().split('T')[0];

      // Fetch class votes (use authenticated endpoint if logged in)
      const endpoint = userLoggedIn 
        ? `/hot-topics/class-votes?topicId=${topicId}&date=${currentDate}`
        : `/hot-topics/class-votes?topicId=${topicId}&date=${currentDate}`;
      
      const response = await httpClient.get(endpoint);

      if (response.data) {
        setVotes(response.data.votes || {});

        // If user is logged in, check if they have voted
        if (userLoggedIn && response.data.hasVoted !== undefined) {
          setHasVoted(response.data.hasVoted);
        }
      } else {
        showToast('Failed to load voting results. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error fetching class votes:', error);
      const errorMessage = getErrorMessage(error, 'Unable to connect to server. Voting results may not be available.');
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
    // Double-check conditions before proceeding
    if (hasVoted) {
      console.warn('Attempted to submit votes when already voted');
      return;
    }

    if (!isAuthenticated) {
      showToast('You must be logged in to submit class votes.', 'error');
      return;
    }

    if (isSubmitting) {
      return; // Prevent double submission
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
        showToast(`Class votes submitted successfully! Total votes: ${totalVotes}`, 'success');
      } else {
        const errorData = await response.json().catch(() => ({}));
        showToast(errorData.message || 'Failed to submit class votes. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error submitting class votes:', error);
      const errorMessage = getErrorMessage(error, 'Unable to connect to server. Please check your connection and try again.');
      showToast(errorMessage, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTotalVotes = () => {
    return Object.values(votes).reduce((total, count) => total + parseInt(count || 0), 0);
  };

  const getCurrentVoteTotal = () => {
    return Object.values(classVotes).reduce((total, count) => total + (count || 0), 0);
  };

  const getVotePercentage = (option) => {
    const totalVotes = getTotalVotes();
    if (totalVotes === 0) return 0;
    return Math.round(((parseInt(votes[option] || 0)) / totalVotes) * 100);
  };

  const getMostPopular = () => {
    let maxVotes = 0;
    let popular = '';
    Object.entries(votes).forEach(([option, count]) => {
      const numCount = parseInt(count || 0);
      if (numCount > maxVotes) {
        maxVotes = numCount;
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

        // Fetch class votes and check vote status
        await fetchClassVotes(todaysTopic.id, isAuthenticated);
      } catch (error) {
        console.error('Error initializing Hot Topics:', error);
        showToast('Failed to load today\'s hot topic. Please refresh the page.', 'error');
      }

      setIsLoading(false);
    };

    initializeComponent();
  }, [getRandomNumberOfToday, getDateWithOffset]); // Re-run when date changes

  // Separate effect to re-check vote status when authentication changes
  useEffect(() => {
    if (todaysTopicId && !isLoading) {
      if (isAuthenticated) {
        // Re-fetch vote data when user logs in
        fetchClassVotes(todaysTopicId, true);
      } else {
        // Reset vote status when user logs out
        setHasVoted(false);
        // Still fetch public vote data
        fetchClassVotes(todaysTopicId, false);
      }
    }
  }, [isAuthenticated, todaysTopicId, getDateWithOffset]); // Also re-run when date changes

  if (isLoading) {
    return (
      <div className="board-div">
        <h2 className="board-title">Hot Topic Vote</h2>
        <p>Loading today's topic...</p>
      </div>
    );
  }

  return (
    <div className="board-div">
      <h2 className="board-title">Hot Topic Vote</h2>
      {/* Class Voting */}
      {!hasVoted && isAuthenticated && getDayOffset() === 0 && (
        <div className="voting-section">
          <h3 className="hot-topic-question">Question: {topic}</h3>
          <p className="vote-prompt">Enter the number of students in your class who voted for each option:</p>
          <div className="class-vote-options">
            {options.map((option, index) => (
              <div key={index} className="class-vote-option">
                <label className='vote-option'>{option}:</label>
                <input
                  type="number"
                  min="0"
                  value={classVotes[option] || ''}
                  onChange={(e) => handleVoteCountChange(option, e.target.value)}
                  placeholder="0"
                  disabled={isSubmitting}
                />
              </div>
            ))}
          </div>
          <button
            onClick={handleSubmitClassVotes}
            disabled={isSubmitting || hasVoted}
            className={getCurrentVoteTotal() === 0 ? '' : 'green-button'}
          >
            {isSubmitting ? 'Submitting...' : `Submit Class Votes (${getCurrentVoteTotal()})`}
          </button>
        </div>
      )}

      {/* Show results when there are votes and user has voted OR is not authenticated */}
      {(hasVoted || !isAuthenticated) && (
        <div className="vote-results">
          <h3 className="hot-topic-question">Question: {topic}</h3>
          <h4>Results ({getTotalVotes()} votes)</h4>
          {options.map((option, index) => (
            <div key={index} className="result-item">
              <div className="result-header">
                <span className="option-name">{option}</span>
                <span className="vote-count">
                  {parseInt(votes[option] || 0)} ({getVotePercentage(option)}%)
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

      {/* Show prompt message for logged-in users who haven't voted yet */}
      {isAuthenticated && !hasVoted && getTotalVotes() > 0 && getDayOffset() === 0 && (
        <div className="vote-prompt-message">
          <p>📊 Submit your class votes to view schoolwide results!</p>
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

export default HotTopics;
