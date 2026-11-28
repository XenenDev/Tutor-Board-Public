import React, { useState, useEffect } from 'react';

import elements from './assets/elements.json';
import { useDate } from './contexts/DateContext';

const Element = () => {
  const [element, setElement] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [showCategory, setShowCategory] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const { getRandomNumberOfToday } = useDate();

  // Utility function to map categories to CSS class names
  const getCategoryClass = (category) => {
    switch (category) {
      case 'transition metal':
        return 'transition-metal';
      case 'post-transition metal':
        return 'post-transition-metal';
      case 'metalloid':
        return 'metalloid';
      case 'non-metal':
        return 'nonmetal';
      case 'halogen':
        return 'halogen';
      case 'noble gas':
        return 'noble-gas';
      case 'alkali metal':
        return 'alkali-metal';
      case 'alkali earth metal':
        return 'alkali-earth-metal';
      case 'lanthanide':
        return 'lanthanide';
      case 'actinide':
        return 'actinide';
      case 'superheavy synthetic element':
        return 'superheavy-synthetic';
      default:
        return 'other';
    }
  };

  const getElementForToday = () => {
    const elementKeys = Object.keys(elements);
    const index = Math.floor(getRandomNumberOfToday() * elementKeys.length);
    return elementKeys[index];
  };

  useEffect(() => {
    setElement(getElementForToday());
  }, [getRandomNumberOfToday]);

  const categoryClass = getCategoryClass(elements[element]?.category);

  return (
    <div className="board-div">
      <h2 className="board-title">Name the Element</h2>
      {elements[element]?.symbol === 'Xe' && (
        <p>Today's element is my favorite element, hence the glowing effect!</p>
      )}
      <div
        className={`element-box ${
          elements[element]?.symbol === 'Xe' ? 'special-section' : categoryClass
        }`}
      >
        <h3>{elements[element]?.number}</h3>
        <h2>{elements[element]?.symbol}</h2>
        <h3>{elements[element]?.atomic_mass.toFixed(2)}</h3>
      </div>
      
      <br/>

      <p>Element: {showAnswer ? element : '?'}</p>
      <p>Category: {showCategory ? elements[element]?.category : '?'}</p>
      <p>Hint: {showHint ? elements[element]?.hint : '?'}</p>

      <button onClick={() => setShowAnswer(prev => !prev)}>Answer</button>
      <button onClick={() => setShowCategory(prev => !prev)}>Category</button>
      <button onClick={() => setShowHint(prev => !prev)}>Hint</button>
    </div>
  );
};

export default Element;
