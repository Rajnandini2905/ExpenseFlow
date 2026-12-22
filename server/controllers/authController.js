const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getJwtSecret } = require('../middleware/auth');
const { setAuthCookie, setCsrfCookie, clearAuthCookies } = require('../utils/cookies');

const BCRYPT_SALT_ROUNDS = 12;

function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, getJwtSecret(), {
    algorithm: 'HS256',
    issuer: 'expenseflow-api',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

const getCsrfToken = (_req, res) => {
  const csrfToken = setCsrfCookie(res);
  res.status(200).json({
    success: true,
    csrfToken,
  });
};

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email }).lean();
  if (existing) {
    throw new AppError('An account with this email address already exists.', 409);
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  const token = signToken(user._id);
  setAuthCookie(res, token);
  setCsrfCookie(res);

  res.status(201).json({
    success: true,
    message: 'Account registered successfully.',
    user: serializeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user._id);
  setAuthCookie(res, token);
  setCsrfCookie(res);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    user: serializeUser(user),
  });
});

const logout = (_req, res) => {
  clearAuthCookies(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: serializeUser(req.user),
  });
});

module.exports = {
  getCsrfToken,
  register,
  login,
  logout,
  getMe,
  serializeUser,
};
