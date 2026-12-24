'use strict';

require('dotenv').config();

const app                 = require('./app');
const { testConnection }  = require('./config/db');

const PORT = parseInt(process.env.PORT || '3000', 10);

async function start() {
  // Test DB connection (non-fatal warning if unavailable)
  await testConnection();

  app.listen(PORT, () => {
    console.log('');
    console.log('  ╔═══════════════════════════════════════════════╗');
    console.log('  ║        Himalayan Sacred Arts                  ║');
    console.log('  ║        Dorjehandicraft — Server               ║');
    console.log(`  ║        Running on http://localhost:${PORT}        ║`);
    console.log(`  ║        Environment: ${(process.env.NODE_ENV || 'development').padEnd(26)}║`);
    console.log('  ╚═══════════════════════════════════════════════╝');
    console.log('');
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
