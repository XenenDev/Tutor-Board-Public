const { createClient } = require('@libsql/client');
const { TURSO_DATABASE_URL, TURSO_AUTH_TOKEN } = require('./env');

if (!TURSO_DATABASE_URL) {
  throw new Error('TURSO_DATABASE_URL is not set');
}

const client = createClient({
  url: TURSO_DATABASE_URL,
  authToken: TURSO_AUTH_TOKEN,
});

console.log('Turso/libsql client created.');

// Track active interactive transaction
let currentTransaction = null;

// Normalize a libsql ResultSet into a plain JS array that also carries
// insertId and affectedRows so existing route code works without changes.
function toRows(result) {
  const rows = result.rows.map((row) => {
    const obj = {};
    for (const col of result.columns) {
      const val = row[col];
      // libsql returns BLOBs as Uint8Array – keep as-is (convert at use site)
      obj[col] = val;
    }
    return obj;
  });
  rows.insertId = result.lastInsertRowid !== undefined ? Number(result.lastInsertRowid) : 0;
  rows.affectedRows = result.rowsAffected || 0;
  return rows;
}

// Convert Node.js Buffers in the args array to Uint8Array for libsql
function safeArgs(args) {
  if (!args || args.length === 0) return [];
  return args.map((a) => (Buffer.isBuffer(a) ? new Uint8Array(a) : a));
}

async function executeQuery(sql, args) {
  const opts = { sql, args: safeArgs(args) };
  const result = currentTransaction
    ? await currentTransaction.execute(opts)
    : await client.execute(opts);
  return toRows(result);
}

const db = {
  // ── Async promise-based methods ───────────────────────────────────────────

  queryAsync: (sql, args) => executeQuery(sql, args),

  executeAsync: (sql, args) => executeQuery(sql, args),

  // ── Callback-based methods (for backward compatibility) ───────────────────

  query: (sql, args, callback) => {
    if (typeof args === 'function') {
      callback = args;
      args = [];
    }
    executeQuery(sql, args).then((rows) => callback(null, rows)).catch((err) => callback(err));
  },

  execute: (sql, args, callback) => {
    if (typeof args === 'function') {
      callback = args;
      args = [];
    }
    executeQuery(sql, args).then((rows) => callback(null, rows)).catch((err) => callback(err));
  },

  // ── Transaction methods ───────────────────────────────────────────────────

  beginTransactionAsync: async () => {
    if (currentTransaction) throw new Error('Transaction already in progress');
    currentTransaction = await client.transaction('write');
  },

  commitAsync: async () => {
    if (!currentTransaction) throw new Error('No transaction in progress');
    await currentTransaction.commit();
    currentTransaction = null;
  },

  rollbackAsync: async () => {
    if (!currentTransaction) throw new Error('No transaction in progress');
    await currentTransaction.rollback();
    currentTransaction = null;
  },

  beginTransaction: (callback) => {
    db.beginTransactionAsync().then(() => callback()).catch(callback);
  },

  commit: (callback) => {
    db.commitAsync().then(() => callback()).catch(callback);
  },

  rollback: (callback) => {
    db.rollbackAsync().then(() => callback()).catch(callback);
  },

  connect: (callback) => { if (callback) callback(); },
};

module.exports = { db };