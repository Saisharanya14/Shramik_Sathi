/**
 * @file models/Job.js
 * @description Mongoose schema and model for daily-wage job postings in Shramik Saathi.
 *
 * Architectural Role:
 * - Represents jobs posted by employers (contractors, farmers, rice mills, water plants, shops, etc.).
 * - References the `User` model via `employer` (ObjectId) for ownership and population.
 * - Defines indexes on status, employer, category, pincode, and wage for fast search/filtering.
 */

const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: [3, 'Job title must be at least 3 characters'],
      maxlength: [120, 'Job title cannot exceed 120 characters'],
    },
    category: {
      type: String,
      required: [true, 'Job category is required'],
      trim: true,
      maxlength: [60, 'Category cannot exceed 60 characters'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      minlength: [10, 'Job description must be at least 10 characters'],
      maxlength: [2000, 'Job description cannot exceed 2000 characters'],
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Employer reference is required'],
    },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
      maxlength: [150, 'Location cannot exceed 150 characters'],
    },
    village: {
      type: String,
      trim: true,
      maxlength: [100, 'Village cannot exceed 100 characters'],
    },
    district: {
      type: String,
      trim: true,
      maxlength: [100, 'District cannot exceed 100 characters'],
    },
    pincode: {
      type: String,
      trim: true,
      match: [/^\d{6}$/, 'Pincode must be a valid 6-digit number'],
    },
    dailyWage: {
      type: Number,
      required: [true, 'Daily wage is required'],
      min: [1, 'Daily wage must be greater than 0'],
    },
    numberOfWorkers: {
      type: Number,
      required: [true, 'Number of workers required is mandatory'],
      min: [1, 'Number of workers must be at least 1'],
      default: 1,
    },
    workDuration: {
      type: String,
      required: [true, 'Work duration is required'],
      trim: true,
      maxlength: [100, 'Work duration cannot exceed 100 characters'],
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true,
      match: [/^\d{10}$/, 'Contact number must be a valid 10-digit number'],
    },
    jobStatus: {
      type: String,
      enum: {
        values: ['open', 'closed'],
        message: 'Job status must be either open or closed',
      },
      default: 'open',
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

// Compound indexes for common listing, owner, and filter queries
jobSchema.index({ jobStatus: 1, createdAt: -1 });
jobSchema.index({ employer: 1, createdAt: -1 });
jobSchema.index({ category: 1, pincode: 1, dailyWage: 1 });

const Job = mongoose.model('Job', jobSchema);

module.exports = Job;
