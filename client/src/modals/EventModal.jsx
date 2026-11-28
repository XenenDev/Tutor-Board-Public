import React, { useEffect, useState, useCallback } from 'react';
import '../App.css';

const EventModal = ({ onClose, handleCreate, handleEdit, eventToEdit }) => {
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

    const getTodayDate = useCallback(() => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    }, []);

    const handleFormSubmit = (event) => {
        event.preventDefault();

        const formData = new FormData(event.target);
        const data = Object.fromEntries(formData.entries());

        if (eventToEdit === null) {
            handleCreate(data);
        } else {
            handleEdit(eventToEdit.id , data);
        }
    };

    return (
        <div
            className={`modal-overlay ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
            onClick={handleClose}
        >
            <div
                className={`modal-content ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="modal-title">{eventToEdit === null ? "Create Event" : "Edit Event"}</h2>

                <form id="notice-form" onSubmit={handleFormSubmit}>
                    <div>
                        <h3>Event Name:</h3>
                        <input 
                            type="text" 
                            className="notice-title"
                            defaultValue={eventToEdit === null ? "" : eventToEdit.name}
                            name="name" 
                            maxLength="80" 
                            required 
                        />
                    </div>

                    <div>
                        <h3>Short Description:</h3>
                        <textarea 
                            className="desc" 
                            name="description" 
                            defaultValue={eventToEdit === null ? "" : eventToEdit.description}
                            maxLength="1024" 
                            required 
                        />
                    </div>

                    <div className="date-container">
                        <div>
                            <h3>Event Date:</h3>
                            <input 
                                type="date" 
                                className="date" 
                                name="date" 
                                defaultValue={eventToEdit === null ? getTodayDate() : (new Date(eventToEdit.date)).toISOString().split('T')[0]}
                                required 
                            />
                        </div>
                    </div>

                    <div className="button-container">
                        <button 
                            type="button" 
                            onClick={handleClose} 
                            className="danger-button"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="green-button"
                        >
                            {eventToEdit === null ? 'Create Event' : 'Confirm Edit'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EventModal;
