import React from 'react';

const Leaderboard = ({ classScores, currentClass, topNo }) => {
  // Sort classes by score in descending order and get the top few classes
  const sortedClasses = Object.entries(classScores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, (topNo === -1 ? Object.keys(classScores).length : topNo));

  // Find the rank of the current class
  const currentClassRank = Object.entries(classScores)
    .sort((a, b) => b[1] - a[1])
    .findIndex(([className]) => className === currentClass) + 1;

  return (
    <div className="leaderboard-container">
      <h3>{topNo === -1 ? 'All' : ('Top '+ topNo)} Classes</h3>
      {classScores ? <ol>
        {sortedClasses.map(([className, score], index) => (
          <li key={className}>
            <span>
              {className}
              {index === 0 && '🥇'} {/* Gold medal for 1st place */}
              {index === 1 && '🥈'} {/* Silver medal for 2nd place */}
              {index === 2 && '🥉'} {/* Bronze medal for 3rd place */}
            </span>
            <span>{score.toLocaleString()} points</span>
          </li>
        ))}
      </ol> : <p>Loading Leaderboard ...</p>}
      <p>
        {currentClass && classScores.hasOwnProperty(currentClass) && `You (${currentClass}) are in place #${currentClassRank}`}
      </p>
    </div>
  );
};

export default Leaderboard;
