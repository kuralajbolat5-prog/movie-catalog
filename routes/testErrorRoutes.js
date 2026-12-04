const express = require('express');
const { authenticate } = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/500', authenticate, authorize('admin'), (req, res, next) => {
  next(new Error('Intentional development-only error test'));
});

module.exports = router;
