import React, { useState, useEffect } from 'react';

// Function to decode HTML entities
const decodeHtmlEntities = (str) => {
  const txt = document.createElement('textarea');
  txt.innerHTML = str;
  return txt.value;
};

const TriviaComponent = () => {
  const [questions, setQuestions] = useState([]);
  const [showAnswers, setShowAnswers] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);


  const fetchQuestions = async () => {
    setIsLoading(true);
    setError(null);

    // Check for cached data
    const cachedData = localStorage.getItem("triviaQuestions");
    const cachedTime = parseInt(localStorage.getItem("triviaQuestionsTime"), 10);
    const currentTime = Date.now();

    if (cachedData && cachedTime && currentTime - cachedTime < 120000) { // 2 minutes
      setQuestions(JSON.parse(cachedData));
      setIsLoading(false);
    } else {
      try {
      
        const response = await fetch('https://opentdb.com/api.php?amount=5&category=17');
        const data = await response.json();
  
        if (data && data.response_code === 0) {
          // Decode HTML entities in questions and answers
          const decodedQuestions = data.results.map((q) => ({
            ...q,
            question: decodeHtmlEntities(q.question),
            correct_answer: decodeHtmlEntities(q.correct_answer),
            incorrect_answers: q.incorrect_answers.map(decodeHtmlEntities),
          }));
          setQuestions(decodedQuestions);
          localStorage.setItem("triviaQuestions", JSON.stringify(decodedQuestions))
          localStorage.setItem('triviaQuestionsTime', Date.now());
        } else {
          throw new Error('Network response was not ok');
        }
      } catch (error) {
        console.error('Error fetching trivia questions:', error);
        setError("Failed to fetch trivia questions! There's probably too many requests being made for the trivia questions");
      } finally {
        setIsLoading(false);
      }
    }
  };
  

  const handleToggleAnswers = () => {
    setShowAnswers(prev => !prev);
  };

  const handleShowQuestions = () => {
    if (questions.length === 0) {
      fetchQuestions();
    }
    setShowQuestions(true);
    setShowAnswers(false);
  };

  return (
    <div className='board-div'>
      <h2>Trivia Questions</h2>
      <button onClick={handleShowQuestions}>Let's Play (5 Questions)</button>
      <p>Try answering 5 trivia questions.</p>
      
      {isLoading ? (
        <p>Creating Questions ...</p>
      ) : error ? (
        <p>Error: {error}</p>
      ) : showQuestions && (
        <TriviaModal onClose={() => {setShowQuestions(false)}} onToggleAnswers={handleToggleAnswers}>
            {questions.map((q, index) => (
              <div key={index}>
                <h2>{index+1}. {q.question}</h2>
                <ul>
                  {[...q.incorrect_answers, q.correct_answer].map((answer, i) => (
                    <li key={i}>{answer}</li>
                  ))}
                </ul>
                {showAnswers && <p><strong>Answer:</strong> {q.correct_answer}</p>}
              </div>
            ))}
        </TriviaModal>
      )}
    </div>
  );
};

export default TriviaComponent;

const TriviaModal = ({ onClose, children, onToggleAnswers }) => {
    const [isVisible, setIsVisible] = useState(false); // State to manage modal visibility
    const [isClosing, setIsClosing] = useState(false); // State to handle closing animation

    useEffect(() => {
        setIsVisible(true); // Trigger opening animation when modal is rendered
    }, []);

    const handleClose = () => {
        setIsClosing(true); // Start the closing animation
        setTimeout(() => {
            onClose(); // Call the onClose prop after animation ends
        }, 300); // Match the duration of the closing animation
    };

    useEffect(() => {
        if (isClosing) {
            setIsVisible(false); // Reset visibility after closing
        }
    }, [isClosing]);

    return (
        <div
            className={`modal-overlay ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
            onClick={handleClose}
        >
            <div
                className={`modal-content ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
                onClick={(e) => e.stopPropagation()} // Prevent click from bubbling to overlay
            >
                <h2 className="modal-title">Trivia Questions</h2>
                
                {children}

                <div className="button-container">
                    <button type="button" onClick={handleClose} className="danger-button">
                        Close
                    </button>
                    <button type="button" onClick={onToggleAnswers}>
                      Toggle Answers
                    </button>
                </div>
            </div>
        </div>
    );
};

