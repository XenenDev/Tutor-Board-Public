import { useState, useEffect } from 'react'
import { AuthProvider } from './contexts/AuthContext'
import { DateProvider } from './contexts/DateContext'
import Notices from './Notices'
import Word from './Word'
import Games from './Games'
import Trivia from './Trivia'
import Joke from './Joke'
import Element from './Element'
import Flag from './Flag'
import CanteenFood from './CanteenFood'
import Header from './Header'
import Weather from './Weather'
import Login from './Login'
import Quote from './Quote'
import TutorCompetition from './TutorCompetition'
import TimeTravel from './TimeTravel'
import HHISNewsletter from './HHISNewsletter'
import LandingModal from './modals/LandingModal.jsx'
import Events from './Events.jsx'
// import TutorBoardWeeklyReport from './TutorBoardWeeklyReport.jsx'
import MathProblem from './MathProblem.jsx'
import DeepQuestions from './DeepQuestions.jsx'
import HotTopics from './HotTopics.jsx'
import StudentPosterBoard from './StudentPosterBoard.jsx'
import ThemeSelector from './ThemeSelector.jsx'
import './App.css'

export default function App() {
  const [buttonsVisible, setButtonsVisible] = useState(true);

  const handleButtonVisibilityChange = (isVisible) => {
    setButtonsVisible(isVisible);
  };

  return (
    <AuthProvider>
      <DateProvider>
        <main className={buttonsVisible ? '' : 'hide-buttons'}>
          <Header />

          <div className="widget-group">
            <section className="widget-item">
              <Notices />
            </section>
          </div>

          <div className="widget-group">
            <section className="widget-item">
                <Events />
            </section>
          </div>

        <div className="widget-group">
          <section className="widget-item">
            <MathProblem />
          </section>

          <section className="widget-item">
            <DeepQuestions />
        </section>

        <section className="widget-item">
          <HotTopics />
        </section>

        <section className="widget-item">
          <StudentPosterBoard />
        </section>
      </div>

      <div className="widget-group">
        <section className="widget-item">
          <Trivia />
        </section>

        <section className="widget-item">
          <Games />
        </section>

        <section className="widget-item">
          <Word />
        </section>

        <section className="widget-item">
          <CanteenFood />
        </section>
      </div>

      <div className="widget-group">
        <section className="widget-item">
          <Weather />
        </section>

        <section className="widget-item">
          <Joke />
        </section>

        <section className="widget-item">
          <Quote />
        </section>

        <section className="widget-item">
          <HHISNewsletter />
        </section>
      </div>

      <div className="widget-group">
        <section className="widget-item">
          <Element />
        </section>

        <section className="widget-item">
          <Flag />
        </section>

        <section className='widget-item'>
          <Login />
        </section>

        <section className='widget-item'>
          <TimeTravel />
        </section>

        {/* <section className="widget-item">
            <TutorBoardWeeklyReport/>
        </section> */}
      </div>

      {/* Theme Selector Widget */}
      <div className="widget-group">
        <section className="widget-item">
          <ThemeSelector 
            onButtonsVisibilityChange={handleButtonVisibilityChange}
          />
        </section>
      </div>
      
      <LandingModal />
    </main>
      </DateProvider>
    </AuthProvider>
  )
}
