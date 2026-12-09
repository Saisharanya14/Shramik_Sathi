/**
 * @file controllers/applicationController.js
 * @description Handles job application submission, tracking, and employer status updates.
 *
 * Architectural Role:
 * - Enforces role-specific operations (`labour` applies & views own applications;
 *   `employer` views received applications & accepts/rejects for owned jobs only).
 * - Checks job existence and open status before creating an application.
 * - Prevents duplicate applications via application-level check + MongoDB unique index.
 */

const mongoose = require('mongoose');
const Application = require('../models/Application');
const Job = require('../models/Job');

/**
 * @desc    Apply for an open job posting
 * @route   POST /api/applications/:jobId
 * @access  Private (Labourer only)
 */
const applyForJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { note } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID format.',
      });
    }

    // 1. Verify the target job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    // 2. Ensure the job is still open
    if (job.jobStatus !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'This job is closed and is no longer accepting applications.',
      });
    }

    // 3. Prevent duplicate application by the same labourer
    const existingApplication = await Application.findOne({
      job: job._id,
      labourer: req.user._id,
    });
    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this job.',
      });
    }

    // 4. Create the application linking job, authenticated labourer, and job's employer
    const applicationPayload = {
      job: job._id,
      labourer: req.user._id,
      employer: job.employer,
      applicationStatus: 'pending',
    };
    if (note && String(note).trim()) {
      applicationPayload.note = String(note).trim();
    }

    const application = await Application.create(applicationPayload);
    await application.populate([
      { path: 'job', select: 'title category location dailyWage workDuration jobStatus' },
      { path: 'employer', select: 'fullName location district state' },
    ]);

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      application,
    });
  } catch (error) {
    // Handle MongoDB unique index race condition
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this job.',
      });
    }
    return next(error);
  }
};

/**
 * @desc    Get all applications submitted by the logged-in labourer
 * @route   GET /api/applications/my-applications
 * @access  Private (Labourer only)
 */
const getMyApplications = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { labourer: req.user._id };

    if (status && ['pending', 'accepted', 'rejected'].includes(status)) {
      query.applicationStatus = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate(
          'job',
          'title category location village district pincode dailyWage workDuration jobStatus contactNumber'
        )
        .populate('employer', 'fullName location district state')
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Application.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      count: applications.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      applications,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get applications received for jobs owned by the logged-in employer
 * @route   GET /api/applications/received
 * @access  Private (Employer only)
 */
const getReceivedApplications = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, jobId, status } = req.query;
    const query = { employer: req.user._id };

    if (jobId) {
      if (!mongoose.Types.ObjectId.isValid(jobId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid job ID filter.',
        });
      }
      query.job = jobId;
    }

    if (status && ['pending', 'accepted', 'rejected'].includes(status)) {
      query.applicationStatus = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('job', 'title category location dailyWage jobStatus')
        .populate(
          'labourer',
          'fullName phoneNumber skills experience location village district state pincode profileImage'
        )
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Application.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      count: applications.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      applications,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Accept or reject an application for a job owned by the employer
 * @route   PUT /api/applications/:id/status
 * @access  Private (Employer owner only)
 */
const updateApplicationStatus = async (req, res, next) => {
  try {
    // `req.resource` is loaded and ownership-verified by `authorizeResourceOwner`
    const application = req.resource;
    const { applicationStatus } = req.body;

    application.applicationStatus = applicationStatus;
    const updatedApplication = await application.save();

    await updatedApplication.populate([
      { path: 'job', select: 'title category location dailyWage jobStatus' },
      { path: 'labourer', select: 'fullName phoneNumber skills location district' },
    ]);

    return res.status(200).json({
      success: true,
      message: `Application ${applicationStatus} successfully.`,
      application: updatedApplication,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getReceivedApplications,
  updateApplicationStatus,
};
