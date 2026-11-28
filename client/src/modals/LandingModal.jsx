import React, { useEffect, useState } from 'react';
import '../App.css';

const LandingModal = () => {
    const [isVisible, setIsVisible] = useState(false); // State to manage modal visibility
    const [isClosing, setIsClosing] = useState(false); // State to handle closing animation

    useEffect(() => {
        // Check if it's the user's first visit
        const hasVisitedBefore = localStorage.getItem('firstVisit') === 'false';

        if (!hasVisitedBefore) {
            setIsVisible(true);
            // Mark that the user has visited
            localStorage.setItem('firstVisit', 'false');
        }
    }, []);

    const handleClose = () => {
        setIsClosing(true); // Start the closing animation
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
                <h2 className="modal-title">An Intro to HHIS Tutor Board!</h2>
                <h3>Updates and Changes 🥳</h3>
                <p>
                    Welcome back! HHIS Tutor Board has 5 new sub-boards and has undergone some changes
                    since the last time you visited. The new widgets are:
                </p>
                <ul>
                    <li>The Daily Math Problem</li>
                    <li>Deep Questions</li>
                    <li>Hot Topics</li>
                    <li>Student Poster Board</li>
                    <li>Custom Themes Board - customize the look of Tutor Board</li>
                </ul>

                <p>
                    Hopefully, these will be fun and maybe useful for you and your tutor group, and if you
                    find it’s missing something or you have suggestions, let me know at
                </p>
                <a href="mailto:contact@example.com">
                    <span> </span>contact@example.com
                </a>!

                <h3>For teachers 🧑‍🏫</h3>
                <h4>Google Classroom Integration</h4>
                <p>
                    Tutor Board automatically pulls announcements from Google Classroom and converts them to notices and events - no manual posting needed here! The system can understand both text and images from your Classroom posts.
                </p>
                <p>
                    <strong>How it works:</strong> Posts made between 7:00-18:00 will appear on Tutor Board within 30 minutes. Students and teachers don't need to post here separately unless the content won't be on Google Classroom.
                </p>
                <p>
                    <strong>Editing notices:</strong> If you find a notice or event that's inaccurate or needs clarification, feel free to log in and edit it here for better clarity.
                </p>
                <p>
                    You can login at the bottom of the page, and you should have been securely provided your class's login details. Please do not share login details with the class. Ask me if you need login credentials.
                </p>
                <p>
                    Lastly, the Student Poster Board is a place for students to post their own notices (e.g. for an event, fundraiser, or poster), so you can post things on a student's behalf if they ask you to.
                </p>

                <h3>For students 🧑‍🎓</h3>
                <h4>Browsing and Posting</h4>
                <p>
                    If you need to browse school notices, look at events or anything else, you can do so here.
                    If you want to post something on the Student Poster Board, please ask one of your teachers!
                </p>
                <h4>Tutor Board Personalized Weekly Report 📧</h4>
                <p>
                    Want to stay ahead of your assignments? Sign up for personalized weekly emails about your Google Classroom feed! This feature uses Google OAuth for secure authentication and is highly customizable with your preferred tone and style.
                </p>
                <p>
                    <strong>Choose from 9 different writing styles:</strong>
                </p>
                <ul>
                    <li>😐 <strong>Formal</strong> - Professional and to-the-point</li>
                    <li>☺️ <strong>Friendly</strong> - Casual, conversational, and supportive</li>
                    <li>🧓 <strong>Mentor</strong> - Wise mentor giving advice about time management and progress</li>
                    <li>✒️ <strong>Shakespeare</strong> - Written in eloquent Shakespearean English</li>
                    <li>😡 <strong>Strict</strong> - Tough love with reminders about overdue work</li>
                    <li>😀 <strong>Verbatim</strong> - Pure information as it appears in Google Classroom</li>
                    <li>👌 <strong>Concise</strong> - Short and comprehensive, filtering out less important notices</li>
                    <li>😂 <strong>Humorous</strong> - Light-hearted with appropriate jokes</li>
                    <li>🌟 <strong>Motivational</strong> - Encouraging, celebrating achievements with gentle reminders</li>
                </ul>
                <p>
                    Visit the Weekly Report board to sign up with your Google account and customize your preferences!
                </p>

                <p>
                    Have a happy school year!
                    <br/>
                    - Xander
                </p>
                {/* <h3>What is this application for?</h3>
                <p>
                    I intended this app to be used during class tutor times between 8:30 and 8:45. 
                    I tried to include all the things I commonly did in the mornings when I had tutor time, 
                    for example playing games like Wordle, Contexto and Geoguessr, which are now quick button presses from this app.
                </p>
                <p>
                    However, an integral part I think that was missing from tutor time was a centralized place for school announcements, 
                    which led me to create this app.
                </p>
                <h3>How does this compare to Google Classroom?</h3>
                <p>
                    I found that Google Classroom didn't have a centralized view for all my announcements; you had to go 
                    to each class and scroll to find announcements. So I've linked them all to my notice board here, all accessible in one place.
                    Any announcement you make on Classroom should appear on this app within 10 minutes, given you've posted it between 
                    7:00 and 18:00. Any edits you make will also be reflected on the website, given that you've made the edit less than 12 h after first posting the announcement.
                </p>
                <p>
                    Apart from the notices, this app also provides games and a platform for tutor groups to collaborate or compete.
                    If you ever find a notice that is perhaps inaccurate please edit it to make it clearer for others, after signing in of course.
                    There's no need to post your own notices here, unless you won't post them on classroom, as they will automatically get added.
                </p>
                <h3>What else does this application have to offer?</h3>
                <p>
                    There are a few widgets so far, like Guess the Flag, Guess the Element, and Word of the Day, which are meant to be played 
                    with the entire class. Because some people are a little too good with flags, I've added a blur slider for extra challenge!
                </p>
                <p>
                    Also note the board looks the same for everyone on any given day.
                    Right now, I'm looking for ideas on what widgets I can add, so if you have an idea or proposal, don't hesitate to send me an email.    
                </p>

                <h3>Last message</h3>
                <p>
                    I've spent quite some time working on it and hope you all find use from it, if you find it's missing something let me know!
                </p>
                <p>
                    - Xander
                </p> */}

                <div className="button-container">
                    <button type="button" onClick={handleClose} className="danger-button">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LandingModal;
