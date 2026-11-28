const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');

// Local modules
const { port } = require('./config/env');
const corsOptions = require('./config/cors');
const { db } = require('./config/db');
const initDatabase = require('./models/init');

// Routers
const authRoutes = require('./routes/auth');
const noticeRoutes = require('./routes/notices');
const eventRoutes = require('./routes/events');
const quoteRoutes = require('./routes/quotes');
const leaderboardRoutes = require('./routes/leaderboard');
const newsletterRoutes = require('./routes/newsletters');
const mailingListRoutes = require('./routes/mailingList');
const hotTopicsRoutes = require('./routes/hotTopics');
const deepQuestionsRoutes = require('./routes/deepQuestions');
const postersRoutes = require('./routes/posters');
const googleAuthRoutes = require('./routes/googleAuth');
const weeklyReportRoutes = require('./routes/weeklyReport');

// App
const server = express();

// Middleware
server.use(cors(corsOptions));
server.use(cookieParser());
server.use(express.json({ limit: '2mb' }));
server.use(express.urlencoded({ limit: '2mb', extended: true }));

// API routes
server.use('/api', authRoutes);
server.use('/api', noticeRoutes);
server.use('/api', eventRoutes);
server.use('/api', quoteRoutes);
server.use('/api', leaderboardRoutes);
server.use('/api', newsletterRoutes);
server.use('/api', mailingListRoutes);
server.use('/api', hotTopicsRoutes);
server.use('/api', deepQuestionsRoutes);
server.use('/api', postersRoutes);
server.use('/api', googleAuthRoutes);
server.use('/api', weeklyReportRoutes);

// Health and root
server.get('/wake', (req, res) => {
  res.json({ message: 'Server is awake', timestamp: new Date().toISOString() });
});

server.get('/', (req, res) => {
  res.json({ name: 'Tutor Board API', status: 'ok' });
});

// Initialize DB schema and data
initDatabase({ db })
  .then(() => console.log('Database initialization completed.'))
  .catch((err) => console.error('Database initialization failed:', err));

// Start server
server.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});
