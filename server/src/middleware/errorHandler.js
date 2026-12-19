const env = require('../config/env');
const AppError = require('../utils/AppError');

const normalizeError = (err) => {
  if (err instanceof AppError) {
    return err;
  }

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    return new AppError(`Invalid ${err.path || 'resource'} ID`, 400);
  }

  // MongoDB duplicate key error (e.g. unique email)
  if (err.code === 11000) {
    const duplicateFields = Object.keys(err.keyPattern || err.keyValue || {});
    const field = duplicateFields[0] || 'field';
    return new AppError(
      `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`,
      409,
      [{ field, message: `This ${field} is already in use` }]
    );
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    return new AppError('Validation failed', 400, errors);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return new AppError('Invalid authentication token', 401);
  }

  if (err.name === 'TokenExpiredError') {
    return new AppError('Authentication token has expired', 401);
  }

  // Malformed JSON body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return new AppError('Invalid JSON payload', 400);
  }

  return new AppError(
    env.isProd ? 'Internal server error' : err.message || 'Internal server error',
    err.statusCode || 500
  );
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  const normalized = normalizeError(err);

  if (!env.isTest && normalized.statusCode >= 500) {
    // Log server errors for diagnostics while keeping client responses clean
    console.error('[ServerError]', err);
  }

  const response = {
    success: false,
    message: normalized.message,
  };

  if (normalized.errors && normalized.errors.length > 0) {
    response.errors = normalized.errors;
  }

  if (!env.isProd && !env.isTest && err.stack && normalized.statusCode >= 500) {
    response.stack = err.stack;
  }

  res.status(normalized.statusCode).json(response);
};

module.exports = errorHandler;
