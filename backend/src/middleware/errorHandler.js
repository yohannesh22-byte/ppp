/**
 * middleware/errorHandler.js — Centralised Express error handler.
 * Catches errors thrown with next(err) from any controller.
 */

const errorHandler = (err, req, res, _next) => {
  // Log full error in development only
  if (process.env.NODE_ENV === 'development') {
    console.error('❌ Error:', err);
  } else {
    console.error(`❌ ${err.message}`);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // ── Mongoose validation errors ───────────────────────
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors).map((e) => e.message);
    message = errors.join('. ');
  }

  // ── Mongoose duplicate key ───────────────────────────
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `A record with this ${field} already exists.`;
  }

  // ── Mongoose cast error (invalid ObjectId) ───────────
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for field: ${err.path}`;
  }

  // Never leak stack traces to the client in production
  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
