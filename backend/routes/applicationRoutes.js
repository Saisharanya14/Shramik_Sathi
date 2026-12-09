/**
 * @file routes/applicationRoutes.js
 * @description Job application routes with JWT protection, role checks, ownership checks, and validation.
 */

const express = require('express');
const { body } = require('express-validator');
const Application = require('../models/Application');
const {
  applyForJob,
  getMyApplications,
  getReceivedApplications,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles, authorizeResourceOwner } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

// Validation for optional note when applying to a job
const applyValidation = [
  body('note')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Application note cannot exceed 500 characters'),
];

// Validation for employer updating application status
const updateStatusValidation = [
  body('applicationStatus')
    .notEmpty()
    .withMessage('Application status is required')
    .isIn(['accepted', 'rejected'])
    .withMessage('Application status must be either accepted or rejected'),
];

// All application routes require authentication
router.use(protect);

/**
 * @route   GET /api/applications/my-applications
 * @desc    View applications submitted by the authenticated labourer
 * @access  Private (Labourer only)
 */
router.get('/my-applications', authorizeRoles('labour'), getMyApplications);

/**
 * @route   GET /api/applications/received
 * @desc    View applications received for the authenticated employer's jobs
 * @access  Private (Employer only)
 */
router.get('/received', authorizeRoles('employer'), getReceivedApplications);

/**
 * @route   POST /api/applications/:jobId
 * @desc    Apply for an open job
 * @access  Private (Labourer only)
 */
router.post(
  '/:jobId',
  authorizeRoles('labour'),
  applyValidation,
  validateRequest,
  applyForJob
);

/**
 * @route   PUT /api/applications/:id/status
 * @desc    Accept or reject an application for an owned job
 * @access  Private (Employer owner only)
 */
router.put(
  '/:id/status',
  authorizeRoles('employer'),
  authorizeResourceOwner(Application, 'employer', 'id'),
  updateStatusValidation,
  validateRequest,
  updateApplicationStatus
);

module.exports = router;
