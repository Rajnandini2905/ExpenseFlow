const AppError = require('../utils/AppError');

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';
  let errors = err.errors || null;

  // Mongoose invalid ObjectId / cast error
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${err.path || 'parameter'}.`;
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const issues = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    message = issues[0]?.message || 'Database validation failed.';
    errors = issues;
  }

  // MongoDB duplicate key constraint error
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'record';
    message = field === 'email'
      ? 'An account with this email address already exists.'
      : `A record with this ${field} already exists.`;
  }

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload in request body.';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please log in again.';
  }

  // MongoDB connection / buffering errors
  if (
    err.name === 'MongoServerSelectionError' ||
    err.name === 'MongooseServerSelectionError' ||
    err.name === 'MongoNetworkError' ||
    err.name === 'MongoNotConnectedError' ||
    (typeof err.message === 'string' && err.message.includes('buffering timed out'))
  ) {
    statusCode = 503;
    message = 'Database service is currently unavailable. Please verify your MongoDB Atlas connection.';
  }

  // CORS origin rejection
  if (err.message === 'Origin not allowed by CORS') {
    statusCode = 403;
    message = 'Cross-origin request blocked by CORS policy.';
  }

  const isProd = process.env.NODE_ENV === 'production';

  // Hide unexpected internal error details in production
  if (!(err instanceof AppError) && statusCode === 500 && isProd) {
    message = 'An unexpected server error occurred.';
  }

  const payload = {
    success: false,
    message,
  };

  if (errors) {
    payload.errors = errors;
  }

  if (!isProd && statusCode >= 500) {
    console.error('[ExpenseFlow Error]', err);
  }

  return res.status(statusCode).json(payload);
}

module.exports = errorHandler;
