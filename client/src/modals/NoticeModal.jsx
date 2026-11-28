import React, { useState, useEffect, useCallback } from 'react';
import MultiSelectDropdown from '../utils/MultiSelectDropdown';
import SchoolYearsFormatter from '../utils/SchoolYearsFormatter';

// Constant for target options to avoid recreating on each render
const TARGET_OPTIONS = [
  { value: 7, label: "Year 7" },
  { value: 8, label: "Year 8" },
  { value: 9, label: "Year 9" },
  { value: 10, label: "Year 10" },
  { value: 11, label: "Year 11" },
  { value: 12, label: "Year 12" },
  { value: 13, label: "Year 13" }
];

const BaseNoticeModal = ({ 
  onClose, 
  handleSubmit, 
  isEditMode = false, 
  initialNoticeData = null 
}) => {
  const [selectedTargets, setSelectedTargets] = useState(
    initialNoticeData?.target || []
  );
  const [submittedYet, setSubmittedYet] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  // Memoized close handler to prevent unnecessary rerenders
  const handleModalClose = useCallback(() => {
    setIsClosing(true);
    const closeTimeout = setTimeout(() => {
      onClose();
    }, 300);

    // Cleanup timeout to prevent memory leaks
    return () => clearTimeout(closeTimeout);
  }, [onClose]);

  // Opening animation effect
  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Generate today's date in YYYY-MM-DD format
  const getTodayDate = useCallback(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }, []);

  const handleFormSubmit = (event) => {
    event.preventDefault();
    
    setSubmittedYet(true);
    
    // Validate target selection
    if (selectedTargets.length === 0) return;

    const formData = new FormData(event.target);
    const data = {
      ...Object.fromEntries(formData.entries()),
      target: selectedTargets
    };

    handleSubmit(data, initialNoticeData?.id);
  };

  return (
    <div 
      className={`modal-overlay ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
      onClick={handleModalClose}
    >
      <div 
        className={`modal-content ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`} 
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="modal-title">
          {isEditMode ? 'Edit a Notice' : 'Add a Notice'}
        </h2>
        <form id="notice-form" onSubmit={handleFormSubmit}>
          <div>
            <h3>Notice Title:</h3>
            <input 
              type="text" 
              className="notice-title" 
              name="title" 
              defaultValue={initialNoticeData?.title || ''} 
              maxLength="80" 
              required 
            />
          </div>

          <div>
            <h3>Short Description:</h3>
            <textarea 
              name="description" 
              defaultValue={initialNoticeData?.description || ''}
              maxLength="1024" 
              required 
            />
          </div>

          <div>
            <h3>Target For Announcement:</h3>
            {selectedTargets.length === 0 && submittedYet && (
              <p className="missing-input-text">*This field is required</p>
            )}
            <SchoolYearsFormatter 
              years={selectedTargets} 
              prepending="This notice is for year: " 
              emptyText="Select year groups that this notice is for." 
            />
            <MultiSelectDropdown 
              onSelectChange={setSelectedTargets} 
              defaultSelected={initialNoticeData?.target}
              options={TARGET_OPTIONS} 
              dropdownName="Select Years" 
              quickSelectButtonsVisible 
            />
          </div>

          <div className="date-container">
            <div>
              <h3>Show Notice On:</h3>
              <input 
                type="date" 
                className="date" 
                name="startDate" 
                defaultValue={initialNoticeData?.startDate 
                  ? initialNoticeData.startDate.split('T')[0] 
                  : getTodayDate()} 
                required 
              />
            </div>
            <div>
              <h3>Until This Date (Inclusive):</h3>
              <input 
                type="date" 
                className="date" 
                name="endDate" 
                defaultValue={initialNoticeData?.endDate 
                  ? initialNoticeData.endDate.split('T')[0] 
                  : getTodayDate()} 
                required 
              />
            </div>
          </div>

          <div className="button-container">
            <button 
              type="button" 
              onClick={handleModalClose} 
              className="danger-button"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="green-button"
            >
              {isEditMode ? 'Confirm Edit' : 'Create Notice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Create Create and Edit variants using a single base component
export const CreateNoticeModal = ({ onClose, handleSubmit }) => (
  <BaseNoticeModal 
    onClose={onClose} 
    handleSubmit={handleSubmit} 
    isEditMode={false} 
  />
);

export const EditNoticeModal = React.memo(({ 
  onClose, 
  noticeToEdit, 
  handleSubmitEdit 
}) => (
  <BaseNoticeModal 
    onClose={onClose} 
    handleSubmit={handleSubmitEdit} 
    isEditMode={true} 
    initialNoticeData={noticeToEdit} 
  />
));

export default BaseNoticeModal;