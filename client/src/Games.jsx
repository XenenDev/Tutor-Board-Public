import React from 'react';

// Array of game links
const games = [
  { name: 'Wordle', url: 'https://www.nytimes.com/games/wordle/index.html' },
  { name: 'Globle', url: 'https://globle-game.com/' },
  { name: 'Nerdle', url: 'https://nerdlegame.com/' },
  { name: 'Connections', url: 'https://connections.gg/' },
  { name: 'Geoguessr', url: 'https://www.geoguessr.com/' },
  { name: 'Quordle', url: 'https://quordly.com/' },
  { name: 'Contexto', url: 'https://contexto.me/' },
  { name: 'Worldle', url: 'https://worldle.teuteuf.fr/' },
  { name: 'Kahoot', url: 'https://kahoot.com/' },
  { name: 'Flagle', url: 'https://flagle.gg/' },
  { name: 'Conexo', url: 'https://conexo.ws/en/'}
];

const seededRandom = (seed) => {
  var x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

const Word = () => {
  // Generate a random index based on the current day
  const randomIndex = Math.floor(seededRandom(new Date().getDate()) * games.length);
  
  return (
    <div className='board-div'>
      <h2 className="board-title">Class Games</h2>
      <div className='grid-container'>
        {games.map((game, index) => (
          <a
            key={game.name}
            href={game.url}
            target='_blank'
            rel='noopener noreferrer'
          >
            {/* <button className={index === randomIndex ? 'special-section' : ''}> */}
            <button>
              {game.name}
            </button>
          </a>
        ))}
      </div>
    </div>
  );
};

export default Word;
