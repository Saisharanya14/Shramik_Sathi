/**
 * @file middleware/errorMiddleware.js
 * @description Centralized 404 Not Found and Express Error Handling middleware.
 *
 * Architectural Role:
 * - `notFound`: Catches requests that did not match any defined route and responds with HTTP 404.
 * - `errorHandler`: Express 4-argument `(err, req, res, next)` error handler registered last in `server.js`.
 * - Normalizes Mongoose errors (`CastError`, `ValidationError`, duplicate key `11000`),
 *   malformed JSON syntax errors, and JWT errors into consistent JSON responses with accurate HTTP codes.
 * - Hides stack traces and internal error messages in production (`NODE_ENV !== 'development'`).
 */

/**
 * Handles requests to undefined endpoints with HTTP 404.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Centralized error-handling middleware.
 * Must keep the 4-parameter signature `(err, req, res, next)` so Express recognizes it as an error handler.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const isDev = process.env.NODE_ENV === 'development';

  let statusCode = err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || 'Internal server error.';
  let errors;

  // 1. Malformed JSON request body (e.g., broken syntax in Postman body)
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload in request body.';
  }

  // 2. Mongoose invalid ObjectId CastError
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'resource'} ID format.`;
  }

  // 3. Mongoose schema ValidationError
  if (err.name === 'ValidationError') {
    statusCode = 422;
    errors = Object.values(err.errors).map((e) => e.message);
    message = errors[0] || 'Validation failed.';
  }

  // 4. MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = err.keyValue ? Object.keys(err.keyValue)[0] : 'field';
    message = `Duplicate value provided for ${duplicateField}.`;
  }

  // 5. JWT verification errors
  if (err.name === 'JsonWebTokenError' || err.name === 'NotBeforeError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session token has expired. Please log in again.';
  }

  // Never leak internal server error messages in production 500 responses
  if (statusCode === 500 && !isDev) {
    message = 'Internal server error.';
  }

  const responseBody = {
    success: false,
    message,
  };

  if (errors) {
    responseBody.errors = errors;
  }

  // Only include stack trace during local development
  if (isDev && err.stack) {
    responseBody.stack = err.stack;
  }

  return res.status(statusCode).json(responseBody);
};

module.exports = {
  notFound,
  errorHandler,
};
