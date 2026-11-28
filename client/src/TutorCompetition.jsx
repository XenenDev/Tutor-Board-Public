import React, { useEffect, useState } from 'react';
import Leaderboard from './utils/Leaderboard';
import TriviaGameModal from './modals/TriviaGameModal';
import InfoModal from './modals/InfoModal';
import { useAuth } from './contexts/AuthContext';
import ToastNotification, { useToast } from './utils/ToastNotification'; // Importing toast
import httpClient from './utils/httpClient';

const TutorCompetition = () => {
  const { isAuthenticated, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [canPlay, setCanPlay] = useState(false);
  const [isGameModalOpen, setGameModalOpen] = useState(false);
  const [isInfoModalOpen, setInfoModalOpen] = useState(false);
  const [currentClass, setCurrentClass] = useState(null);
  const [classScores, setClassScores] = useState(null);
  const [errorMessage, setErrorMessage] = useState("You've played today's game, come back for tommorow's!");

  const { toast, showToast, closeToast } = useToast();

  useEffect(() => {
    
    const initialize = async () => {
      try {
        setLoading(true);
        
        if (isAuthenticated && user?.username) {
          setCurrentClass(user.username);
          await checkCanPlay(user.username);
        }
  
        await fetchClassScores();
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
  
    initialize();
    
     // Set up a timer to fetch scores every 60 seconds
  	const intervalId = setInterval(fetchClassScores, 60000);

  	// Clean up the interval on unmount
  	return () => clearInterval(intervalId);

  }, []);

  const fetchClassScores = async () => {
    try {
      const response = await httpClient.get('/class-scores');
      
      setClassScores(response.data.reduce((acc, { class: className, score }) => {
        acc[className] = score;
        return acc;
      }, {}));
    } catch (error) {
      console.error(error);
      setClassScores(null); // Error state for displaying an error message
    }
  };

  const checkCanPlay = async (currentClassLocal) => {
    const startDate = new Date(2025, 0, 27);
    const endDate = new Date(2025, 1, 1);
    const currentDate = new Date();
  
    // Check if current date is within the competition date range
    if (!(currentDate >= startDate && currentDate <= endDate)) {
      setCanPlay(false);
      setErrorMessage("This competition is out of play.")
      return;
    }

    if (currentClassLocal === null) {
      setCanPlay(false);
      return;
    }

    try {
      const response = await httpClient.get(`/can-play?className=${currentClassLocal}`);
      
      const { canPlay } = response.data;
      setCanPlay(canPlay);
      if (!canPlay) {
        setErrorMessage("You've played today's game, come back for tommorow's!")
      }
    } catch (error) {
      console.error(error);
      setCanPlay(false); // Set to false if there's an error to avoid repeated plays
    }
  };

  const handleGameSubmit = async (data) => {
    try {
      const score = data.score * 1000;
      const response = await httpClient.post('/class-scores', { 
        className: currentClass, 
        score: score 
      });

      // Clear local storage in case of failure in question handling
      localStorage.removeItem("compTriviaQuestions")
      localStorage.removeItem("compTriviaQuestionsTime");
            
      // Refetch class scores to reflect the updated score
      await fetchClassScores();
      setCanPlay(false); // Set canPlay to false to prevent replaying today
    } catch (error) {
      console.error(error);
      const errorMessage = error.response?.data?.message || 'An error occurred while submitting your score. Please try again later.';
      showToast(errorMessage, 'error');
    }
  }

  return (
    <div className='board-div'>
      <h2>Tutor Group Trivia Rankings</h2>
      {loading ? <p>Loading ... </p> : classScores === null ? <p>There's an error with fetching the leaderboard</p> : <Leaderboard classScores={classScores} currentClass={currentClass} topNo={5}/>}
      {(!loading && !canPlay && isAuthenticated) ? <p>{errorMessage}</p> : (!loading && !isAuthenticated ? <p>Only logged in users can participate, you must be a teacher</p> : null)}
      <button 
        className='special-button' 
        onClick={() => {
          setInfoModalOpen(false);
          setGameModalOpen(true);
        }}
        disabled={!canPlay || !isAuthenticated}
        >
        Participate!
        </button>
        <button 
        onClick={() => {
          setGameModalOpen(false);
          setInfoModalOpen(true);
        }}
        >
        More Info
      </button>

      {isGameModalOpen && 
        <TriviaGameModal onClose={() => (setGameModalOpen(false))} handleSubmit={handleGameSubmit}/>
      }

      {isInfoModalOpen &&
        <InfoModal onClose={() => (setInfoModalOpen(false))} leaderboardData={{ loading, classScores, currentClass }}/>
      }

      {toast && (
        <ToastNotification
          message={toast.message}
          type={toast.type}
          onClose={closeToast}
        />
      )}
    </div>
  );
};

export default TutorCompetition;
