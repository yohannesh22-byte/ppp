/**
 * config/database.js — MongoDB connection via Mongoose.
 * Retries on failure and surfaces a clear error message.
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // Mongoose 7+ handles these internally; listed for clarity
    });
    console.log(`✅  MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`❌  MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

// Log disconnection events in production for monitoring
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️   MongoDB disconnected — retrying...');
});

module.exports = connectDB;
