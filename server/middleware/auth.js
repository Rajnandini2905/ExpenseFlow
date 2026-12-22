const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { AUTH_COOKIE_NAME } = require('../utils/cookies');

function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new AppError('Server authentication secret is not configured.', 500);
  }
  return 'expenseflow-dev-only-jwt-secret-change-in-env';
}

const protect = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    throw new AppError('Authentication required. Please log in to continue.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ['HS256'],
      issuer: 'expenseflow-api',
    });
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Your session has expired. Please log in again.', 401);
    }
    throw new AppError('Invalid authentication token. Please log in again.', 401);
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('The account associated with this session no longer exists.', 401);
  }

  req.user = user;
  next();
});

module.exports = {
  protect,
  getJwtSecret,
};
