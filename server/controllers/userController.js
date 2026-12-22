const bcrypt = require('bcrypt');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { serializeUser } = require('./authController');

const BCRYPT_SALT_ROUNDS = 12;

const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  res.status(200).json({
    success: true,
    user: serializeUser(user),
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: serializeUser(user),
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  const isCurrentValid = await bcrypt.compare(currentPassword, user.password);
  if (!isCurrentValid) {
    throw new AppError('Current password is incorrect.', 401);
  }

  user.password = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};
