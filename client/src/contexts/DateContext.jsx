import React, { createContext, useContext, useState, useMemo } from 'react';

const DateContext = createContext({});

export const useDate = () => {
  const context = useContext(DateContext);
  if (!context) {
    throw new Error('useDate must be used within a DateProvider');
  }
  return context;
};

// Seeded random generator using a simple LCG
const seededRandom = (seed) => {
  var x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

// Function to get the day of the year (1 to 365)
const getDayOfYear = (date) => {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  return dayOfYear;
};

export const DateProvider = ({ children }) => {
  const [dayOffset, setDayOffsetState] = useState(0);

  const dateUtils = useMemo(() => {
    const getDateWithOffset = () => {
      const currentDate = new Date();
      currentDate.setDate(currentDate.getDate() + dayOffset);
      return currentDate;
    };

    const getRandomNumberOfToday = () => {
      const dateWithOffset = getDateWithOffset();
      const dayOfYear = getDayOfYear(dateWithOffset);
      return seededRandom(dayOfYear);
    };

    const getDayOffset = () => dayOffset;

    const setDayOffset = (offset) => {
      setDayOffsetState(parseInt(offset, 10) || 0);
    };

    return {
      dayOffset,
      getDayOffset,
      setDayOffset,
      getDateWithOffset,
      getRandomNumberOfToday
    };
  }, [dayOffset]);

  return (
    <DateContext.Provider value={dateUtils}>
      {children}
    </DateContext.Provider>
  );
};

export default DateContext;
