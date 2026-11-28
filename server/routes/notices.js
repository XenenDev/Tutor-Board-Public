const express = require('express');
const { db } = require('../config/db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.get('/notices', (req, res) => {
  const { currentDate } = req.query;
  if (!currentDate) return res.status(400).json({ message: 'Missing current date query parameter.' });
  const currentDateObj = new Date(currentDate);
  if (isNaN(currentDateObj.getTime())) return res.status(400).json({ message: 'Invalid current date provided.' });

  const query = 'SELECT * FROM notices WHERE ? BETWEEN startDate AND endDate';
  db.query(query, [currentDate], (err, results) => {
    if (err) return res.status(500).json({ message: 'Error fetching notices' });
    const parsed = results.map((row) => {
      const copy = { ...row };
      try { if (typeof copy.target === 'string') copy.target = JSON.parse(copy.target); } catch {}
      return copy;
    });
    res.status(200).json(parsed);
  });
});

router.get('/notices/:id', (req, res) => {
  const noticeID = req.params.id;
  if (!noticeID) return res.status(400).json({ message: 'Notice ID is required to delete a notice.' });
  db.execute('SELECT * FROM notices WHERE id = ?', [noticeID], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database query failed.' });
    if (results.length === 0) return res.status(404).json({ message: 'Notice not found. It found may have been deleted.' });
    const notice = { ...results[0] };
    try { if (typeof notice.target === 'string') notice.target = JSON.parse(notice.target); } catch {}
    res.status(200).json(notice);
  });
});

router.post('/notices', verifyToken, (req, res) => {
  const { title, description, startDate, endDate, target } = req.body;
  if (!title || !description || !startDate || !endDate || !target) return res.status(400).json({ message: 'All fields are required.' });
  if (title.length > 80 || description.length > 1024) return res.status(400).json({ message: 'One of the fields is too long.' });
  const startDateObj = new Date(startDate); const endDateObj = new Date(endDate);
  if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) return res.status(400).json({ message: 'Invalid date range.' });
  if (startDateObj > endDateObj) return res.status(400).json({ message: 'Start date must be before or equal to the end date.' });
  if (!Array.isArray(target) || target.length === 0 || !target.every((n) => Number.isInteger(n) && n >= 7 && n <= 13)) return res.status(400).json({ message: 'Target must be an array of integers between 7 and 13, containing at least 1 value.' });
  const cleanedTarget = [...new Set(target)].sort((a, b) => a - b);
  db.query('INSERT INTO notices (title, description, startDate, endDate, target) VALUES (?, ?, ?, ?, ?)', [title, description, startDate, endDate, JSON.stringify(cleanedTarget)], (err, result) => {
    if (err) return res.status(500).json({ message: 'Error inserting notice.' });
    res.status(200).json({ message: 'Successfully added a notice.', id: result.insertId });
  });
});

router.put('/notices/:id', verifyToken, (req, res) => {
  const { title, description, startDate, endDate, target } = req.body;
  const noticeID = req.params.id;
  if (!title || !description || !startDate || !endDate || !noticeID || !target) return res.status(400).json({ message: 'All fields are required.' });
  if (title.length > 80 || description.length > 1024) return res.status(400).json({ message: 'One of the fields is too long.' });
  const startDateObj = new Date(startDate); const endDateObj = new Date(endDate);
  if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) return res.status(400).json({ message: 'Invalid date information.' });
  if (startDateObj > endDateObj) return res.status(400).json({ message: 'Start date must be before or equal to the end date.' });
  const targetArray = Array.isArray(target) ? target.map((n) => Number(n)).filter(Number.isInteger) : [];
  if (targetArray.length === 0 || !targetArray.every((num) => Number.isInteger(num) && num >= 7 && num <= 13)) return res.status(400).json({ message: 'Target must be an array of integers between 7 and 13, containing at least 1 value.' });
  const cleanedTarget = [...new Set(targetArray)].sort((a, b) => a - b);
  const targetJson = JSON.stringify(cleanedTarget);
  const query = 'UPDATE notices SET title = ?, description = ?, startDate = ?, endDate = ?, target = ? WHERE id = ?';
  db.execute(query, [title, description, startDate, endDate, targetJson, noticeID], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database update failed.' });
    if (results.affectedRows === 0) return res.status(404).json({ message: 'Notice not found.' });
    res.status(200).json({ message: 'Successfully edited a notice.' });
  });
});

router.delete('/notices/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: 'Notice ID is required to delete a notice.' });
  db.query('DELETE FROM notices WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Failed to delete notice.' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Notice not found.' });
    res.status(200).json({ message: 'Notice deleted successfully.' });
  });
});

module.exports = router;
