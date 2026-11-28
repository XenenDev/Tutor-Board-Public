const express = require('express');

const { db } = require('../config/db');
const { verifyToken } = require('../middleware/auth');
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png'];
const sharp = require('sharp');

const router = express.Router();

router.get('/posters', (req, res) => {
  const now = new Date();
  const gmt7Now = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const query = `
    SELECT id, title, description, author, image_mime, image_size,
           (image_data IS NOT NULL AND length(image_data) > 0) AS has_image,
           expires_at, created_at
    FROM student_posters
    WHERE expires_at > ?
    ORDER BY created_at DESC
  `;
  db.query(query, [gmt7Now], (err, results) => {
    if (err) return res.status(500).json({ message: 'Error fetching posters.' });
    const postersWithUrls = results.map((poster) => ({
      id: poster.id,
      title: poster.title,
      description: poster.description,
      author: poster.author,
      image_url: poster.has_image ? `${req.protocol}://${req.get('host')}/api/posters/${poster.id}/image` : null,
      expires_at: poster.expires_at,
      created_at: poster.created_at,
    }));
    res.json(postersWithUrls);
  });
});


router.post('/posters', verifyToken, async (req, res) => {
  const { title, description, author, duration, image, imageType } = req.body;
  const userId = req.user.id;
  if (!title || !author) return res.status(400).json({ message: 'Title and author are required.' });
  const durationDays = parseInt(duration) || 1;
  const now = new Date();
  const gmt7Now = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const expiresAt = new Date(gmt7Now.getTime() + durationDays * 24 * 60 * 60 * 1000);

  let imageBuffer = null;
  let imageMime = null;
  let imageSize = null;
  if (image && imageType) {
    if (!ALLOWED_IMAGE_TYPES.includes(imageType)) {
      return res.status(400).json({ message: 'Invalid image type. Only JPEG and PNG are allowed.' });
    }
    try {
      // image is expected to be base64 encoded
      const buffer = Buffer.from(image, 'base64');
      // Convert to JPEG for universal storage
      const jpegBuffer = await sharp(buffer).jpeg().toBuffer();
      imageBuffer = jpegBuffer;
      imageMime = 'image/jpeg';
      imageSize = jpegBuffer.length;
    } catch (e) {
      return res.status(400).json({ message: 'Failed to process image.' });
    }
  }

  const query = 'INSERT INTO student_posters (title, description, author, image_url, image_mime, image_size, image_data, expires_at, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
  db.query(query, [title, description, author, null, imageMime, imageSize, imageBuffer, expiresAt, userId], (err, result) => {
    if (err) return res.status(500).json({ message: 'Error creating poster.' });
    res.status(201).json({
      id: result.insertId,
      title,
      description,
      author,
      image_url: imageBuffer ? `${req.protocol}://${req.get('host')}/api/posters/${result.insertId}/image` : null,
      expires_at: expiresAt,
      created_at: new Date(now.getTime() + 7 * 60 * 60 * 1000)
    });
  });
});

// Update poster

router.put('/posters/:id', verifyToken, async (req, res) => {
  const posterId = req.params.id;
  const { title, description, author, duration, image, imageType } = req.body;

  if (!title || !author) {
    return res.status(400).json({ message: 'Title and author are required.' });
  }

  db.query('SELECT * FROM student_posters WHERE id = ?', [posterId], async (err, results) => {
    if (err) return res.status(500).json({ message: 'Error fetching poster.' });
    if (results.length === 0) return res.status(404).json({ message: 'Poster not found.' });

    const existing = results[0];
    const now = new Date();
    const gmt7Now = new Date(now.getTime() + 7 * 60 * 60 * 1000);
    const durationDays = parseInt(duration);
    const newExpiresAt = Number.isFinite(durationDays) && durationDays > 0
      ? new Date(gmt7Now.getTime() + durationDays * 24 * 60 * 60 * 1000)
      : new Date(existing.expires_at);

    let imageBuffer = null;
    let imageMime = null;
    let imageSize = null;
    let updateImage = false;
    if (image && imageType) {
      if (!ALLOWED_IMAGE_TYPES.includes(imageType)) {
        return res.status(400).json({ message: 'Invalid image type. Only JPEG and PNG are allowed.' });
      }
      try {
        const buffer = Buffer.from(image, 'base64');
        const jpegBuffer = await sharp(buffer).jpeg().toBuffer();
        imageBuffer = jpegBuffer;
        imageMime = 'image/jpeg';
        imageSize = jpegBuffer.length;
        updateImage = true;
      } catch (e) {
        return res.status(400).json({ message: 'Failed to process image.' });
      }
    }

    let updateSql, params;
    if (updateImage) {
      updateSql = `UPDATE student_posters SET title = ?, description = ?, author = ?, image_url = ?, image_mime = ?, image_size = ?, image_data = ?, expires_at = ? WHERE id = ?`;
      params = [title, (description || ''), author, null, imageMime, imageSize, imageBuffer, newExpiresAt, posterId];
    } else {
      updateSql = `UPDATE student_posters SET title = ?, description = ?, author = ?, expires_at = ? WHERE id = ?`;
      params = [title, (description || ''), author, newExpiresAt, posterId];
    }

    db.query(updateSql, params, (updateErr) => {
      if (updateErr) return res.status(500).json({ message: 'Error updating poster.' });
      return res.json({
        id: existing.id,
        title,
        description: description || '',
        author,
        image_url: (updateImage || existing.image_data) ? `${req.protocol}://${req.get('host')}/api/posters/${posterId}/image` : null,
        expires_at: newExpiresAt,
        created_at: existing.created_at,
      });
    });
  });
});


router.delete('/posters/:id', verifyToken, (req, res) => {
  const posterId = req.params.id;
  db.query('SELECT * FROM student_posters WHERE id = ?', [posterId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Error fetching poster.' });
    if (results.length === 0) return res.status(404).json({ message: 'Poster not found.' });
    db.query('DELETE FROM student_posters WHERE id = ?', [posterId], (err2) => {
      if (err2) return res.status(500).json({ message: 'Error deleting poster.' });
      res.json({ message: 'Poster deleted successfully.' });
    });
  });
});

// Serve poster image from DB
router.get('/posters/:id/image', (req, res) => {
  const posterId = req.params.id;
  db.query('SELECT image_data, image_mime FROM student_posters WHERE id = ?', [posterId], (err, results) => {
    if (err || results.length === 0 || !results[0].image_data) {
      return res.status(404).send('Image not found');
    }
    res.set('Content-Type', results[0].image_mime || 'image/jpeg');
    const imageData = results[0].image_data;
    res.send(Buffer.isBuffer(imageData) ? imageData : Buffer.from(imageData));
  });
});

module.exports = router;
