import { ApiError } from '../utils/ApiError.js';
import { isConnectivityError, isDatabaseError, logFailure } from '../config/db.js';

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected server error occurred.';
  let errors = err.errors || null;

  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${err.path}.`;
    errors = null;
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';
    message =
      duplicateField === 'email'
        ? 'An account with this email address already exists.'
        : `Duplicate value provided for ${duplicateField}.`;
    errors = null;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    const fieldErrors = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    message = fieldErrors[0]?.message || 'Validation failed.';
    errors = fieldErrors;
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please sign in again.';
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON request payload.';
  }

  if (statusCode >= 500 && isConnectivityError(err)) {
    logFailure('MongoDB request failed', err);
    return res.status(503).json({ success: false, message: 'Service temporarily unavailable.' });
  }

  const databaseError = isDatabaseError(err);
  if (statusCode >= 500 && databaseError) logFailure('MongoDB request failed', err);
  if (statusCode >= 500 && (databaseError || process.env.NODE_ENV === 'production')) {
    message = 'An unexpected server error occurred. Please try again later.';
    errors = null;
  }

  const payload = {
    success: false,
    message,
  };

  if (errors && errors.length > 0) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
}
