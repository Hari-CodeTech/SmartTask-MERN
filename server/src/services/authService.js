const User = require('../models/User');
const AppError = require('../utils/AppError');
const { signToken } = require('../utils/jwt');

const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email is already registered', 409, [
      { field: 'email', message: 'This email is already in use' },
    ]);
  }

  const user = await User.create({ name, email, password });
  const token = signToken({ id: user._id.toString(), role: user.role });

  return { user: user.toJSON(), token };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken({ id: user._id.toString(), role: user.role });
  return { user: user.toJSON(), token };
};

const updateUserProfile = async (userId, { name, currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (name !== undefined) {
    user.name = name;
  }

  if (newPassword) {
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new AppError('Current password is incorrect', 400, [
        { field: 'currentPassword', message: 'Current password does not match' },
      ]);
    }
    user.password = newPassword;
  }

  await user.save();
  return user.toJSON();
};

module.exports = {
  registerUser,
  loginUser,
  updateUserProfile,
};
