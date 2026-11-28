const express = require('express');
const jwt = require('jsonwebtoken');
const { db } = require('../config/db');
const { JWT_SECRET } = require('../config/env');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.get('/quotes', (req, res) => {
  const { currentDate } = req.query;
  if (!currentDate || isNaN(new Date(currentDate).getTime())) return res.status(400).json({ message: 'Invalid or missing date parameter.' });
  const providedDate = new Date(currentDate);
  const dateLimit = new Date(providedDate.getTime() - 48 * 60 * 60 * 1000);
  const query = 'SELECT * FROM quotes WHERE createdAt <= ? AND createdAt >= ?';
  db.query(query, [providedDate, dateLimit], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    const formatted = results.map((q) => ({ id: q.id, class: q.class, text: q.quote }));
    res.json(formatted);
  });
});

router.delete('/quotes', verifyToken, (req, res) => {
  const token = req.cookies.token;
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: 'Invalid or expired token.' });
    db.query('DELETE FROM quotes WHERE class = ?', [decoded.name], (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (results.affectedRows === 0) return res.status(404).json({ message: 'Quote not found' });
      res.json({ message: 'Quote deleted successfully' });
    });
  });
});

router.post('/quotes', verifyToken, (req, res) => {
  const { quote } = req.body;
  if (!quote) return res.status(400).json({ message: 'a quote are required' });
  if (quote.length > 100) return res.status(400).json({ message: 'Input is too long' });
  const token = req.cookies.token;
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: 'Invalid or expired token.' });
    db.query('INSERT INTO quotes (class, quote) VALUES (?, ?)', [decoded.name, quote], (err, results) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.status(201).json({ id: results.insertId, class: decoded.name, text: quote });
    });
  });
});

module.exports = router;
