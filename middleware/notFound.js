const AppError = require('../utils/AppError');

function notFound(req, res, next) {
  next(new AppError(404, 'The requested resource was not found', 'NOT_FOUND'));
}

module.exports = notFound;
