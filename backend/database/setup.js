'use strict';

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

async function setupDB() {
  console.log('Connecting to MySQL (without specific database)...');
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true // Important for running SQL files
  });

  const dbName = process.env.DB_NAME || 'dorjehandicraft';

  console.log(`Creating database ${dbName} if not exists...`);
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.query(`USE \`${dbName}\``);

  console.log('Running schema.sql...');
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  await conn.query(schemaSql);

  console.log('Running seeds.sql...');
  const seedPath = path.join(__dirname, 'seeds.sql');
  const seedSql = fs.readFileSync(seedPath, 'utf8');
  await conn.query(seedSql);

  console.log('Creating default admin user (admin / admin123)...');
  const hash = await bcrypt.hash('admin123', 10);
  await conn.query(
    `INSERT IGNORE INTO admin_users (username, email, password_hash) VALUES ('admin', 'admin@example.com', ?);`,
    [hash]
  );

  console.log('Database setup complete.');
  await conn.end();
}

setupDB().catch(err => {
  console.error('Database setup failed:', err);
  process.exit(1);
});
