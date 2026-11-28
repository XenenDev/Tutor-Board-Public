import React, { useState, useEffect } from 'react';
import { useDate } from './contexts/DateContext';
import { useAuth } from './contexts/AuthContext';
import deepQuestions from './assets/deep_questions.json';
import ToastNotification, { useToast } from './utils/ToastNotification';
import httpClient from './utils/httpClient';
import { getErrorMessage } from './utils/errorUtils';

const DeepQuestions = () => {
  const { isAuthenticated, user } = useAuth();
  const { getRandomNumberOfToday, getDateWithOffset, getDayOffset } = useDate();
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState('');
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [showAddPost, setShowAddPost] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [todaysQuestionId, setTodaysQuestionId] = useState('');
  const { toast, showToast, closeToast } = useToast();

  // Use imported JSON data with fallback
  const questions = deepQuestions || [
    {
      question: "If you could change one thing about the education system, what would it be and why?",
      category: "Education",
      id: "sample_1"
    }
  ];

  const getQuestionForToday = () => {
    // Use date-based selection to ensure same question for all users on same day
    const index = Math.floor(getRandomNumberOfToday() * questions.length);
    return questions[index];
  };

  const fetchComments = async (questionId) => {
    try {
      const currentDate = getDateWithOffset().toISOString().split('T')[0];
      const response = await httpClient.get(`/deep-questions/comments?questionId=${questionId}&date=${currentDate}`);
      
      if (response.data) {
        setComments(response.data.comments || []);
      } else {
        showToast('Failed to load comments. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
      const errorMessage = getErrorMessage(error, 'Unable to connect to server. Comments may not be available.');
      showToast(errorMessage, 'error');
    }
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim()) {
      showToast('Please enter a comment before posting.', 'error');
      return;
    }
    
    if (!isAuthenticated) {
      showToast('You must be logged in to post comments.', 'error');
      return;
    }
    
    try {
      const currentDate = getDateWithOffset().toISOString().split('T')[0];
      const response = await httpClient.post('/deep-questions/comments', {
        questionId: todaysQuestionId,
        comment: newComment,
        date: currentDate
      });

      if (response.data) {
        const data = await response.json();
        setComments([data.comment, ...comments]);
        setNewComment('');
        showToast('Your comment has been posted successfully!', 'success');
      } else {
        const errorData = await response.json().catch(() => ({}));
        showToast(errorData.message || 'Failed to post comment. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
      const errorMessage = getErrorMessage(error, 'Unable to connect to server. Please check your connection and try again.');
      showToast(errorMessage, 'error');
    }
  };

  const deleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return;
    }
    try {
      const response = await httpClient.delete(`/deep-questions/comments/${commentId}`);

      if (response.data) {
        setComments(comments.filter(comment => comment.id !== commentId));
        showToast('Comment deleted successfully.', 'success');
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
      const errorMessage = error.response?.data?.message || 'Failed to delete comment. You may not have permission.';
      showToast(errorMessage, 'error');
    }
  };

  useEffect(() => {
    const initializeComponent = async () => {
      setIsLoading(true);
      
      try {
        // Get today's question (consistent for all users)
        const todaysQuestion = getQuestionForToday();
        setQuestion(todaysQuestion.question);
        setCategory(todaysQuestion.category);
        setTodaysQuestionId(todaysQuestion.id);
        
        // Fetch comments for today's question
        await fetchComments(todaysQuestion.id);
      } catch (error) {
        console.error('Error initializing Deep Questions:', error);
        showToast('Failed to load the question and comments. Please refresh the page.', 'error');
      }
      
      setIsLoading(false);
    };

    initializeComponent();
  }, [getRandomNumberOfToday, getDateWithOffset]);

  useEffect(() => {
    // Auto-refresh comments every 30 seconds
    const interval = setInterval(() => {
      if (todaysQuestionId) {
        fetchComments(todaysQuestionId);
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, [todaysQuestionId, getDateWithOffset]);

  if (isLoading) {
    return (
      <div className="board-div">
        <h2 className="board-title">Deep Question of the Day</h2>
        <p>Loading today's question...</p>
      </div>
    );
  }

  return (
    <div className="board-div">
      <h2 className="board-title">Deep Question of the Day</h2>
      
      <div className="white-pedestal">
        <p className="pedestal-text">{question}</p>
      </div>
      
      <button 
        onClick={() => setShowComments(!showComments)}
      >
        {showComments ? 'Hide Discussion' : `View Discussion (${comments.length})`}
      </button>
      
      {isAuthenticated && !showAddPost && getDayOffset() === 0 && (
        <button 
          style={{ marginTop: '10px' }}
          onClick={() => setShowAddPost(true)}
        >
          Add a post
        </button>
      )}
      
      {showAddPost && isAuthenticated && getDayOffset() === 0 && (
        <div className="comment-form" style={{ marginTop: '10px' }}>
          <textarea
            placeholder="Discuss and share your class's thoughts on this question..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="comment-input comment-textarea"
            rows="3"
          />
          <button 
            onClick={handleSubmitComment}
            disabled={!newComment.trim()}
          >
            Post Comment
          </button>
          <button 
            style={{ marginLeft: '8px' }}
            onClick={() => setShowAddPost(false)}
          >
            Cancel
          </button>
        </div>
      )}
      
      {showComments && (
        <div className="comments-section">
          <div className="comments-list">
            {comments.length === 0 ? (
              <p className="no-comments">
                {(isAuthenticated && getDayOffset() === 0) ? "Be the first to share your thoughts!" : "No comments yet."}
              </p>
            ) : (
              comments.map(comment => (
                <div key={comment.id} className="comment-item">
                  <div className="comment-header">
                    <strong>{comment.author || 'Unknown'}</strong>
                    <span className="comment-time">{comment.timestamp}</span>
                    {isAdmin && getDayOffset() === 0 && (
                      <button 
                        className="delete-comment-btn"
                        onClick={() => deleteComment(comment.id)}
                        title="Delete comment"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <p className="comment-text">{comment.text}</p>
                </div>
              ))
            )}
          </div>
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

export default DeepQuestions;
