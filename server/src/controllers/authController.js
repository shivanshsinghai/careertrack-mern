import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AUTH_COOKIE_NAME, getCookieOptions, signToken } from '../utils/jwt.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, targetRole } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  const user = await User.create({
    name,
    email,
    password,
    targetRole: targetRole || '',
  });

  const token = signToken(user._id);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

  return sendResponse(res, 201, 'Account created successfully.', {
    user: user.toJSON(),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user._id);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

  return sendResponse(res, 200, 'Signed in successfully.', {
    user: user.toJSON(),
  });
});

export const logout = asyncHandler(async (_req, res) => {
  const options = getCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: options.httpOnly,
    secure: options.secure,
    sameSite: options.sameSite,
    path: options.path,
  });

  return sendResponse(res, 200, 'Signed out successfully.');
});

export const getMe = asyncHandler(async (req, res) => {
  return sendResponse(res, 200, 'Authenticated user retrieved.', {
    user: req.user.toJSON(),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedUpdates = {};
  for (const field of ['name', 'targetRole', 'location', 'bio']) {
    if (req.body[field] !== undefined) {
      allowedUpdates[field] = req.body[field];
    }
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $set: allowedUpdates },
    { returnDocument: 'after', runValidators: true }
  );

  if (!updatedUser) {
    throw new ApiError(404, 'User account not found.');
  }

  return sendResponse(res, 200, 'Profile updated successfully.', {
    user: updatedUser.toJSON(),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  const token = signToken(user._id);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

  return sendResponse(res, 200, 'Password changed successfully.');
});
