const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { getJwtSecret } = require('../middleware/authenticate');

function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

async function register(req, res) {
  const { name, email, password } = req.body || {};
  const passwordLength = typeof password === 'string' ? Buffer.byteLength(password, 'utf8') : 0;

  if (passwordLength < 8 || passwordLength > 72) {
    throw new AppError(
      422,
      'Password must be between 8 and 72 bytes',
      'INVALID_PASSWORD'
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });

  return res.status(201).json({ user: serializeUser(user) });
}

async function login(req, res) {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new AppError(400, 'Email and password are required', 'MISSING_CREDENTIALS');
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new AppError(401, 'Email or password is incorrect', 'INVALID_CREDENTIALS');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, 'Email or password is incorrect', 'INVALID_CREDENTIALS');
  }

  const expiresIn = process.env.JWT_EXPIRES_IN || '1d';
  const token = jwt.sign({}, getJwtSecret(), {
    algorithm: 'HS256',
    subject: user.id,
    expiresIn
  });

  return res.status(200).json({
    token,
    tokenType: 'Bearer',
    expiresIn,
    user: serializeUser(user)
  });
}

module.exports = { login, register };
