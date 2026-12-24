'use strict';

/**
 * Auth middleware — protects admin routes.
 * Checks for an authenticated admin session.
 * On failure: API routes get 401 JSON, browser routes get redirect to /admin/login.
 */
function requireAdminAuth(req, res, next) {
  if (req.session && req.session.adminId) {
    return next();
  }

  // API requests expect JSON
  if (req.path.startsWith('/api/')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.',
    });
  }

  // Browser requests redirect to login
  return res.redirect('/admin/login.html');
}

module.exports = { requireAdminAuth };
