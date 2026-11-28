const express = require('express');
const jwt = require('jsonwebtoken');
const { db } = require('../config/db');
const { JWT_SECRET } = require('../config/env');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.post('/newsletters', verifyToken, (req, res) => {
  const { url, date_published } = req.body;
  const token = req.cookies.token;
  if (!token) return res.status(400).json({ message: 'Token is required.' });
  jwt.verify(token, JWT_SECRET, (err) => {
    if (err) return res.status(401).json({ message: 'Invalid or expired token.' });
    if (!url || !date_published) return res.status(400).json({ message: 'Both URL and published date are required.' });
    const insertNewsletterQuery = `
      INSERT INTO newsletters (url, published)
      VALUES (?, ?);
    `;
    db.query(insertNewsletterQuery, [url, date_published], (dbErr) => {
      if (dbErr) return res.status(500).json({ message: 'Failed to add newsletter to the database.' });
      res.status(200).json({ message: 'Newsletter added/updated successfully.' });
    });
  });
});

router.get('/newsletters', (req, res) => {
  const { date } = req.query;
  if (!date || isNaN(new Date(date).getTime())) return res.status(400).json({ message: 'Invalid or missing date parameter.' });
  const fetchNewsletterQuery = `
    SELECT * FROM newsletters
    WHERE published <= ?
    ORDER BY published DESC, id DESC
    LIMIT 1;
  `;
  db.query(fetchNewsletterQuery, [date], (err, results) => {
    if (err) return res.status(500).json({ message: 'Failed to fetch newsletter from the database.' });
    if (results.length === 0) return res.status(404).json({ message: 'No newsletter found before the given date.' });
    res.status(200).json({ newsletter: results[0] });
  });
});

module.exports = router;
