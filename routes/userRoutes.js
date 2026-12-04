const express = require('express');
const { getCurrentUser } = require('../controllers/userController');
const { authenticate } = require('../middleware/authenticate');

const router = express.Router();

router.get('/me', authenticate, getCurrentUser);

module.exports = router;
