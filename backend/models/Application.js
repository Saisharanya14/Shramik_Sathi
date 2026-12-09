/**
 * @file models/Application.js
 * @description Mongoose schema and model for job applications submitted by labourers.
 *
 * Architectural Role:
 * - Links a `Job`, a `labourer` (User), and the `employer` (User) who owns the job.
 * - Tracks `applicationStatus` ('pending', 'accepted', 'rejected') and `appliedAt`.
 * - Enforces a partial compound unique index on `{ job, labourer }` so a labourer
 *   cannot apply to the same job more than once (while still allowing anonymized
 *   records with `labourer: null` when a user deletes their account).
 */

const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference is required'],
    },
    labourer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    applicationStatus: {
      type: String,
      enum: {
        values: ['pending', 'accepted', 'rejected'],
        message: 'Application status must be pending, accepted, or rejected',
      },
      default: 'pending',
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Application note cannot exceed 500 characters'],
    },
    isLabourerDeleted: {
      type: Boolean,
      default: false,
    },
    isEmployerDeleted: {
      type: Boolean,
      default: false,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Prevent the same active labourer from applying to the same job multiple times
applicationSchema.index(
  { job: 1, labourer: 1 },
  {
    unique: true,
    partialFilterExpression: { labourer: { $type: 'objectId' } },
  }
);

// Query indexes for labourer and employer dashboards
applicationSchema.index({ labourer: 1, appliedAt: -1 });
applicationSchema.index({ employer: 1, appliedAt: -1 });

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;
