/**
 * Admin account setup script.
 * Run once after setting up the database:
 *   node server/utils/createAdmin.js
 *
 * Prompts for credentials and creates/updates the admin user
 * with a properly bcrypt-hashed password.
 */
'use strict';

require('dotenv').config();

const readline = require('readline');
const bcrypt   = require('bcrypt');
const { pool } = require('../config/db');

const rl = readline.createInterface({
  input:  process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise(resolve => rl.question(question, resolve));
}

async function main() {
  console.log('\n  Himalayan Sacred Arts — Admin Setup\n');

  const username = await ask('  Admin username [admin]: ') || 'admin';
  const email    = await ask('  Admin email: ');
  const password = await ask('  Admin password (min 8 chars): ');

  if (!email || !password || password.length < 8) {
    console.error('\n  Error: Valid email and password (8+ chars) are required.');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 12);

  // Upsert — create or update
  await pool.query(
    `INSERT INTO admin_users (username, email, password_hash)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE email = VALUES(email), password_hash = VALUES(password_hash)`,
    [username, email, hash]
  );

  console.log(`\n  ✓ Admin user "${username}" created/updated successfully.`);
  console.log('    You can now log in at /admin/login.html\n');

  rl.close();
  process.exit(0);
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
