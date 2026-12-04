const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const AppError = require('../utils/AppError');

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new AppError(503, 'Authentication is not configured', 'AUTH_UNAVAILABLE');
  }

  return process.env.JWT_SECRET;
}

async function authenticate(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);

  if (!match) {
    throw new AppError(401, 'A valid Bearer token is required', 'AUTHENTICATION_REQUIRED');
  }

  let payload;
  try {
    payload = jwt.verify(match[1], getJwtSecret(), { algorithms: ['HS256'] });
  } catch (error) {
    if (
      error instanceof jwt.JsonWebTokenError ||
      error instanceof jwt.TokenExpiredError ||
      error instanceof jwt.NotBeforeError
    ) {
      throw new AppError(401, 'The token is invalid or expired', 'INVALID_TOKEN');
    }

    throw error;
  }

  if (
    !payload ||
    typeof payload !== 'object' ||
    typeof payload.sub !== 'string' ||
    !mongoose.isValidObjectId(payload.sub)
  ) {
    throw new AppError(401, 'The token is invalid or expired', 'INVALID_TOKEN');
  }

  const user = await User.findById(payload.sub).select('_id name email role');
  if (!user) {
    throw new AppError(401, 'The token is invalid or expired', 'INVALID_TOKEN');
  }

  req.user = user;
  return next();
}

module.exports = { authenticate, getJwtSecret };
