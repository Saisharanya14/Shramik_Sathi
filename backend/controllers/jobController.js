/**
 * @file controllers/jobController.js
 * @description Handles CRUD operations, search, filtering, and pagination for Job postings.
 *
 * Architectural Role:
 * - Works with `authMiddleware.protect` and `roleMiddleware` (`authorizeRoles`, `authorizeResourceOwner`).
 * - Always derives `employer` from `req.user._id` rather than trusting client-supplied IDs.
 * - Supports safe regex search, multi-criteria filtering (category, location, pincode, wage), and pagination.
 */

const mongoose = require('mongoose');
const Job = require('../models/Job');

// Fields an employer is allowed to set/update on a Job
const EDITABLE_JOB_FIELDS = [
  'title',
  'category',
  'description',
  'requiredSkills',
  'location',
  'village',
  'district',
  'pincode',
  'dailyWage',
  'numberOfWorkers',
  'workDuration',
  'contactNumber',
  'jobStatus',
];

/**
 * Escapes special RegExp characters in user-provided search strings.
 *
 * @param {string} str
 * @returns {string}
 */
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @desc    Create a new job posting
 * @route   POST /api/jobs
 * @access  Private (Employer only)
 */
const createJob = async (req, res, next) => {
  try {
    const {
      title,
      category,
      description,
      requiredSkills,
      location,
      village,
      district,
      pincode,
      dailyWage,
      numberOfWorkers,
      workDuration,
      contactNumber,
    } = req.body;

    const jobPayload = {
      title,
      category,
      description,
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [],
      // Set employer strictly from the verified JWT user, never from req.body
      employer: req.user._id,
      location,
      dailyWage,
      numberOfWorkers: numberOfWorkers || 1,
      workDuration,
      contactNumber: contactNumber || req.user.phoneNumber,
    };

    if (village) jobPayload.village = village;
    if (district) jobPayload.district = district;
    if (pincode) jobPayload.pincode = pincode;

    const job = await Job.create(jobPayload);
    await job.populate('employer', 'fullName location village district state');

    return res.status(201).json({
      success: true,
      message: 'Job posted successfully.',
      job,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(422).json({
        success: false,
        message: messages[0] || 'Validation failed.',
        errors: messages,
      });
    }
    return next(error);
  }
};

/**
 * @desc    Get all open jobs with optional filters (category, location, pincode, wage, search) & pagination
 * @route   GET /api/jobs
 * @access  Public
 */
const getAllOpenJobs = async (req, res, next) => {
  try {
    const {
      category,
      location,
      pincode,
      minWage,
      maxWage,
      wage,
      search,
      page = 1,
      limit = 10,
    } = req.query;

    // Base query shows only open jobs
    const query = { jobStatus: 'open' };

    if (category && category.trim()) {
      query.category = { $regex: escapeRegex(category.trim()), $options: 'i' };
    }

    if (location && location.trim()) {
      const locRegex = { $regex: escapeRegex(location.trim()), $options: 'i' };
      query.$or = [{ location: locRegex }, { village: locRegex }, { district: locRegex }];
    }

    if (pincode && pincode.trim()) {
      query.pincode = pincode.trim();
    }

    // Support `minWage` / `wage` (minimum daily wage) and optional `maxWage`
    const wageFilter = {};
    const parsedMinWage = Number(minWage || wage);
    const parsedMaxWage = Number(maxWage);
    if (!Number.isNaN(parsedMinWage) && parsedMinWage > 0) {
      wageFilter.$gte = parsedMinWage;
    }
    if (!Number.isNaN(parsedMaxWage) && parsedMaxWage > 0) {
      wageFilter.$lte = parsedMaxWage;
    }
    if (Object.keys(wageFilter).length > 0) {
      query.dailyWage = wageFilter;
    }

    // Search by job title, description, or required skills
    if (search && search.trim()) {
      const searchRegex = { $regex: escapeRegex(search.trim()), $options: 'i' };
      const searchConditions = [
        { title: searchRegex },
        { description: searchRegex },
        { requiredSkills: searchRegex },
      ];

      if (query.$or) {
        // Combine location $or and search $or safely via $and
        query.$and = [{ $or: query.$or }, { $or: searchConditions }];
        delete query.$or;
      } else {
        query.$or = searchConditions;
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('employer', 'fullName location village district state')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Job.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      jobs,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get jobs posted by the currently authenticated employer
 * @route   GET /api/jobs/my-jobs
 * @access  Private (Employer only)
 */
const getMyJobs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { employer: req.user._id };

    if (status && ['open', 'closed'].includes(status)) {
      query.jobStatus = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Job.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      jobs,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single job details by ID
 * @route   GET /api/jobs/:id
 * @access  Public
 */
const getJobById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID format.',
      });
    }

    const job = await Job.findById(id).populate(
      'employer',
      'fullName location village district state'
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update a job posting (only by the employer who created it)
 * @route   PUT /api/jobs/:id
 * @access  Private (Job owner / Employer only)
 */
const updateJob = async (req, res, next) => {
  try {
    // `req.resource` is loaded and ownership-verified by `authorizeResourceOwner`
    const job = req.resource;

    for (const field of EDITABLE_JOB_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        const value = req.body[field];
        if (value === '' && !['title', 'category', 'description', 'location', 'workDuration', 'contactNumber'].includes(field)) {
          job[field] = undefined;
        } else {
          job[field] = value;
        }
      }
    }

    const updatedJob = await job.save();
    await updatedJob.populate('employer', 'fullName location village district state');

    return res.status(200).json({
      success: true,
      message: 'Job updated successfully.',
      job: updatedJob,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(422).json({
        success: false,
        message: messages[0] || 'Validation failed.',
        errors: messages,
      });
    }
    return next(error);
  }
};

/**
 * @desc    Delete a job posting (only by the employer who created it)
 * @route   DELETE /api/jobs/:id
 * @access  Private (Job owner / Employer only)
 */
const deleteJob = async (req, res, next) => {
  try {
    const job = req.resource;

    // Remove related applications when a job is deleted (Phase 7 Application model compatibility)
    const Application = mongoose.models.Application;
    if (Application) {
      await Application.deleteMany({ job: job._id });
    }

    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Job deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createJob,
  getAllOpenJobs,
  getMyJobs,
  getJobById,
  updateJob,
  deleteJob,
};
