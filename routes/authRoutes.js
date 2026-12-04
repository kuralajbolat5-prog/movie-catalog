const express = require('express');
const { login, register } = require('../controllers/authController');
const authRateLimiter = require('../middleware/authRateLimiter');

const router = express.Router();

router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);

module.exports = router;
