/**
 * @file models/User.js
 * @description Mongoose schema and model for Shramik Saathi users (Labourers and Employers).
 *
 * Architectural Role:
 * - Defines the structure, validation constraints, and indexes for the `users` collection.
 * - Automatically hashes passwords before saving using `bcryptjs` (work factor 12).
 * - Never exposes password hashes in queries (`select: false`) or JSON serialization.
 * - Provides instance methods for password verification and safe profile projection.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
      match: [/^\d{10}$/, 'Phone number must be a valid 10-digit number'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      // Prevents password hash from being returned in queries unless explicitly requested with .select('+password')
      select: false,
    },
    dateOfBirth: {
      type: Date,
    },
    gender: {
      type: String,
      enum: {
        values: ['male', 'female', 'other'],
        message: 'Gender must be male, female, or other',
      },
    },
    role: {
      type: String,
      required: [true, 'User role is required'],
      enum: {
        values: ['labour', 'employer'],
        message: 'Role must be either labour or employer',
      },
    },
    skills: {
      type: [String],
      default: [],
    },
    experience: {
      type: String,
      trim: true,
      maxlength: [200, 'Experience description cannot exceed 200 characters'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [150, 'Location cannot exceed 150 characters'],
    },
    village: {
      type: String,
      trim: true,
      maxlength: [100, 'Village name cannot exceed 100 characters'],
    },
    district: {
      type: String,
      trim: true,
      maxlength: [100, 'District name cannot exceed 100 characters'],
    },
    state: {
      type: String,
      trim: true,
      maxlength: [100, 'State name cannot exceed 100 characters'],
    },
    pincode: {
      type: String,
      trim: true,
      match: [/^\d{6}$/, 'Pincode must be a valid 6-digit number'],
    },
    profileImage: {
      type: String,
      trim: true,
    },
  },
  {
    // Automatically adds `createdAt` and `updatedAt` timestamps
    timestamps: true,
    // Strip sensitive/internal fields whenever a User document is serialized to JSON
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Index for role + location-based lookups
userSchema.index({ role: 1, pincode: 1 });

/**
 * Mongoose pre-save hook:
 * Hashes the plain-text password before storing the document in MongoDB.
 * Skips re-hashing if the password field was not modified (e.g., during profile updates).
 */
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  // Generate a salt with cost factor 12 and hash the password
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * Compares a candidate plain-text password against the user's stored bcrypt hash.
 *
 * @param {string} enteredPassword - Plain-text password submitted during login.
 * @returns {Promise<boolean>} True if passwords match, false otherwise.
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

/**
 * Returns a sanitized user object safe for API responses (excludes password hash).
 *
 * @returns {Object} Safe user profile fields.
 */
userSchema.methods.toSafeObject = function () {
  const userObj = this.toObject();
  delete userObj.password;
  delete userObj.__v;
  return userObj;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
