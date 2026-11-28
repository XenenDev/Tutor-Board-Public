import React, { useState, useEffect } from 'react';

import jokesData from './assets/jokes.json';
import { useDate } from './contexts/DateContext';

const Joke = () => {
  const [showAnswer, setShowAnswer] = useState(false);
  const [joke, setJoke] = useState({'setup': '', 'punchline': ''});
  const { getRandomNumberOfToday } = useDate();

  const getJokeForToday = () => {
    const jokesArray = jokesData.jokes;
    const randomIndex = Math.floor(getRandomNumberOfToday() * jokesArray.length);
    return jokesArray[randomIndex]; //{setup: ..., punchline: ...}
  };

  useEffect(() => {
    setJoke(getJokeForToday());
  }, [getRandomNumberOfToday]);

  const handleToggleAnswer = () => {
    setShowAnswer(prev => !prev);
  };

  return (
    <div className='board-div'>
      <h2 className="board-title">Joke of the Day</h2>
        <p>{joke.setup}</p>
        {showAnswer ? <p className="answer">{joke.punchline}</p> : <p>Reveal the punchline!</p>}
        <button onClick={handleToggleAnswer}>Toggle Punchline</button>
    </div>
  );
};

export default Joke;
