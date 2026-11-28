const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const { WIPE_DB } = require('../config/env');

async function initDatabase({ db }) {
  // Optionally wipe DB
  if (WIPE_DB === 'yes') {
    const tables = await db.queryAsync(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
    );
    if (tables.length > 0) {
      for (const row of tables) {
        await db.queryAsync(`DROP TABLE IF EXISTS "${row.name}"`);
      }
      console.log('Database wiped.');
    } else {
      console.log('No tables to wipe.');
    }
  }

  const queries = [
    `CREATE TABLE IF NOT EXISTS notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      startDate DATE NOT NULL,
      endDate DATE NOT NULL,
      target TEXT,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`,
    `CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      date DATE NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`,
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS quotes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class VARCHAR(255) NOT NULL,
      quote VARCHAR(255) NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`,
    `CREATE TABLE IF NOT EXISTS leaderboard (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class VARCHAR(255) NOT NULL UNIQUE,
      score INTEGER DEFAULT 0,
      lastSubmitted DATE
    );`,
    `CREATE TABLE IF NOT EXISTS newsletters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL,
      published DATE
    );`,
    `CREATE TABLE IF NOT EXISTS mailing_list (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      response_preference TEXT NOT NULL,
      google_refresh_token TEXT,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`,
    `CREATE TABLE IF NOT EXISTS hot_topic_class_votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id VARCHAR(255) NOT NULL,
      option_name VARCHAR(255) NOT NULL,
      vote_count INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      vote_date DATE NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, topic_id, vote_date, option_name),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );`,
    `CREATE TABLE IF NOT EXISTS deep_question_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id VARCHAR(255) NOT NULL,
      user_id INTEGER NOT NULL,
      comment TEXT NOT NULL,
      comment_date DATE NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );`,
    `CREATE TABLE IF NOT EXISTS student_posters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      author VARCHAR(100) NOT NULL,
      image_url VARCHAR(500),
      image_mime VARCHAR(100),
      image_size INTEGER,
      image_data BLOB,
      expires_at DATETIME NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      user_id INTEGER,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );`,
  ];

  for (const sql of queries) {
    await db.queryAsync(sql);
  }
  console.log('Tables checked/created.');

  // Seed users from users.json if present
  const usersPath = path.join(__dirname, '..', 'users.json');
  if (fs.existsSync(usersPath)) {
    const users = JSON.parse(fs.readFileSync(usersPath));
    for (const [username, password] of Object.entries(users)) {
      try {
        await db.queryAsync(
          'INSERT INTO users (name, password) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET password = excluded.password',
          [username, bcrypt.hashSync(password, 10)]
        );
        console.log(`User ${username} inserted/updated.`);
      } catch (err) {
        console.error(`Error inserting user ${username}:`, err.message);
      }
      try {
        await db.queryAsync(
          'INSERT OR IGNORE INTO leaderboard (class, score, lastSubmitted) VALUES (?, 0, NULL)',
          [username]
        );
      } catch (err) {
        console.error(`Error inserting class ${username} into leaderboard:`, err.message);
      }
    }
  }
}

module.exports = initDatabase;
