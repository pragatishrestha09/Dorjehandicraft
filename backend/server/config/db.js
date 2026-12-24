'use strict';

const mysql = require('mysql2/promise');

/**
 * MySQL connection pool.
 * Using a pool (not a single connection) for concurrent request handling.
 * All credentials come from environment variables — never hardcoded.
 */
const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  port:    parseInt(  process.env.DB_PORT     || '3306', 10),
  database:           process.env.DB_NAME     || 'dorjehandicraft',
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  timezone:           '+00:00',
  charset:            'utf8mb4',
});

/**
 * Test the connection at startup to catch misconfiguration early.
 * Non-fatal — the server will still start, but a warning is logged.
 */
async function testConnection() {
  try {
    const conn = await pool.getConnection();
    conn.release();
    console.log('[DB] MySQL connection pool established successfully.');
  } catch (err) {
    console.error('[DB] WARNING: Could not connect to MySQL.', err.message);
    console.error('[DB] Ensure MySQL is running and .env credentials are correct.');
  }
}

module.exports = { pool, testConnection };
