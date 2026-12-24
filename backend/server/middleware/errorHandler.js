'use strict';

/**
 * Centralised error handler middleware.
 * Must be registered LAST in the Express middleware chain.
 * Catches errors passed via next(err).
 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const isDev = process.env.NODE_ENV === 'development';

  // Log error server-side
  console.error('[Error]', err.message);
  if (isDev) console.error(err.stack);

  const statusCode = err.statusCode || err.status || 500;
  const message    = err.message || 'Internal server error.';

  // API errors — return JSON
  if (req.path.startsWith('/api/') || req.headers.accept?.includes('application/json')) {
    return res.status(statusCode).json({
      success: false,
      message: isDev ? message : (statusCode < 500 ? message : 'Internal server error.'),
      ...(isDev && { stack: err.stack }),
    });
  }

  // Browser errors — simple text response
  res.status(statusCode).send(isDev ? `<pre>${err.stack}</pre>` : 'Something went wrong. Please try again.');
}

/**
 * Helper to create structured HTTP errors.
 * @param {string} message
 * @param {number} statusCode
 * @returns {Error}
 */
function createError(message, statusCode = 500) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

module.exports = { errorHandler, createError };
