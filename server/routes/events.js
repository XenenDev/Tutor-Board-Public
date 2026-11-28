const express = require('express');
const { db } = require('../config/db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.get('/events', (req, res) => {
  const { currentDate } = req.query;
  if (!currentDate) return res.status(400).json({ message: 'Missing current date query parameter.' });
  const currentDateObj = new Date(currentDate);
  if (isNaN(currentDateObj.getTime())) return res.status(400).json({ message: 'Invalid current date provided.' });
  const query = 'SELECT * FROM events WHERE date >= ? AND createdAt <= ? ORDER BY date ASC';
  db.query(query, [currentDate, currentDate], (err, results) => {
    if (err) return res.status(500).json({ message: 'Internal server error' });
    res.json(results);
  });
});

router.post('/events', verifyToken, (req, res) => {
  const { name, description, date } = req.body;
  if (!name || !description || !date) return res.status(400).json({ message: 'Name, description and date are required' });
  if (name.length > 80 || description.length > 1024) return res.status(400).json({ message: 'One of the fields is too long.' });
  db.query('INSERT INTO events (name, description, date) VALUES (?, ?, ?)', [name, description, date], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal server error' });
    res.status(201).json({ id: result.insertId, name, description, date });
  });
});

router.put('/events/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  const { name, description, date } = req.body;
  if (!name || !description || !date) return res.status(400).json({ message: 'Name, description and date are required' });
  if (name.length > 80 || description.length > 1024) return res.status(400).json({ message: 'One of the fields is too long.' });
  db.query('UPDATE events SET name = ?, description = ?, date = ? WHERE id = ?', [name, description, date, id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal server error' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Event not found' });
    res.json({ id: parseInt(id), name, description, date });
  });
});

router.delete('/events/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM events WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal server error' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Event not found' });
    res.status(204).send();
  });
});

module.exports = router;
