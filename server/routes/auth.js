const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { db } = require('../config/db');
const { JWT_SECRET } = require('../config/env');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.post('/refresh-token', (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.status(400).json({ message: 'Token is required.' });
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: 'Invalid or expired token.' });
    const accessToken = jwt.sign({ id: decoded.id, name: decoded.name }, JWT_SECRET, { expiresIn: '90d' });
    res.cookie('token', accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      path: '/',
    });
    return res.status(200).json({ message: 'Token refreshed successfully' });
  });
});

router.post('/validate-token', (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.status(400).json({ message: 'Token is required.' });
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: 'Invalid or expired token.' });
    res.status(200).json({ message: 'Token is valid', decoded });
  });
});

router.post('/login', (req, res) => {
  const { name, password } = req.body;
  if (!name || !password) return res.status(400).json({ message: 'Please provide a username and password.' });
  const query = 'SELECT * FROM users WHERE name = ?';
  db.query(query, [name], (err, result) => {
    if (err) return res.status(500).json({ message: 'Error querying the database.' });
    if (result.length === 0) return res.status(401).json({ message: 'User not found, please check the username.' });
    const user = result[0];
    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) return res.status(500).json({ message: 'Error during password comparison.' });
      if (!isMatch) return res.status(401).json({ message: 'Invalid password, please check the password.' });
      const accessToken = jwt.sign({ id: user.id, name: user.name }, JWT_SECRET, { expiresIn: '90d' });
      res.cookie('token', accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        path: '/',
      });
      return res.status(200).json({ success: true, message: 'Log in successful' });
    });
  });
});

router.post('/logout', (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    expires: new Date(0),
    path: '/',
  });
  return res.status(200).json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;
