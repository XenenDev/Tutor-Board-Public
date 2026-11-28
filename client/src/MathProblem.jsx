import React, { useState, useEffect } from 'react';
import { useDate } from './contexts/DateContext';
import mathQuestions from './assets/math_questions.json';
import MathBoardModal from './modals/MathBoardModal';

const MathProblem = () => {
  const [problem, setProblem] = useState('');
  const [answer, setAnswer] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState('Easy');
  const [showBoardModal, setShowBoardModal] = useState(false);
  const { getRandomNumberOfToday } = useDate();

  // Use imported JSON data with fallback
  const mathProblems = mathQuestions || [
    // Fallback data if JSON doesn't load
    {
      question: "What is 15 × 8?",
      answer: "120",
      difficulty: "Easy"
    },
    {
      question: "Solve for x: 2x + 5 = 17",
      answer: "x = 6",
      difficulty: "Hard"
    },
    {
      question: "Find the derivative of f(x) = 3x² + 2x - 1",
      answer: "f'(x) = 6x + 2",
      difficulty: "Insane"
    }
  ];

  const getProblemForToday = (difficultyLevel) => {
    // Filter problems by difficulty
    const problemsForDifficulty = mathProblems.filter(p => p.difficulty === difficultyLevel);
    if (problemsForDifficulty.length === 0) return null;
    
    // Use date-based selection with difficulty offset to ensure same problem per day per difficulty for all users
    const difficultyOffset = difficultyLevel === 'Easy' ? 0 : difficultyLevel === 'Hard' ? 1000 : 2000;
    const seedWithOffset = getRandomNumberOfToday() + difficultyOffset;
    const index = Math.floor((seedWithOffset % 1) * problemsForDifficulty.length);
    return problemsForDifficulty[index];
  };

  const getDifficultyClass = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'difficulty-easy';
      case 'hard':
        return 'difficulty-hard';
      case 'insane':
        return 'difficulty-insane';
      default:
        return '';
    }
  };

  const loadProblemForDifficulty = (difficultyLevel) => {
    const todaysProblem = getProblemForToday(difficultyLevel);
    if (todaysProblem) {
      setProblem(todaysProblem.question);
      setAnswer(todaysProblem.answer);
    }
    setShowAnswer(false);
  };

  useEffect(() => {
    loadProblemForDifficulty(selectedDifficulty);
  }, [selectedDifficulty, getRandomNumberOfToday]);

  return (
    <div className="board-div">
      <h2 className="board-title"> Daily Math Problem</h2>
      
      <div className="difficulty-selector">
        {['Easy', 'Hard', 'Insane'].map(level => (
          <button
            key={level}
            className={`difficulty-btn ${selectedDifficulty === level ? 'active' : ''} ${getDifficultyClass(level)}`}
            onClick={() => setSelectedDifficulty(level)}
          >
            {level}
          </button>
        ))}
      </div>
      
      <div 
        className="blackboard clickable-board" 
        onClick={() => {setShowBoardModal(true); if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();}}
        title="Click to open full-screen teaching board"
      >
        <div className="chalk-text">
          {problem}
        </div>
        <div className="board-hint">
          Click to open teaching board
        </div>
      </div>
      
      <button 
        onClick={() => setShowAnswer(!showAnswer)}
      >
        {showAnswer ? 'Hide Answer' : 'Show Answer'}
      </button>

      {showAnswer && (
        <div className="blackboard answer-board">
          <div className="chalk-text answer-text">
            <strong>Answer:</strong> {answer}
          </div>
        </div>
      )}

      {showBoardModal && (
        <MathBoardModal
          onClose={() => setShowBoardModal(false)}
          problem={problem}
          difficulty={selectedDifficulty}
        />
      )}
    </div>
  );
};

export default MathProblem;
