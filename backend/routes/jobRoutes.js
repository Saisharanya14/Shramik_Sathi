/**
 * @file routes/jobRoutes.js
 * @description Job management API routes with JWT authentication, role checks, ownership checks, and input validation.
 *
 * Route Ordering Note:
 * - `/my-jobs` MUST be registered before `/:id`, otherwise Express interprets `"my-jobs"` as a dynamic `:id` value.
 */

const express = require('express');
const { body } = require('express-validator');
const Job = require('../models/Job');
const {
  createJob,
  getAllOpenJobs,
  getMyJobs,
  getJobById,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles, authorizeResourceOwner } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

// Validation rules for creating a job
const createJobValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ min: 3, max: 120 })
    .withMessage('Job title must be between 3 and 120 characters'),

  body('category')
    .trim()
    .notEmpty()
    .withMessage('Job category is required')
    .isLength({ max: 60 })
    .withMessage('Category cannot exceed 60 characters'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Job description is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Job description must be between 10 and 2000 characters'),

  body('requiredSkills')
    .optional()
    .isArray()
    .withMessage('Required skills must be an array of strings'),

  body('location')
    .trim()
    .notEmpty()
    .withMessage('Job location is required')
    .isLength({ max: 150 })
    .withMessage('Location cannot exceed 150 characters'),

  body('pincode')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Pincode must be a valid 6-digit number'),

  body('dailyWage')
    .notEmpty()
    .withMessage('Daily wage is required')
    .isFloat({ min: 1 })
    .withMessage('Daily wage must be a positive number'),

  body('numberOfWorkers')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Number of workers must be at least 1'),

  body('workDuration')
    .trim()
    .notEmpty()
    .withMessage('Work duration is required'),

  body('contactNumber')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^\d{10}$/)
    .withMessage('Contact number must be a valid 10-digit number'),
];

// Validation rules for updating a job (all fields optional, validated if provided)
const updateJobValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Job title must be between 3 and 120 characters'),

  body('category')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Job category cannot be empty'),

  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Job description must be between 10 and 2000 characters'),

  body('requiredSkills')
    .optional()
    .isArray()
    .withMessage('Required skills must be an array of strings'),

  body('pincode')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Pincode must be a valid 6-digit number'),

  body('dailyWage')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('Daily wage must be a positive number'),

  body('numberOfWorkers')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Number of workers must be at least 1'),

  body('contactNumber')
    .optional()
    .trim()
    .matches(/^\d{10}$/)
    .withMessage('Contact number must be a valid 10-digit number'),

  body('jobStatus')
    .optional()
    .isIn(['open', 'closed'])
    .withMessage('Job status must be either open or closed'),
];

/**
 * @route   GET /api/jobs/my-jobs
 * @desc    List jobs posted by the authenticated employer
 * @access  Private (Employer only)
 */
router.get('/my-jobs', protect, authorizeRoles('employer'), getMyJobs);

/**
 * @route   GET /api/jobs
 * @desc    List all open jobs with search, filtering, and pagination
 * @access  Public
 */
router.get('/', getAllOpenJobs);

/**
 * @route   POST /api/jobs
 * @desc    Create a new job posting
 * @access  Private (Employer only)
 */
router.post(
  '/',
  protect,
  authorizeRoles('employer'),
  createJobValidation,
  validateRequest,
  createJob
);

/**
 * @route   GET /api/jobs/:id
 * @desc    Get details of a single job posting
 * @access  Public
 */
router.get('/:id', getJobById);

/**
 * @route   PUT /api/jobs/:id
 * @desc    Update an existing job (owner employer only)
 * @access  Private (Employer owner)
 */
router.put(
  '/:id',
  protect,
  authorizeRoles('employer'),
  authorizeResourceOwner(Job, 'employer', 'id'),
  updateJobValidation,
  validateRequest,
  updateJob
);

/**
 * @route   DELETE /api/jobs/:id
 * @desc    Delete a job posting (owner employer only)
 * @access  Private (Employer owner)
 */
router.delete(
  '/:id',
  protect,
  authorizeRoles('employer'),
  authorizeResourceOwner(Job, 'employer', 'id'),
  deleteJob
);

module.exports = router;
