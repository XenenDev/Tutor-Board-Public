const express = require('express');
const { db } = require('../config/db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.delete('/mailing-list/:email', (req, res) => {
  const { email } = req.params;
  if (!email) return res.status(400).json({ message: 'Email is required.' });
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return res.status(400).json({ message: 'Invalid email format.' });
  db.query('DELETE FROM mailing_list WHERE email = ?', [email], (err, result) => {
    if (err) return res.status(500).json({ message: 'Error removing from mailing list.' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Email not found in mailing list.' });
    res.status(200).json({ message: 'Successfully removed from mailing list.' });
  });
});

router.get('/mailing-list', verifyToken, (req, res) => {
  const query = 'SELECT name, email, response_preference, createdAt FROM mailing_list ORDER BY createdAt DESC';
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: 'Error fetching mailing list.' });
    res.status(200).json(results);
  });
});

module.exports = router;
