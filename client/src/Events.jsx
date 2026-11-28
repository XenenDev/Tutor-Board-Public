import React, { useState, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useDate } from './contexts/DateContext';
import EventModal from './modals/EventModal';
import ToastNotification, { useToast } from './utils/ToastNotification'; // Importing toast
import BlankModal from './modals/BlankModal';
import httpClient from './utils/httpClient';

const Events = () => {
  const { isAuthenticated } = useAuth();
  const { getDateWithOffset, getDayOffset } = useDate();
  const [events, setEvents] = useState(null);
  const [error, setError] = useState(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [inEditView, setEditView] = useState(false);

  const [descriptionModalOpen, setDescriptionModalOpen] = useState(false);
  const [mainEvent, setMainEvent] = useState(null);
  const [eventToEdit, setEventToEdit] = useState(null);


  const { toast, showToast, closeToast } = useToast();

  const fetchEvents = async () => {
    try {
      const currentDate = getDateWithOffset().toISOString().split('T')[0];

      const response = await httpClient.get(`/events?currentDate=${encodeURIComponent(currentDate)}`);

      setEvents(response.data);
      setError(null);
    } catch (error) {
      console.error('Error fetching quotes:', error);
      setError('There has been an error fetching events.');
    }
  };

  const createEvent = async (eventData) => {
    try {
      const response = await httpClient.post('/events', eventData);

      setCreateModalOpen(false);
      showToast('Event Created!', 'success');

      await fetchEvents();
      setEventToEdit(null);
  
      return response.data;
    } catch (error) {
      console.error('Error creating event:', error);
      const errorMessage = error.response?.data?.message || 'Error creating an event, please try again.';
      showToast(errorMessage, 'error');
    }
  };

  const handleEditButton = (eventId) => {
    const eventToEdit = events.find(event => event.id === eventId);
    setEventToEdit(eventToEdit);
    setCreateModalOpen(true);
  };

  const editEvent = async (eventId, eventData) => {
    try {
      const response = await httpClient.put(`/events/${eventId}`, eventData);
  
      setCreateModalOpen(false);
      showToast('Event Updated!', 'success');
  
      await fetchEvents();
      setEventToEdit(null);
  
      return response.data;
    } catch (error) {
      console.error('Error updating event:', error);
      const errorMessage = error.response?.data?.message || 'Error updating event, please try again.';
      showToast(errorMessage, 'error');
    }
  };

  const deleteEvent = async (eventId) => {

    if (!window.confirm("Are you sure you want to delete this notice? This action cannot be undone.")) return;

    try {
      await httpClient.delete(`/events/${eventId}`);

      showToast('Event Deleted!', 'success');
      await fetchEvents();

      } catch (error) {
        console.error('Error deleting event:', error);
        const errorMessage = error.response?.data?.message || "Couldn't delete event! It may be already deleted.";
        showToast(errorMessage, 'error');
      }
  };
  
  const showDescription = (eventObj) => {
    setMainEvent(eventObj);
    setDescriptionModalOpen(true);
  }

  const onAddEvent = () => {
    setCreateModalOpen(true);
  }

  useEffect(() => {
    fetchEvents();

    const intervalId = setInterval(() => {
      fetchEvents();
    }, 15000); //Refreshes every 15 seconds

    return () => clearInterval(intervalId);
  }, [getDateWithOffset]); // Re-fetch when date changes

  const linkify = (text) => {
    if (!text) return ''; // Ensure text is defined, return empty string if undefined or null

    // Regex to match Markdown-style links [text](url)
    const markdownLinkPattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

    // Regex to match text within <<<>>> delimiters
    const tripleCharPattern = /<<<[\s\S]*?>>>/g;

    // Remove text within triple <<<>>> characters
    let cleanedText = text.replace(tripleCharPattern, '');

    // Replace matches with corresponding <a> tags
    return cleanedText.replace(markdownLinkPattern, (match, linkText, url) => {
      return `<a href="${url}" target="_blank" rel="noopener noreferrer">${linkText}</a>`;
    });

  };

  return (
    <div className='board-div'>
      <h2 className="board-title">Upcoming Events</h2>
      {error ? (
        <p>{error}</p>
      ) : events === null ? (
        <p>Loading ...</p>
      ) : events.length === 0 ? (
        <p>No Upcoming Events</p>
      ) : (
        <div className='leaderboard-container'>
          <ol>
            {events
              .slice() // Create a shallow copy to avoid mutating the original array
              .sort((a, b) => new Date(a.date) - new Date(b.date)) // Sort by date (most recent first)
              .map((eventObj) => {
                // Convert eventObj.date to a formatted date string
                const formattedDate = new Date(eventObj.date).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                });

                return (
                  <li className={inEditView ? '' : 'clickable'} key={eventObj.id} onClick={inEditView ? undefined : () => showDescription(eventObj)}>
                    <span>{eventObj.name}</span>
                    <span>{formattedDate}</span>
                    {inEditView && (
                      <div>
                        <button onClick={() => handleEditButton(eventObj.id)}>
                          Edit
                        </button>
                        <button className="danger-button" onClick={() => deleteEvent(eventObj.id)}>
                          Delete
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
          </ol>
        </div>
      )}

      {(isAuthenticated && getDayOffset() === 0) && 
        <div>
          <button onClick={onAddEvent} className='green-button'>Add Event</button>
          {(events?.length !== 0) && 
            <button onClick={() => setEditView(prev => !prev)}>
              {inEditView ? 'Cancel Edit' : 'Edit Events'}
            </button>
          }
        </div>
      }

      {createModalOpen && <EventModal onClose={() => { setCreateModalOpen(false); setEventToEdit(null); }} handleEdit={editEvent} handleCreate={createEvent} eventToEdit={eventToEdit} />}

      {(descriptionModalOpen && mainEvent != null) &&
        <BlankModal onClose={() => setDescriptionModalOpen(false)} title={mainEvent.name}>
          <h3>Description:</h3>
          <p dangerouslySetInnerHTML={{ __html: linkify(mainEvent.description) }}></p>
          <p>Event On: {new Date(mainEvent.date).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </BlankModal>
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
};

export default Events;
