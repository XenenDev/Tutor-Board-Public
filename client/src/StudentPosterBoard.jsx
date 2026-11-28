import React, { useState, useEffect } from 'react';
import { useDate } from './contexts/DateContext';
import { useAuth } from './contexts/AuthContext';
import { httpClient } from './utils/httpClient';
import ToastNotification, { useToast } from './utils/ToastNotification';
import PosterModal from './modals/PosterModal';
import FullScreenImageModal from './modals/FullscreenImageModal';

const StudentPosterBoard = () => {
  const [posters, setPosters] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [posterToEdit, setPosterToEdit] = useState(null);
  const [deletingPosterIds, setDeletingPosterIds] = useState(new Set());
  const { toast, showToast, closeToast } = useToast();
  const { isAuthenticated } = useAuth();
  const { getDateWithOffset, getDayOffset } = useDate();

  const handleUploadPoster = async (posterData) => {
    if (!isAuthenticated) {
      showToast('You must be logged in to post a poster.', 'error');
      return;
    }
    
    if (isUploading) {
      showToast('Upload already in progress. Please wait...', 'warning');
      return;
    }
    
    if (!posterData.title.trim()) {
      showToast('Please enter a title for your poster.', 'error');
      return;
    }
    
    if (!posterData.author.trim()) {
      showToast('Please enter your name.', 'error');
      return;
    }
    
    setIsUploading(true);
    
    try {
      const payload = {
        title: posterData.title,
        description: posterData.description || '',
        author: posterData.author,
        duration: posterData.duration,
      };
      if (posterData.image) {
        payload.image = posterData.image;
        payload.imageType = posterData.imageType;
      }
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Upload timeout - please try again')), 30000);
      });
      const response = await Promise.race([
        httpClient.post('/posters', payload),
        timeoutPromise
      ]);
      if (response.status === 200 || response.status === 201) {
        setPosters([response.data, ...posters]);
        setShowModal(false);
        showToast('Your poster has been posted successfully!', 'success');
      }
    } catch (error) {
      console.error('Error uploading poster:', error);
      let errorMessage = 'Failed to upload poster. Please try again.';
      if (error.message === 'Upload timeout - please try again') {
        errorMessage = 'Upload timed out. Please check your connection and try again.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      showToast(errorMessage, 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleEditPoster = async (posterId, posterData) => {
    if (!isAuthenticated) {
      showToast('You must be logged in to edit a poster.', 'error');
      return;
    }

    if (isUploading) {
      showToast('Another action is in progress. Please wait...', 'warning');
      return;
    }

    if (!posterData.title?.trim()) {
      showToast('Please enter a title for your poster.', 'error');
      return;
    }

    if (!posterData.author?.trim()) {
      showToast('Please enter your name.', 'error');
      return;
    }

    setIsUploading(true);

    try {
      const payload = {
        title: posterData.title,
        description: posterData.description || '',
        author: posterData.author,
      };
      if (posterData.duration !== undefined && posterData.duration !== '') {
        payload.duration = posterData.duration;
      }
      if (posterData.image) {
        payload.image = posterData.image;
        payload.imageType = posterData.imageType;
      }
      const response = await httpClient.put(`/posters/${posterId}`, payload);
      if (response.status === 200) {
        const updated = response.data;
        setPosters((prev) => prev.map((p) => (p.id === posterId ? updated : p)));
        setShowModal(false);
        setPosterToEdit(null);
        showToast('Poster updated successfully.', 'success');
      }
    } catch (error) {
      console.error('Error updating poster:', error);
      const errorMessage = error.response?.data?.message || 'Failed to update poster. Please try again.';
      showToast(errorMessage, 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const removePoster = async (posterId) => {
    // Check if this poster is already being deleted
    if (deletingPosterIds.has(posterId)) {
      showToast('This poster is already being removed.', 'warning');
      return;
    }

    // Show confirmation dialog
    const confirmDelete = window.confirm('Are you sure you want to remove this poster? This action cannot be undone.');
    
    if (!confirmDelete) {
      return; // User cancelled, don't proceed with deletion
    }

    // Add to deleting set to prevent multiple deletion attempts
    setDeletingPosterIds(prev => new Set([...prev, posterId]));

    try {
      await httpClient.delete(`/posters/${posterId}`);
      
      const updatedPosters = posters.filter(poster => poster.id !== posterId);
      setPosters(updatedPosters);
      
      // Adjust current index if necessary
      if (currentIndex >= updatedPosters.length && updatedPosters.length > 0) {
        setCurrentIndex(updatedPosters.length - 1);
      } else if (updatedPosters.length === 0) {
        setCurrentIndex(0);
      }
      
      showToast('Poster removed successfully.', 'success');
    } catch (error) {
      console.error('Error removing poster:', error);
      const errorMessage = error.response?.data?.message || 'Failed to remove poster. Please try again.';
      showToast(errorMessage, 'error');
    } finally {
      // Remove from deleting set
      setDeletingPosterIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(posterId);
        return newSet;
      });
    }
  };

  const openImageModal = (imageUrl, title) => {
    setSelectedImage({ url: imageUrl, title: title });
    setShowImageModal(true);
  };

  const closeImageModal = () => {
    setShowImageModal(false);
    setSelectedImage(null);
  };

  const nextPoster = () => {
    if (posters.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % posters.length);
    }
  };

  const prevPoster = () => {
    if (posters.length > 0) {
      setCurrentIndex((prev) => (prev - 1 + posters.length) % posters.length);
    }
  };

  const getDaysRemaining = (poster) => {
    const now = getDateWithOffset(); // Use date with offset for time travel support
    const expires = new Date(poster.expires_at);
    const diffTime = expires - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const fetchPosters = async () => {
    try {
      const response = await httpClient.get('/posters');
      setPosters(response.data);
    } catch (error) {
      console.error('Error fetching posters:', error);
      if (isInitialLoading) {
        showToast('Failed to load posters. Please refresh the page.', 'error');
      }
    }
  };

  useEffect(() => {
    const initializeComponent = async () => {
      setIsInitialLoading(true);
      
      try {
        // Fetch posters from server
        await fetchPosters();
      } catch (error) {
        console.error('Error initializing Student Poster Board:', error);
        showToast('Failed to load posters. Please refresh the page.', 'error');
      }
      
      setIsInitialLoading(false);
    };

    initializeComponent();
  }, [getDateWithOffset]); // Re-fetch when date changes

  useEffect(() => {
    // Auto-refresh posters every 30 seconds
    const interval = setInterval(() => {
      fetchPosters();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [getDateWithOffset]); // Also re-fetch when date changes

  useEffect(() => {
    // Auto-advance carousel every 10 seconds (only when not in edit mode)
    const interval = setInterval(() => {
      if (!isEditMode) {
        setPosters(currentPosters => {
          if (currentPosters.length > 0) {
            setCurrentIndex(prev => (prev + 1) % currentPosters.length);
          }
          return currentPosters;
        });
      }
    }, 10000);
    
    return () => clearInterval(interval);
  }, [isEditMode]);

  const currentPoster = posters[currentIndex];

  if (isInitialLoading) {
    return (
      <div className="board-div">
        <h2 className="board-title">Student Poster Board</h2>
        <p>Loading posters...</p>
      </div>
    );
  }

  return (
    <div className="board-div">
      <h2 className="board-title">Student Poster Board</h2>
      
      {isAuthenticated && getDayOffset() === 0 && (
        <div>
          <button 
            className="green-button"
            onClick={() => setShowModal(true)}
            disabled={showModal || isUploading}
          >
            {showModal || isUploading ? 'Adding Post...' : 'Add a Post'}
          </button>
          {posters.length !== 0 &&
            <button 
              onClick={() => setIsEditMode(!isEditMode)}
              disabled={isUploading}
            >
              {isEditMode ? "Cancel Edit" : "Edit Posts"}
            </button>
          }
        </div>
      )}
      
      {posters.length === 0 ? (
        <div className="no-posters">
          <p>No student posters yet!</p>
          {!isAuthenticated && getDayOffset() === 0 &&
            <p>If you'd like to share something with your school community on here, please ask a teacher!</p>
          }
        </div>
      ) : (
        <div className="poster-carousel">
          {currentPoster && (
            <div className="poster-display">
              {currentPoster.image_url ? (
                <div className="poster-image">
                  <img 
                    src={currentPoster.image_url} 
                    alt={currentPoster.title}
                    onClick={() => openImageModal(currentPoster.image_url, currentPoster.title)}
                    style={{ cursor: 'pointer' }}
                    title="Click to view full size"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="image-placeholder" style={{ display: 'none' }}>
                    <span>📷</span>
                    <p>Image not available</p>
                  </div>
                </div>
              ) : (
                <div className="poster-image">
                  <div className="image-placeholder">
                    <span>📷</span>
                    <p>No image uploaded</p>
                  </div>
                </div>
              )}
              
              <div className="poster-content">
                <h4 className="poster-title">{currentPoster.title}</h4>
                <p className="poster-description">{currentPoster.description}</p>
                
                <div className="poster-meta">
                  <span className="poster-author">By: {currentPoster.author}</span>
                  <span className="poster-expires">
                    {getDaysRemaining(currentPoster) > 0 
                      ? `${getDaysRemaining(currentPoster)} days left`
                      : 'Expires soon'
                    }
                  </span>
                </div>
              </div>
                {isAuthenticated && isEditMode && getDayOffset() === 0 && (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <button
                      onClick={() => { setPosterToEdit(currentPoster); setShowModal(true); }}
                      title="Edit this poster"
                      disabled={isUploading}
                    >
                      Edit
                    </button>
                    <button
                      className="danger-button"
                      onClick={() => removePoster(currentPoster.id)}
                      title="Remove this poster"
                      disabled={deletingPosterIds.has(currentPoster.id)}
                    >
                      {deletingPosterIds.has(currentPoster.id) ? 'Removing...' : 'Remove'}
                    </button>
                  </div>
                )}
            </div>
          )}
          <div className="carousel-controls">
            <button className="carousel-btn" onClick={prevPoster} disabled={posters.length <= 1}>‹</button>
            <span className="poster-counter">
              {currentIndex + 1} of {posters.length}
            </span>
            <button className="carousel-btn" onClick={nextPoster} disabled={posters.length <= 1}>›</button>
          </div>
        </div>
      )}
      
    {showModal && (
        <PosterModal
      onClose={() => { setShowModal(false); setPosterToEdit(null); }}
      handleCreate={(data) => posterToEdit ? handleEditPoster(posterToEdit.id, data) : handleUploadPoster(data)}
          isUploading={isUploading}
      posterToEdit={posterToEdit}
        />
      )}

      {showImageModal && selectedImage && (
        <FullScreenImageModal
          imageUrl={selectedImage.url}
          title={selectedImage.title}
          onClose={closeImageModal}
        />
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

export default StudentPosterBoard;
