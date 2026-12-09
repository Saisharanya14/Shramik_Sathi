/**
 * @file utils/generateToken.js
 * @description Generates signed JSON Web Tokens (JWT) for authenticated users.
 *
 * Architectural Role:
 * - Centralizes JWT creation so token payload and signing options stay consistent.
 * - Reads `JWT_SECRET` and `JWT_EXPIRES_IN` strictly from environment variables.
 * - Embeds only non-sensitive identity metadata (`id` and `role`) inside the payload.
 */

const jwt = require('jsonwebtoken');

/**
 * Signs and returns a JWT token for an authenticated user.
 *
 * @param {string} userId - MongoDB ObjectId of the user.
 * @param {string} role - User role ('labour' or 'employer').
 * @returns {string} Signed JWT string.
 * @throws {Error} Throws if `JWT_SECRET` is not configured in environment variables.
 */
const generateToken = (userId, role) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not configured in environment variables.');
  }

  return jwt.sign(
    {
      id: userId,
      role,
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

module.exports = generateToken;
