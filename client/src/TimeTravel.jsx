import { useState, useEffect, useCallback, useRef } from 'react';
import { useDate } from './contexts/DateContext';
import ToastNotification, { useToast } from './utils/ToastNotification'; // Importing toast

const TimeTravel = ({ allowFutureDates = false }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const { toast, showToast, closeToast } = useToast();
  const { getDayOffset, setDayOffset, getDateWithOffset } = useDate();
  const hasShownToast = useRef(false);
  
  useEffect(() => {
    // Update the date when component mounts or offset changes
    const date = getDateWithOffset();
    setCurrentDate(date);

    const currentOffset = getDayOffset();
    if (currentOffset !== 0 && !hasShownToast.current) {
      showToast(`You are viewing the board from a past date, ${formatDate(date)}`, 'Message');
      hasShownToast.current = true;
    } else if (currentOffset === 0) {
      hasShownToast.current = false;
    }
  }, [getDayOffset, getDateWithOffset]);

  // Update currentDate whenever dayOffset changes
  useEffect(() => {
    const date = getDateWithOffset();
    setCurrentDate(date);
  }, [getDayOffset(), getDateWithOffset]);

  const adjustDayOffset = (offset) => {
    const newOffset = getDayOffset() + offset;
    
    // Prevent future dates if not allowed
    if (!allowFutureDates && newOffset > 0) {
      return;
    }
    
    setDayOffset(newOffset);
  };

  const handleDateChange = (event) => {
    const inputValue = event.target.value; // This is in YYYY-MM-DD format
    const [year, month, day] = inputValue.split('-').map(Number);
    
    // Create date in local timezone
    const selectedDate = new Date(year, month - 1, day); // month is 0-indexed
    const today = new Date();
    
    // Reset time to avoid timezone issues
    selectedDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    // Calculate the difference in days
    const timeDifference = selectedDate.getTime() - today.getTime();
    const dayDifference = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
    
    // Prevent future dates if not allowed
    if (!allowFutureDates && dayDifference > 0) {
      showToast('Future dates are not allowed.', 'Error');
      return;
    }
    
    setDayOffset(dayDifference);
  };

  const formatDateForInput = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const resetDate = () => {
    setDayOffset(0);
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="board-div">
      <h2 className="board-title">Time Travel</h2>
      <p>{"Time travel with this board, choose how many days to go backward" + (allowFutureDates ? " / forward." : ".")}</p>
      <p>{formatDate(currentDate)} {getDayOffset() === 0 ? "(Today)" : ""}</p>
              <button onClick={resetDate}>Reset</button>

      <div className="carousel-controls">  
        <button onClick={() => adjustDayOffset(-1)} className='carousel-btn'> ‹ </button>
        <input 
          type="date" 
          value={formatDateForInput(currentDate)}
          onChange={handleDateChange}
          max={allowFutureDates ? undefined : formatDateForInput(new Date())}
          className="time-travel-date-picker"
          title="Select a specific date"
        />
        <button 
          onClick={() => adjustDayOffset(1)}
          disabled={!allowFutureDates && getDayOffset() >= 0}
          className='carousel-btn'
        > › </button>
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

export default TimeTravel;