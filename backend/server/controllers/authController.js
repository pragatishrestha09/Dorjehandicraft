'use strict';

const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const { createError } = require('../middleware/errorHandler');

const BCRYPT_ROUNDS = 12;
const DUMMY_HASH = '$2b$12$invalidhashtopreventtimingattack0000000000000000000000';
const MAX_ATTEMPTS = 5;
const LOCK_WINDOW_MS = 15 * 60 * 1000;

// Simple in-memory rate limiter keyed by IP + email
const loginAttempts = new Map();

function getAttemptKey(req, email) {
  return `${req.ip || 'unknown'}:${String(email || '').toLowerCase()}`;
}

function isRateLimited(key) {
  const entry = loginAttempts.get(key);
  if (!entry) return false;
  if (Date.now() - entry.firstAttempt > LOCK_WINDOW_MS) {
    loginAttempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now - entry.firstAttempt > LOCK_WINDOW_MS) {
    loginAttempts.set(key, { count: 1, firstAttempt: now });
  } else {
    entry.count += 1;
  }
}

function regenerateSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = user.id;
      req.session.userName = user.name;
      req.session.userEmail = user.email;
      req.session.userRole = user.role || 'USER';
      resolve();
    });
  });
}

const authController = {
  /**
   * POST /api/auth/signup
   */
  async signup(req, res, next) {
    try {
      const { name, email, password } = req.body;

      const [existing] = await pool.query(
        'SELECT id FROM users WHERE email = ? LIMIT 1',
        [email]
      );

      if (existing.length > 0) {
        return next(createError('An account with this email already exists.', 409));
      }

      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      const [result] = await pool.query(
        'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
        [name, email, passwordHash]
      );

      const user = {
        id: result.insertId,
        name,
        email,
        role: 'USER',
      };

      await regenerateSession(req, user);

      res.status(201).json({
        success: true,
        message: 'Account created successfully.',
        user,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/auth/login
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const attemptKey = getAttemptKey(req, email);

      if (isRateLimited(attemptKey)) {
        return next(
          createError('Too many failed login attempts. Please try again in 15 minutes.', 429)
        );
      }

      const [rows] = await pool.query(
        'SELECT id, name, email, password_hash, role, status FROM users WHERE email = ? LIMIT 1',
        [email]
      );

      const user = rows[0];
      if (!user) {
        await bcrypt.compare(password, DUMMY_HASH);
        recordFailure(attemptKey);
        return next(createError('Invalid email or password.', 401));
      }

      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        recordFailure(attemptKey);
        return next(createError('Invalid email or password.', 401));
      }

      if (user.status !== 'ACTIVE') {
        return next(createError('This account has been disabled.', 403));
      }

      loginAttempts.delete(attemptKey);
      await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);

      const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
      await regenerateSession(req, safeUser);

      res.json({
        success: true,
        message: 'Login successful.',
        user: safeUser,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/auth/logout
   */
  async logout(req, res, next) {
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie('connect.sid');
      res.json({ success: true, message: 'Logged out.' });
    });
  },

  /**
   * GET /api/auth/me
   */
  async me(req, res) {
    if (!req.session?.userId) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }
    res.json({
      success: true,
      user: {
        id: req.session.userId,
        name: req.session.userName,
        email: req.session.userEmail,
        role: req.session.userRole || 'USER',
      },
    });
  },
};

module.exports = authController;
