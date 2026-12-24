'use strict';

const path    = require('path');
const express = require('express');
const session = require('express-session');
const helmet  = require('helmet');
const cors    = require('cors');
const morgan  = require('morgan');

const productRoutes  = require('./routes/products');
const enquiryRoutes  = require('./routes/enquiries');
const adminRoutes    = require('./routes/admin');
const authRoutes     = require('./routes/auth');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// ============================================================
// Security middleware
// ============================================================

app.use(helmet({
  // Allow loading Google Fonts and our own static assets
  contentSecurityPolicy: {
    directives: {
      defaultSrc:  ["'self'"],
      scriptSrc:   ["'self'", "'unsafe-inline'"],
      styleSrc:    ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc:     ["'self'", 'https://fonts.gstatic.com'],
      imgSrc:      ["'self'", 'data:'],
      connectSrc:  ["'self'"],
    },
  },
}));

// CORS — in production, restrict to your actual domain
const allowedOrigins = process.env.NODE_ENV === 'production'
  ? (process.env.ALLOWED_ORIGINS || '').split(',').map(o => o.trim()).filter(Boolean)
  : ['http://localhost:3000', 'http://127.0.0.1:3000'];

app.use(cors({
  origin:      allowedOrigins,
  credentials: true,
}));

// ============================================================
// Request parsing
// ============================================================

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// ============================================================
// HTTP request logging
// ============================================================

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ============================================================
// Session configuration (admin auth)
// ============================================================

app.use(session({
  secret:            process.env.SESSION_SECRET || 'change-this-in-production',
  resave:            false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge:   8 * 60 * 60 * 1000, // 8 hours
  },
}));

// ============================================================
// Serve static frontend files
// ============================================================

app.use(express.static(path.join(__dirname, '..', 'public')));

// ============================================================
// API routes
// ============================================================

app.use('/api/products', productRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);

// ============================================================
// SPA fallback — serve index.html for unknown routes
// (keeps direct URL navigation working)
// ============================================================

app.use((req, res, next) => {
  // Only serve index.html for GET requests
  if (req.method !== 'GET') {
    return next();
  }
  // API 404
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'API endpoint not found.' });
  }
  // Frontend routes — serve the appropriate HTML or 404
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// ============================================================
// Centralised error handler (must be last)
// ============================================================

app.use(errorHandler);

module.exports = app;
