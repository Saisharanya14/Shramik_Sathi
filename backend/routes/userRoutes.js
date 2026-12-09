/**
 * @file routes/userRoutes.js
 * @description Protected user profile management routes.
 *
 * Architectural Role:
 * - All routes require authentication via `protect` (`authMiddleware.js`).
 * - `/profile` is declared BEFORE `/:id` so Express does not match the literal
 *   word "profile" as a dynamic `:id` parameter.
 */

const express = require('express');
const { body } = require('express-validator');
const {
  getMyProfile,
  updateMyProfile,
  getPublicUserProfile,
  deleteMyProfile,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

// Validation rules for profile updates
const updateProfileValidation = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),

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

  body('experience')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 200 })
    .withMessage('Experience cannot exceed 200 characters'),

  body('location')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 150 })
    .withMessage('Location cannot exceed 150 characters'),

  body('village')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Village cannot exceed 100 characters'),

  body('district')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('District cannot exceed 100 characters'),

  body('state')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('State cannot exceed 100 characters'),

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

// All user routes require a valid JWT
router.use(protect);

/**
 * @route   GET /api/users/profile
 * @desc    Get authenticated user's profile
 * @access  Private
 */
router.get('/profile', getMyProfile);

/**
 * @route   PUT /api/users/profile
 * @desc    Update authenticated user's profile
 * @access  Private
 */
router.put('/profile', updateProfileValidation, validateRequest, updateMyProfile);

/**
 * @route   DELETE /api/users/profile
 * @desc    Delete authenticated user's account
 * @access  Private
 */
router.delete('/profile', deleteMyProfile);

/**
 * @route   GET /api/users/:id
 * @desc    Get permitted public profile of a user by ID
 * @access  Private
 */
router.get('/:id', getPublicUserProfile);

module.exports = router;
