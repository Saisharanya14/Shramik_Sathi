/**
 * @file server.js
 * @description Entry point for the Shramik Saathi Express backend server.
 *
 * Architectural Role:
 * - Loads environment variables from `.env` before any other module accesses `process.env`.
 * - Initializes the Express application and registers core security/parsing middleware.
 * - Connects to MongoDB Atlas via `config/db.js` BEFORE starting the HTTP listener.
 * - Exposes `/api/health` to inspect server and database readiness.
 */

const path = require('path');
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');

// Load environment variables from backend/.env into process.env
dotenv.config({ path: path.resolve(__dirname, '.env') });

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Initialize Express application
const app = express();

// Trust the first reverse proxy hop (required on Render/Railway/Vercel so express-rate-limit reads real client IPs)
app.set('trust proxy', 1);

// Set basic HTTP security headers via Helmet
app.use(helmet());

// Configure CORS to allow single or comma-separated frontend origins (e.g., production + localhost)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (e.g., Postman, curl, server-to-server health checks)
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      const corsError = new Error(`CORS policy blocked request from origin: ${origin}`);
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
  })
);

// Parse incoming JSON and URL-encoded bodies with safe payload size limits
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Human-readable mapping of Mongoose connection readyState values
const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * @route   GET /api/health
 * @desc    Health check endpoint reporting Express server & MongoDB connection state
 * @access  Public
 */
app.get('/api/health', (req, res) => {
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    message: 'Shramik Saathi backend server is running.',
    phase: 11,
    database: {
      status: DB_STATES[readyState] || 'unknown',
      name: mongoose.connection.name || null,
    },
    timestamp: new Date().toISOString(),
  });
});

// Mount API route modules
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);

// 404 handler for undefined routes (must come after all valid routes)
app.use(notFound);

// Centralized error handler (must be registered last)
app.use(errorHandler);

// Define port from environment variables with fallback to 5000
const PORT = process.env.PORT || 5000;

/**
 * Connects to MongoDB Atlas first, and starts the Express server only on success.
 * If the database connection fails, logs the error and exits with status code 1.
 */
const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`Shramik Saathi server running on http://0.0.0.0:${PORT}`);
    });

    // Graceful shutdown handler for unhandled promise rejections
    process.on('unhandledRejection', (err) => {
      console.error(`Unhandled Rejection: ${err.message}`);
      server.close(() => process.exit(1));
    });

    // Graceful shutdown when Render/PaaS sends SIGTERM during deploys or restarts
    process.on('SIGTERM', () => {
      console.log('SIGTERM received. Closing HTTP server and MongoDB connection...');
      server.close(() => {
        mongoose.connection.close(false).then(() => process.exit(0));
      });
    });
  } catch (error) {
    console.error(`Database connection failed. Server not started: ${error.message}`);
    process.exit(1);
  }
};

// Only bind the port when executed directly (`node server.js` or `nodemon server.js`)
if (require.main === module) {
  startServer();
}

module.exports = app;
module.exports.startServer = startServer;
