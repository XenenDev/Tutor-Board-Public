import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import questionData from '../assets/comp_quiz_questions.json';

const decodeHtmlEntities = (str) => {
  const txt = document.createElement('textarea');
  txt.innerHTML = str;
  return txt.value;
};

const TriviaQuestion = React.memo(({ 
  questionData, 
  selectedAnswer, 
  onAnswerChange, 
  showAnswers 
}) => {
  const { question, index, correct_answer, incorrect_answers } = questionData;

  const shuffledOptions = useMemo(() => {
    const options = [correct_answer, ...incorrect_answers];
    return options.sort(() => Math.random() - 0.5);
  }, [correct_answer, incorrect_answers]);

  return (
    <div className="trivia-question">
      <h2>
        {index + 1}. {question}
      </h2>
      {shuffledOptions.map((option) => (
        <div key={`question-${question}`}>
          <label
            className={
              showAnswers
                ? correct_answer === option
                  ? 'correct-label radio-label'
                  : 'incorrect-label radio-label'
                : 'radio-label'
            }
            htmlFor={`question-${index}-${option}`}
          >
            <input
              type="radio"
              name={`question-${question}`}
              id={`question-${index}-${option}`}
              value={option}
              checked={selectedAnswer === option}
              onChange={(e) => onAnswerChange(e.target.value)}
              required
              disabled={showAnswers}
            />
            {option}
          </label>
        </div>
      ))}
      {showAnswers &&
        (correct_answer === selectedAnswer ? (
          <p>
            ✅<strong>Correct!</strong> The answer was: {correct_answer}
          </p>
        ) : (
          <p>
            ❌<strong>Incorrect!</strong> The answer was: {correct_answer}
          </p>
        ))}
    </div>
  );
});

const TriviaGameModal = ({ onClose, handleSubmit }) => {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [showAnswers, setShowAnswers] = useState(false);
  const [score, setScore] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  
  const inAction = useRef(false);

  const fetchQuestions = useCallback(async () => {
    const startDate = new Date(2025, 0, 27);
    const endDate = new Date(2025, 1, 1);
    const currentDate = new Date();
    
    // Check if current date is within the competition date range
    if (currentDate >= startDate && currentDate <= endDate) {
      // Calculate the day difference to determine the key
      const dayDifference = Math.floor((currentDate - startDate) / (24 * 60 * 60 * 1000));
    
      const key = (dayDifference + 1).toString()

      if (!questionData.hasOwnProperty(key)) {
        setError(`No questions found for day: ${key}`);
      }
    
      const questions = questionData[key];
      setQuestions(questions);
    } else {
      setError("Competition is not in play!");
    }
    //Below is for fetching from API instead of from local file on date schedule.
    /*
    setIsLoading(true);
    inAction.current = true;
    setError(null);

    const cachedData = localStorage.getItem("compTriviaQuestions");
    const cachedTime = parseInt(localStorage.getItem("compTriviaQuestionsTime"), 10);
    const currentTime = Date.now();

    if (cachedData && cachedTime && new Date(cachedTime).getDate() === new Date(currentTime).getDate()) {
      try {
        const parsedQuestions = JSON.parse(cachedData);
        setQuestions(parsedQuestions);
      } catch (error) {
        console.error('Error parsing cached questions:', error);
        await fetchFromAPI();
      }
    } else {
      await fetchFromAPI();
    }

    setIsLoading(false);
    inAction.current = false;
    */
  }, []);

  const fetchFromAPI = async () => { //NOT IN USE
    try {
      const response = await fetch('https://opentdb.com/api.php?amount=10');
      const data = await response.json();

      if (data?.response_code === 0) {
        const decodedQuestions = data.results.map((q) => ({
          ...q,
          question: decodeHtmlEntities(q.question),
          correct_answer: decodeHtmlEntities(q.correct_answer),
          incorrect_answers: q.incorrect_answers.map(decodeHtmlEntities),
        }));
        
        setQuestions(decodedQuestions);
        localStorage.setItem("compTriviaQuestions", JSON.stringify(decodedQuestions));
        localStorage.setItem("compTriviaQuestionsTime", Date.now());
      } else {
        throw new Error('Network response was not ok');
      }
    } catch (error) {
      console.error('Error fetching trivia questions:', error);
      setError("Failed to fetch trivia questions! Try again later.");
    }
  };

  useEffect(() => {
    fetchQuestions();
    setIsVisible(true);
    
    return () => {
      inAction.current = false;
    };
  }, [fetchQuestions]);

  const handleAnswerChange = useCallback((questionIndex, answer) => {
    setAnswers((prev) => ({
      ...prev,
      [questionIndex]: answer,
    }));
  }, []);

  const handleFormSubmit = useCallback((event) => {
    event.preventDefault();

    if (isLoading || inAction.current) return;

    inAction.current = true;

    const calculatedScore = questions.reduce((score, question, index) => {
      return answers[index] === question.correct_answer ? score + 1 : score;
    }, 0);

    setScore(calculatedScore);

    if (showAnswers) {
      inAction.current = false;
      onClose();
    } else {
      handleSubmit({
        score: calculatedScore,
        totalQuestions: questions.length,
      });
      setShowAnswers(true);
    }

    inAction.current = false;
  }, [isLoading, questions, answers, showAnswers, onClose, handleSubmit]);

  const handleModalClose = useCallback(() => {
    if (showAnswers) {
      onClose();
      return;
    }

    setIsClosing(true);
    setTimeout(onClose, 300);
  }, [onClose, showAnswers]);

  if (error) {
    return (
      <div className="modal-overlay open">
        <div className="modal-content">
          <p>{error}</p>
          <button onClick={onClose} className="danger-button">Close</button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`modal-overlay ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
      onClick={() => {
        if (!showAnswers) handleModalClose();
      }}
    >
      <div
        className={`modal-content ${isVisible ? 'open' : ''} ${isClosing ? 'close' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="modal-title">Tutor Group Trivia</h2>
        {showAnswers && <h3>Your class scored {score}/{questions.length}!</h3>}
        <form id="notice-form" onSubmit={handleFormSubmit}>
          {error ? (
            <p>{error}</p>
          ) : isLoading ? (
            <p>Loading Questions ...</p>
          ) : (
            <div className="trivia-board">
              {questions.map((questionData, index) => (
                
                <TriviaQuestion
                  key={index}
                  questionData={{ ...questionData, index }}
                  selectedAnswer={answers[index] || ''}
                  onAnswerChange={(answer) => handleAnswerChange(index, answer)}
                  showAnswers={showAnswers}
                />
              ))}
            </div>
          )}
          
          <div className="button-container">
            <button
              type="button"
              onClick={handleModalClose}
              className="danger-button"
              disabled={showAnswers}
            >
              Close
            </button>
            <button
              type="submit"
              className="green-button"
              disabled={error || isLoading || Object.keys(answers).length !== questions.length}
            >
              {showAnswers ? 'Continue & Exit' : 'Submit & Check Answers'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TriviaGameModal;