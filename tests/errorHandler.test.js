const assert = require('node:assert/strict');
const test = require('node:test');
const errorHandler = require('../middleware/errorHandler');
const AppError = require('../utils/AppError');

function invokeErrorHandler(error, path = '/api/test') {
  const response = {
    statusCode: null,
    body: null,
    headersSent: false,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    accepts() {
      return false;
    }
  };

  errorHandler(error, { path }, response, (nextError) => {
    throw nextError;
  });

  return response;
}

test('error middleware preserves authentication and rate-limit status codes', () => {
  for (const statusCode of [401, 403, 429]) {
    const response = invokeErrorHandler(new AppError(statusCode, 'Request denied', 'REQUEST_DENIED'));

    assert.equal(response.statusCode, statusCode);
    assert.equal(response.body.error.code, 'REQUEST_DENIED');
  }
});

test('error middleware maps database outages to 503', () => {
  const error = new Error('database connection details');
  error.name = 'MongoNetworkError';

  const response = invokeErrorHandler(error);

  assert.equal(response.statusCode, 503);
  assert.equal(response.body.error.code, 'DATABASE_UNAVAILABLE');
  assert.equal(response.body.error.message, 'The database is temporarily unavailable');
});

test('error middleware does not expose unexpected internal error messages', () => {
  const response = invokeErrorHandler(new Error('sensitive internal details'));

  assert.equal(response.statusCode, 500);
  assert.equal(response.body.error.code, 'INTERNAL_ERROR');
  assert.equal(response.body.error.message, 'An unexpected error occurred');
});
