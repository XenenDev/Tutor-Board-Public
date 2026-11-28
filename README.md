# Tutor Board

An interactive school dashboard built for tutor groups at Hua Hin International School, originally started in late 2024. This repository is a **public code showcase** of the application, preserving the React frontend and Express backend while omitting credentials, user data, and the original private repository's Git history.

Tutor Board brings class notices, school events, student posters, quizzes, daily mathematics problems, word games, trivia, discussion prompts, class voting, and customizable visual themes into one interface. The backend supports authenticated content management, student interactions, persistent storage, and an optional personalized weekly-report feature using Google Classroom and language models.

## Engineering overview

**Frontend:** React 18, Vite, Axios, modular JSX components, and custom CSS. The client is organized around self-contained educational and school-information widgets, with shared authentication and date contexts.

**Backend:** Node.js, Express, Turso/libSQL, JWT-based authentication, bcrypt password hashing, Sharp image processing, Google APIs, and OpenAI. Routes cover notices, events, student posters, newsletters, leaderboard interactions, comments, voting, and weekly report generation.

**Selected technical work:** Stateful widget design; a modular REST API; authentication and protected mutations; image processing and database persistence; Google Classroom OAuth integration; configurable LLM-based personalized reporting; and theme customization.

## Project structure

`client/` contains the React application, `server/` contains the Express API and database initialization, and `heartbeat/` contains an optional server wake-up utility.

## Running locally

Install Node.js 18 or later. Run `npm install` in both `client/` and `server/`. Copy `client/.env.example` to `client/.env`, and `server/.env.example` to `server/.env`; configure the variables for your own infrastructure. Start the backend with `npm run dev` from `server/`, then start the frontend with `npm run dev` from `client/`. A database and appropriate authentication credentials are needed for backend-dependent functionality; Google Classroom integration and LLM reporting are optional integrations requiring separately issued credentials. The backend reads environment variables from the hosting environment, so when running locally you may need to load `server/.env` through your shell or a local environment loader.

This is a source-code showcase rather than a hosted demo or production-hardened template. It has not been independently security-audited, and certain modules require external services. Do not deploy it against any production database without reviewing the backend and authentication flows.

## Public-source safeguards

The public repository deliberately starts with an independent history. Historical Google OAuth secrets, production service URLs, API keys, and private runtime credentials from the original repository are not copied. Environment variable examples contain placeholders only. Any `VITE_` variable is bundled into the browser and must not be treated as secret.

## Author

Developed by [Xander van Pelt](https://xvp.me).
