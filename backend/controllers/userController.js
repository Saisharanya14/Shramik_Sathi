/**
 * @file controllers/userController.js
 * @description Handles authenticated user profile retrieval, updates, public profile lookup, and account deletion.
 *
 * Architectural Role:
 * - Operates on `req.user` populated by `authMiddleware.protect`.
 * - Enforces field whitelisting on profile updates to prevent privilege escalation (e.g., changing `role`).
 * - Protects private PII (never exposes `password`, and restricts private fields on `GET /api/users/:id`).
 * - Handles cleanup/anonymization of related Job and Application documents upon account deletion.
 */

const mongoose = require('mongoose');
const User = require('../models/User');

// Explicit list of profile fields a user is allowed to edit via PUT /api/users/profile
const EDITABLE_PROFILE_FIELDS = [
  'fullName',
  'email',
  'dateOfBirth',
  'gender',
  'skills',
  'experience',
  'location',
  'village',
  'district',
  'state',
  'pincode',
  'profileImage',
];

/**
 * @desc    Retrieve the currently logged-in user's own profile
 * @route   GET /api/users/profile
 * @access  Private (Authenticated user)
 */
const getMyProfile = async (req, res, next) => {
  try {
    // Re-fetch fresh document (without password) from MongoDB
    const user = await User.findById(req.user._id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    return res.status(200).json({
      success: true,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update the currently logged-in user's own profile
 * @route   PUT /api/users/profile
 * @access  Private (Authenticated user)
 */
const updateMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    // Apply only whitelisted editable fields; ignores `role`, `password`, or `_id`
    for (const field of EDITABLE_PROFILE_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        const value = req.body[field];
        // Clear optional fields cleanly if explicitly sent as empty string
        if (value === '' && field !== 'fullName') {
          user[field] = undefined;
        } else {
          user[field] = value;
        }
      }
    }

    const updatedUser = await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser.toSafeObject(),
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
 * @desc    Retrieve permitted public profile information for a user by ID
 * @route   GET /api/users/:id
 * @access  Private (Authenticated users)
 */
const getPublicUserProfile = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format.',
      });
    }

    // Project ONLY permitted public fields; exclude password, email, phoneNumber, dateOfBirth
    const publicUser = await User.findById(id).select(
      'fullName role skills experience location village district state pincode profileImage createdAt'
    );

    if (!publicUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      user: publicUser,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete the authenticated user's account and clean up / anonymize related data
 * @route   DELETE /api/users/profile
 * @access  Private (Authenticated user)
 */
const deleteMyProfile = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    // Handle related Job / Application records if those models are registered (Phases 6 & 7)
    const Application = mongoose.models.Application;
    const Job = mongoose.models.Job;

    if (Application) {
      if (user.role === 'labour') {
        // Anonymize labourer reference on historical applications while preserving employer records
        await Application.updateMany(
          { labourer: userId },
          { $set: { labourer: null, isLabourerDeleted: true } }
        );
      } else if (user.role === 'employer') {
        // Anonymize employer reference on applications tied to their account
        await Application.updateMany(
          { employer: userId },
          { $set: { employer: null, isEmployerDeleted: true } }
        );
      }
    }

    if (Job && user.role === 'employer') {
      // Close open jobs posted by the deleted employer so labourers cannot apply to orphaned jobs
      await Job.updateMany(
        { employer: userId, jobStatus: 'open' },
        { $set: { jobStatus: 'closed' } }
      );
    }

    await User.deleteOne({ _id: userId });

    return res.status(200).json({
      success: true,
      message: 'User account deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  getPublicUserProfile,
  deleteMyProfile,
};
