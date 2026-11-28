const port = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET;
const FRONTEND_URL = process.env.FRONTEND_URL;
const TURSO_DATABASE_URL = process.env.TURSO_DATABASE_URL;
const TURSO_AUTH_TOKEN = process.env.TURSO_AUTH_TOKEN;
const WIPE_DB = process.env.WIPE_DB === 'yes' ? 'yes' : 'no';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const AI_MODEL = process.env.AI_MODEL;

module.exports = {
  port,
  JWT_SECRET,
  FRONTEND_URL,
  TURSO_DATABASE_URL,
  TURSO_AUTH_TOKEN,
  WIPE_DB,
  OPENAI_API_KEY,
  AI_MODEL,
};
