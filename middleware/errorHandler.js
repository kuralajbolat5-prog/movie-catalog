const mongoose = require('mongoose');

const allowedStatusCodes = new Set([400, 401, 403, 404, 409, 422, 429, 503]);

function getErrorResponse(error) {
  if (error.type === 'entity.parse.failed') {
    return {
      statusCode: 400,
      code: 'MALFORMED_JSON',
      message: 'Request body contains invalid JSON'
    };
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0];
    return {
      statusCode: 409,
      code: 'DUPLICATE_RESOURCE',
      message: field ? `A record with this ${field} already exists` : 'A record with this value already exists'
    };
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return {
      statusCode: 422,
      code: 'VALIDATION_ERROR',
      message: 'Request data failed validation',
      details: Object.values(error.errors).map(({ path, message }) => ({ field: path, message }))
    };
  }

  if (error.name === 'CastError') {
    return {
      statusCode: 400,
      code: 'INVALID_ID',
      message: 'A resource identifier is invalid'
    };
  }

  if (
    error.name === 'MongooseServerSelectionError' ||
    error.name === 'MongoServerSelectionError' ||
    error.name === 'MongoNetworkError' ||
    error.name === 'MongoNotConnectedError'
  ) {
    return {
      statusCode: 503,
      code: 'DATABASE_UNAVAILABLE',
      message: 'The database is temporarily unavailable'
    };
  }

  if (error.name === 'AppError' && allowedStatusCodes.has(error.statusCode)) {
    return {
      statusCode: error.statusCode,
      code: error.code || 'REQUEST_ERROR',
      message: error.message
    };
  }

  return {
    statusCode: 500,
    code: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred'
  };
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const response = getErrorResponse(error);

  if (response.statusCode >= 500) {
    console.error('Request failed:', error);
  }

  if (response.statusCode === 404 && !req.path.startsWith('/api') && req.accepts('html')) {
    return res.status(404).render('not-found', { pageTitle: 'Страница не найдена' });
  }

  const { statusCode, ...body } = response;
  return res.status(statusCode).json({ error: body });
}

module.exports = errorHandler;
