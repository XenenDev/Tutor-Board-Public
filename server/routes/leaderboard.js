const express = require('express');
const { db } = require('../config/db');
const { verifyToken } = require('../middleware/auth');
const { getCurrentDateGMT7 } = require('../utils/date');

const router = express.Router();

router.get('/class-scores', (req, res) => {
  const query = 'SELECT class, score FROM leaderboard ORDER BY score DESC';
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: 'Failed to retrieve class scores' });
    res.json(results);
  });
});

router.get('/can-play', verifyToken, (req, res) => {
  const className = req.query.className;
  if (typeof className !== 'string' || className.trim() === '' || className === null) {
    return res.status(400).json({ message: 'Invalid class name' });
  }
  const query = 'SELECT lastSubmitted FROM leaderboard WHERE class = ?';
  db.query(query, [className], (err, results) => {
    if (err) return res.status(500).json({ message: 'Failed to check play status' });
    const lastSubmitted = results[0]?.lastSubmitted
      ? String(results[0].lastSubmitted).split('T')[0]
      : null;
    const today = getCurrentDateGMT7();
    const canPlay = lastSubmitted !== today;
    res.json({ canPlay });
  });
});

router.post('/class-scores', verifyToken, (req, res) => {
  const { className, score } = req.body;
  if (typeof className !== 'string' || className.trim() === '' || className === null) return res.status(400).json({ message: 'Invalid class name' });
  if (!Number.isInteger(score) || score < 0 || score === null) return res.status(400).json({ message: 'Score must be a valid non-negative integer' });
  const today = getCurrentDateGMT7();
  const checkSubmissionQuery = 'SELECT lastSubmitted FROM leaderboard WHERE class = ?;';
  db.query(checkSubmissionQuery, [className], (err, results) => {
    if (err) return res.status(500).json({ message: 'Failed to check submission status' });
    if (results.length > 0) {
      const lastSubmitted = results[0]?.lastSubmitted
        ? String(results[0].lastSubmitted).split('T')[0]
        : null;
      if (lastSubmitted === today) return res.status(400).json({ message: 'Score has already been submitted today' });
    }
    const updateQuery = 'UPDATE leaderboard SET score = score + ?, lastSubmitted = ? WHERE class = ?;';
    db.query(updateQuery, [score, today, className], (err2) => {
      if (err2) return res.status(500).json({ message: 'Failed to update score' });
      res.json({ success: true, newScore: score });
    });
  });
});

module.exports = router;
