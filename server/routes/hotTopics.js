const express = require('express');
const jwt = require('jsonwebtoken');
const { db } = require('../config/db');
const { JWT_SECRET } = require('../config/env');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.get('/hot-topics/class-votes', async (req, res) => {
  const { topicId, date } = req.query;
  if (!topicId || !date) return res.status(400).json({ message: 'Topic ID and date are required.' });
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return res.status(400).json({ message: 'Invalid date format.' });
  try {
    const getClassVotesQuery = `
      SELECT option_name, SUM(vote_count) as total_votes
      FROM hot_topic_class_votes
      WHERE topic_id = ? AND vote_date = ?
      GROUP BY option_name
    `;
    const voteResults = await db.queryAsync(getClassVotesQuery, [topicId, date]);
    const votes = {};
    voteResults.forEach((row) => { votes[row.option_name] = row.total_votes; });
    const token = req.cookies.token;
    let hasVoted = false;
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const checkUserVoteQuery = `
          SELECT COUNT(*) as vote_count FROM hot_topic_class_votes
          WHERE topic_id = ? AND vote_date = ? AND user_id = ?
        `;
        const userVoteResults = await db.queryAsync(checkUserVoteQuery, [topicId, date, decoded.id]);
        hasVoted = userVoteResults[0].vote_count > 0;
      } catch (e) {
        // ignore invalid token
      }
    }
    res.status(200).json({ votes, hasVoted });
  } catch (error) {
    console.error('Error fetching class votes:', error);
    res.status(500).json({ message: 'Error fetching class votes.' });
  }
});

router.post('/hot-topics/class-vote', verifyToken, async (req, res) => {
  const { topicId, votes, date } = req.body;
  const userId = req.user.id;
  if (!topicId || !votes || !date) return res.status(400).json({ message: 'Topic ID, votes, and date are required.' });
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return res.status(400).json({ message: 'Invalid date format.' });
  if (typeof votes !== 'object' || Array.isArray(votes)) return res.status(400).json({ message: 'Votes must be an object with option names and vote counts.' });
  for (const [option, count] of Object.entries(votes)) {
    const numCount = parseInt(count);
    if (isNaN(numCount) || numCount < 0) return res.status(400).json({ message: `Invalid vote count for option "${option}". Must be a non-negative integer.` });
    if (option.length > 255) return res.status(400).json({ message: `Option name "${option}" is too long.` });
  }
  try {
    const checkExistingVoteQuery = `
      SELECT COUNT(DISTINCT topic_id) as vote_count FROM hot_topic_class_votes
      WHERE topic_id = ? AND vote_date = ? AND user_id = ?
    `;
    const existingResults = await db.queryAsync(checkExistingVoteQuery, [topicId, date, userId]);
    if (existingResults[0].vote_count > 0) return res.status(400).json({ message: 'You have already submitted class votes for this topic today.' });

    await db.beginTransactionAsync();
    try {
      await db.queryAsync('DELETE FROM hot_topic_class_votes WHERE topic_id = ? AND vote_date = ? AND user_id = ?', [topicId, date, userId]);
      for (const [option, count] of Object.entries(votes)) {
        const numCount = parseInt(count);
        if (numCount > 0) {
          const insertVoteQuery = `
            INSERT INTO hot_topic_class_votes (topic_id, option_name, vote_count, user_id, vote_date)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(user_id, topic_id, vote_date, option_name) DO UPDATE SET vote_count = excluded.vote_count
          `;
          await db.queryAsync(insertVoteQuery, [topicId, option, numCount, userId, date]);
        }
      }
      await db.commitAsync();
      const getUpdatedVotesQuery = `
        SELECT option_name, SUM(vote_count) as total_votes
        FROM hot_topic_class_votes
        WHERE topic_id = ? AND vote_date = ?
        GROUP BY option_name
      `;
      const voteResults = await db.queryAsync(getUpdatedVotesQuery, [topicId, date]);
      const updatedVotes = {};
      voteResults.forEach((row) => { updatedVotes[row.option_name] = row.total_votes; });
      res.status(200).json({ message: 'Class votes submitted successfully.', votes: updatedVotes });
    } catch (transactionError) {
      await db.rollbackAsync();
      console.error('Transaction error:', transactionError);
      res.status(500).json({ message: 'Error submitting class votes.' });
    }
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Error processing vote submission.' });
  }
});

module.exports = router;
