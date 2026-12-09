/**
 * @file routes/authRoutes.js
 * @description Defines authentication API endpoints and input validation rules.
 *
 * Request Flow:
 * Client Request -> Express Router -> express-validator rules -> validateRequest -> authController
 */

const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const { registerUser, loginUser } = require('../controllers/authController');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

/**
 * Rate limiter protecting authentication endpoints (/register and /login)
 * against brute-force and credential-stuffing attacks.
 * Returns HTTP 429 (Too Many Requests) once the threshold is exceeded.
 */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15-minute sliding window
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP. Please try again after 15 minutes.',
  },
});

// Validation rules for user registration
const registerValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),

  body('phoneNumber')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^\d{10}$/)
    .withMessage('Phone number must be a valid 10-digit number'),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),

  body('role')
    .notEmpty()
    .withMessage('Role is required')
    .isIn(['labour', 'employer'])
    .withMessage('Role must be either labour or employer'),

  body('email')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address'),

  body('dateOfBirth')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Date of birth must be a valid date (YYYY-MM-DD)'),

  body('gender')
    .optional({ values: 'falsy' })
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be male, female, or other'),

  body('skills')
    .optional()
    .isArray()
    .withMessage('Skills must be an array of strings'),

  body('pincode')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Pincode must be a valid 6-digit number'),

  body('profileImage')
    .optional({ values: 'falsy' })
    .trim()
    .isURL()
    .withMessage('Profile image must be a valid URL'),
];

// Validation rules for user login
const loginValidation = [
  body('phoneNumber')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^\d{10}$/)
    .withMessage('Phone number must be a valid 10-digit number'),

  body('password').notEmpty().withMessage('Password is required'),
];

/**
 * @route   POST /api/auth/register
 * @desc    Register a new labourer or employer account
 * @access  Public
 */
router.post('/register', authRateLimiter, registerValidation, validateRequest, registerUser);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and return JWT token + safe profile
 * @access  Public
 */
router.post('/login', authRateLimiter, loginValidation, validateRequest, loginUser);

module.exports = router;
