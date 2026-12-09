/**
 * @file controllers/authController.js
 * @description Handles custom user registration and login logic.
 *
 * Architectural Role:
 * - Receives validated request payloads from `routes/authRoutes.js`.
 * - Interacts with `models/User.js` to persist and query user records in MongoDB.
 * - Uses `utils/generateToken.js` to issue signed JWT tokens upon authentication.
 * - Ensures password hashes are never returned in any API response.
 */

const User = require('../models/User');
const generateToken = require('../utils/generateToken');

/**
 * @desc    Register a new user (labourer or employer)
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const {
      fullName,
      phoneNumber,
      email,
      password,
      dateOfBirth,
      gender,
      role,
      skills,
      experience,
      location,
      village,
      district,
      state,
      pincode,
      profileImage,
    } = req.body;

    // Normalize phone number by trimming whitespace
    const normalizedPhone = String(phoneNumber).trim();

    // Check if a user with this phone number already exists
    const existingUser = await User.findOne({ phoneNumber: normalizedPhone });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this phone number already exists.',
      });
    }

    // Build user payload cleanly; omit empty optional strings so regex/enum validators don't reject ''
    const userPayload = {
      fullName,
      phoneNumber: normalizedPhone,
      password,
      role,
      skills: Array.isArray(skills) ? skills : [],
    };

    if (email) userPayload.email = email;
    if (dateOfBirth) userPayload.dateOfBirth = dateOfBirth;
    if (gender) userPayload.gender = gender;
    if (experience) userPayload.experience = experience;
    if (location) userPayload.location = location;
    if (village) userPayload.village = village;
    if (district) userPayload.district = district;
    if (state) userPayload.state = state;
    if (pincode) userPayload.pincode = pincode;
    if (profileImage) userPayload.profileImage = profileImage;

    // Create user in MongoDB; UserSchema pre-save hook hashes `password` with bcryptjs
    const user = await User.create(userPayload);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      user: user.toSafeObject(),
    });
  } catch (error) {
    // Handle MongoDB duplicate key error (race condition on unique phoneNumber)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this phone number already exists.',
      });
    }

    // Handle Mongoose schema validation errors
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
 * @desc    Authenticate user by phone number & password and issue a JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { phoneNumber, password } = req.body;
    const normalizedPhone = String(phoneNumber).trim();

    // Explicitly select `+password` because `password` has `select: false` in UserSchema
    const user = await User.findOne({ phoneNumber: normalizedPhone }).select('+password');

    // Return a generic 401 message whether phoneNumber is unknown OR password mismatches
    // so attackers cannot enumerate registered phone numbers.
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid phone number or password.',
      });
    }

    // Generate JWT containing user ID and role
    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
};
