/**
 * @file config/db.js
 * @description Manages the MongoDB Atlas connection using Mongoose ODM.
 *
 * Architectural Role:
 * - Isolates database connection logic from `server.js` to keep configuration modular.
 * - Reads the connection URI strictly from `process.env.MONGO_URI` (loaded via dotenv).
 * - Explicitly targets the `shramik_saathi` database so data is never written to the default `test` DB.
 * - Handles both successful connections and connection failures gracefully.
 */

const dns = require('dns');
const mongoose = require('mongoose');

/**
 * Establishes a connection to MongoDB Atlas using Mongoose.
 *
 * @async
 * @function connectDB
 * @returns {Promise<mongoose.Connection>} Resolves with the active Mongoose connection object.
 * @throws {Error} Throws if `MONGO_URI` is missing or if MongoDB connection fails.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  // Fail early with a clear message if the environment variable is not configured
  if (!mongoUri || mongoUri.includes('<username>') || mongoUri.includes('<password>')) {
    throw new Error(
      'MONGO_URI is missing or still contains placeholder values. Please configure backend/.env with your MongoDB Atlas connection string.'
    );
  }

  // On some Windows setups, Node's c-ares DNS resolver defaults to 127.0.0.1,
  // which causes `querySrv ECONNREFUSED` for `mongodb+srv://` Atlas URIs.
  if (mongoUri.startsWith('mongodb+srv://')) {
    const dnsServers = dns.getServers();
    const isLoopbackOnly =
      dnsServers.length === 0 ||
      dnsServers.every((server) => server === '127.0.0.1' || server === '::1');
    if (isLoopbackOnly) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
  }

  // Register connection lifecycle listeners for clear runtime diagnostics
  mongoose.connection.on('error', (err) => {
    console.error(`MongoDB runtime error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected.');
  });

  // Connect to MongoDB Atlas; dbName guarantees the dedicated `shramik_saathi` database is used
  const conn = await mongoose.connect(mongoUri, {
    dbName: 'shramik_saathi',
    serverSelectionTimeoutMS: 10000,
  });

  console.log(
    `MongoDB Connected: Host=${conn.connection.host} | Database=${conn.connection.name}`
  );

  return conn.connection;
};

module.exports = connectDB;
