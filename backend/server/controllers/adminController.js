'use strict';

const bcrypt         = require('bcrypt');
const { pool }       = require('../config/db');
const { createError } = require('../middleware/errorHandler');

const adminController = {

  /**
   * POST /api/admin/login
   * Authenticates admin and creates a session.
   */
  async login(req, res, next) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return next(createError('Username and password are required.', 400));
      }

      // Fetch admin user
      const [rows] = await pool.query(
        'SELECT * FROM admin_users WHERE username = ? OR email = ? LIMIT 1',
        [username, username]
      );

      const admin = rows[0];

      if (!admin) {
        // Use identical timing to prevent user enumeration
        await bcrypt.compare(password, '$2b$10$invalidhashtopreventtimingattack000000000000000');
        return next(createError('Invalid credentials.', 401));
      }

      const passwordMatch = await bcrypt.compare(password, admin.password_hash);

      if (!passwordMatch) {
        return next(createError('Invalid credentials.', 401));
      }

      // Update last login
      await pool.query(
        'UPDATE admin_users SET last_login = NOW() WHERE id = ?',
        [admin.id]
      );

      // Create session
      req.session.adminId       = admin.id;
      req.session.adminUsername = admin.username;

      res.json({
        success: true,
        message: 'Login successful.',
        admin: {
          id:       admin.id,
          username: admin.username,
          email:    admin.email,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/admin/logout
   * Destroys the admin session.
   */
  async logout(req, res, next) {
    req.session.destroy((err) => {
      if (err) return next(err);
      res.json({ success: true, message: 'Logged out.' });
    });
  },

  /**
   * GET /api/admin/me
   * Returns current admin info if authenticated.
   */
  async me(req, res) {
    res.json({
      success: true,
      admin: {
        id:       req.session.adminId,
        username: req.session.adminUsername,
      },
    });
  },

};

module.exports = adminController;
