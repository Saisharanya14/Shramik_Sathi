/**
 * @file middleware/authMiddleware.js
 * @description Custom JWT authentication middleware (`protect`).
 *
 * Architectural Role:
 * - Intercepts requests to protected API routes BEFORE controllers execute.
 * - Extracts the Bearer JWT from the `Authorization` HTTP header.
 * - Verifies the token signature and expiration using `process.env.JWT_SECRET`.
 * - Loads the corresponding user from MongoDB (never trusting user IDs or roles sent in req.body).
 * - Attaches the authenticated user document (without password hash) to `req.user`.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protects private routes by requiring a valid Bearer JWT in the Authorization header.
 *
 * @async
 * @function protect
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // 1. Check that Authorization header exists and follows the `Bearer <token>` format
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No authorization token provided.',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token || token === 'null' || token === 'undefined') {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid authorization header format.',
      });
    }

    // 2. Verify JWT signature and expiration using server-side secret
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured in environment variables.');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Look up the user in MongoDB to verify the account still exists and fetch current role
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. User belonging to this token no longer exists.',
      });
    }

    // 4. Attach verified user identity to req.user for downstream middleware & controllers
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Your session token has expired. Please log in again.',
      });
    }

    if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
    }

    return next(error);
  }
};

module.exports = { protect };
