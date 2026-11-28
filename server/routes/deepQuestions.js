const express = require('express');
const { db } = require('../config/db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.get('/deep-questions/comments', (req, res) => {
  const { questionId, date } = req.query;
  if (!questionId || !date) return res.status(400).json({ message: 'Question ID and date are required.' });
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return res.status(400).json({ message: 'Invalid date format.' });
  const query = `
    SELECT dqc.id, dqc.comment, dqc.createdAt, u.name as author
    FROM deep_question_comments dqc
    JOIN users u ON dqc.user_id = u.id
    WHERE dqc.question_id = ? AND dqc.comment_date = ?
    ORDER BY dqc.createdAt DESC
  `;
  db.query(query, [questionId, date], (err, results) => {
    if (err) return res.status(500).json({ message: 'Error fetching comments.' });
    const comments = results.map((row) => ({
      id: row.id,
      text: row.comment,
      author: row.author,
      timestamp: new Date(new Date(row.createdAt).getTime() + 7 * 60 * 60 * 1000).toLocaleString(),
    }));
    res.status(200).json({ comments });
  });
});

router.post('/deep-questions/comments', verifyToken, (req, res) => {
  const { questionId, comment, date } = req.body;
  const userId = req.user.id;
  const userName = req.user.name;
  if (!questionId || !comment || !date) return res.status(400).json({ message: 'Question ID, comment, and date are required.' });
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return res.status(400).json({ message: 'Invalid date format.' });
  if (comment.length > 1000) return res.status(400).json({ message: 'Comment is too long (max 1000 characters).' });
  const insertCommentQuery = 'INSERT INTO deep_question_comments (question_id, user_id, comment, comment_date) VALUES (?, ?, ?, ?)';
  db.query(insertCommentQuery, [questionId, userId, comment, date], (err, result) => {
    if (err) return res.status(500).json({ message: 'Error submitting comment.' });
    const newComment = {
      id: result.insertId,
      text: comment,
      author: userName,
      class: userName,
      timestamp: new Date(new Date().getTime() + 7 * 60 * 60 * 1000).toLocaleString(),
    };
    res.status(200).json({ message: 'Comment submitted successfully.', comment: newComment });
  });
});

router.delete('/deep-questions/comments/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  if (!id) return res.status(400).json({ message: 'Comment ID is required.' });
  const deleteQuery = `
    DELETE FROM deep_question_comments
    WHERE id = ? AND (user_id = ? OR ? IN (SELECT id FROM users WHERE name = 'admin'))
  `;
  db.query(deleteQuery, [id, userId, userId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Error deleting comment.' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Comment not found or you do not have permission to delete it.' });
    res.status(200).json({ message: 'Comment deleted successfully.' });
  });
});

module.exports = router;
