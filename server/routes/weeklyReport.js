const express = require('express');
const rateLimit = require('express-rate-limit');
const { verifyToken } = require('../middleware/auth');
const { generateWeeklyReport } = require('../utils/openai');

const router = express.Router();

const reportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' },
});

router.post('/weekly-report/generate', reportLimiter, verifyToken, async (req, res) => {
  const { responsePreference, classroomData } = req.body;

  if (!classroomData || typeof classroomData !== 'string' || classroomData.trim().length === 0) {
    return res.status(400).json({ message: 'classroomData is required and must be a non-empty string.' });
  }
  if (responsePreference !== undefined && typeof responsePreference !== 'string') {
    return res.status(400).json({ message: 'responsePreference must be a string.' });
  }
  if (responsePreference && responsePreference.length > 1024) {
    return res.status(400).json({ message: 'responsePreference must not exceed 1024 characters.' });
  }

  try {
    const report = await generateWeeklyReport(responsePreference || '', classroomData);
    res.status(200).json({ report });
  } catch (error) {
    console.error('Error generating weekly report:', error);
    res.status(500).json({ message: 'Failed to generate weekly report.' });
  }
});

module.exports = router;
