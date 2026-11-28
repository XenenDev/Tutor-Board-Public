import React, { useState, useEffect } from 'react';
import countryCodes from './assets/countries.json';
import { useDate } from './contexts/DateContext';

const Flag = () => {
  const [countryCode, setCountryCode] = useState('');
  const [showCountry, setShowCountry] = useState(false);
  const [showCapital, setShowCapital] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [blurValue, setBlurValue] = useState(25);
  const { getRandomNumberOfToday } = useDate();

  const handleToggleAnswer = () => {
    setShowCountry((prev) => {
      const newShowCountry = !prev;
      setBlurValue(newShowCountry ? 0 : 25);
      return newShowCountry;
    });
  };

  const handleShowHint = () => {
    setShowHint(prev => !prev);
  };

  const getCountryCodeForToday = () => {
    const countryCodeKeys = Object.keys(countryCodes);
    const index = Math.floor(getRandomNumberOfToday() * countryCodeKeys.length); 
    return countryCodeKeys[index];
  };

  useEffect(() => {
    const code = getCountryCodeForToday();
    setCountryCode(code);
  }, [getRandomNumberOfToday]); // Re-run when date changes

  const handleBlurChange = (event) => {
    setBlurValue(event.target.value);
  };
  
  return (
    <div className='board-div'>
      <h2 className="board-title">Name the Flag</h2>
      {countryCode && (
        <div className="flag-image-container">
          <img
            className="flag-image"
            src={`https://flagcdn.com/${countryCode.toLowerCase()}.svg`}
            alt="flag"
          />
          <div className='flag-overlay' style={{
            WebkitBackdropFilter: `blur(${blurValue}px)`, 
            backdropFilter: `blur(${blurValue}px)`
          }}></div>
        </div>
      )}
      <br />

      {countryCode && countryCodes[countryCode] && (
        <>
          <p>Country: {showCountry ? countryCodes[countryCode].name : "?"}</p>
          <p>Capital: {showCapital ? countryCodes[countryCode].capital : "?"}</p>
          <p>Hint: {showHint ? countryCodes[countryCode].hint : "?"}</p>
        </>
      )}

      <div>
        <p className="blur-label">Adjust Blur:</p>
        <input 
          type="range" 
          min="0" 
          max="30" 
          step="10" 
          value={blurValue} 
          onChange={handleBlurChange} 
        />
      </div>
      <button onClick={handleToggleAnswer}>Country</button>
      <button onClick={() => setShowCapital(prev => !prev)}>Capital</button>
      <button onClick={handleShowHint}>Hint</button>
    </div>
  );
};

export default Flag;