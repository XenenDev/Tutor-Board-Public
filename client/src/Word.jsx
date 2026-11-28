import React, { useState, useEffect } from 'react';

import words_en from './assets/words_en.json';
import words_fr from './assets/words_fr.json';
import words_es from './assets/words_es.json';
import { useDate } from './contexts/DateContext';

// Function to decode HTML entities
const decodeHtmlEntities = (str) => {
  const txt = document.createElement('textarea');
  txt.innerHTML = str;
  return txt.value;
};

const Word = () => {
  const [word, setWord] = useState({});
  const [language, setLanguage] = useState('en'); // Default language is English
  const { getRandomNumberOfToday } = useDate();

  // Language word lists
  const wordLists = {
    en: words_en,
    fr: words_fr,
    es: words_es,
  };

  const getWordOfTheDay = (lang) => {
    const words = wordLists[lang];
    const index = Math.floor(getRandomNumberOfToday() * words.length);
    return words[index];
  };

  // Update the word when the language changes or date changes
  useEffect(() => {
    setWord(getWordOfTheDay(language));
  }, [language, getRandomNumberOfToday]);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
  };

  return (
    <div className="board-div">
      <h2 className="board-title">Word of the Day</h2>
      <div className="word-box">
        <h2>{decodeHtmlEntities(word.word || '')}</h2>
        <p>{decodeHtmlEntities(word.meaning || '')}</p>
        <p>
          <i>"{decodeHtmlEntities(word.example || '')}"</i>
        </p>
      </div>
      <div className="language-buttons">
        <button
          onClick={() => handleLanguageChange('en')}
          disabled={language === 'en'}
        >
          EN🇬🇧
        </button>
        <button
          onClick={() => handleLanguageChange('fr')}
          disabled={language === 'fr'}
        >
          FR🇫🇷
        </button>
        <button
          onClick={() => handleLanguageChange('es')}
          disabled={language === 'es'}
        >
          ES🇪🇸
        </button>
      </div>
    </div>
  );
};

export default Word;
