const { rateLimit } = require('express-rate-limit');
const AppError = require('../utils/AppError');

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler(req, res, next) {
    next(new AppError(429, 'Too many authentication attempts; try again later', 'RATE_LIMITED'));
  }
});

module.exports = authRateLimiter;
