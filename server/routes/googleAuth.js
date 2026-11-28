const express = require('express');
const { getOAuthClient, google } = require('../config/google');
const { db } = require('../config/db');

const router = express.Router();

router.get('/auth/google', (req, res) => {
  const oAuth2Client = getOAuthClient();
  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/classroom.courses.readonly',
      'https://www.googleapis.com/auth/classroom.announcements.readonly',
      'https://www.googleapis.com/auth/classroom.course-work.readonly',
      'https://www.googleapis.com/auth/classroom.student-submissions.me.readonly',
      'https://www.googleapis.com/auth/classroom.courseworkmaterials.readonly',
    ],
  });
  res.json({ url: authUrl });
});

router.post('/auth/google/callback', async (req, res) => {
  const { code, responsePreference } = req.body;
  if (typeof responsePreference !== 'string') return res.status(400).json({ message: 'Response preference must be a string.' });
  if (responsePreference.length > 1024) return res.status(400).json({ message: 'Response preference is required and must not exceed 1024 characters.' });
  try {
    const oAuth2Client = getOAuthClient();
    const { tokens } = await oAuth2Client.getToken(code);
    oAuth2Client.setCredentials(tokens);
    const refreshToken = tokens.refresh_token;
    const oauth2 = google.oauth2({ auth: oAuth2Client, version: 'v2' });
    const userInfo = await oauth2.userinfo.get();
    const email = userInfo.data.email;
    const name = userInfo.data.name;
    const query = `
      INSERT INTO mailing_list (name, email, response_preference, google_refresh_token)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(email) DO UPDATE SET
      name = excluded.name,
      response_preference = excluded.response_preference,
      google_refresh_token = excluded.google_refresh_token;
    `;
    db.query(query, [name, email, responsePreference, refreshToken], (err, result) => {
      if (err) return res.status(500).json({ message: 'Error adding to mailing list.' });
      res.status(201).json({ message: 'Successfully signed up for the newsletter!', id: result.insertId });
    });
  } catch (error) {
    console.error('Error exchanging code for token:', error);
    return res.status(400).json({ message: 'Failed to authenticate with Google.' });
  }
});

module.exports = router;
