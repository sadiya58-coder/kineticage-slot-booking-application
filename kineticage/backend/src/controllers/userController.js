const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const User = require('../models/User');
const Booking = require('../models/Booking');
const { startOfDay } = require('../utils/dateUtils');

// @desc    Get logged-in user's profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, { user: req.user }));
});

// @desc    Update logged-in user's profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, age, address } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found.');

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (age !== undefined) user.age = age;
  if (address !== undefined) user.address = address;

  await user.save();
  res.status(200).json(new ApiResponse(200, { user }, 'Profile updated successfully'));
});

// @desc    Change logged-in user's password
// @route   PUT /api/users/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'currentPassword and newPassword are required.');
  }
  if (newPassword.length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters.');
  }

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new ApiError(401, 'Current password is incorrect.');

  user.password = newPassword;
  await user.save();

  res.status(200).json(new ApiResponse(200, null, 'Password changed successfully'));
});

// @desc    Get dashboard summary (counts) for logged-in user
// @route   GET /api/users/dashboard-summary
// @access  Private
const getDashboardSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const today = startOfDay(new Date());

  const [upcomingCount, pastCount, cancelledCount, totalSpent] = await Promise.all([
    Booking.countDocuments({ user: userId, status: 'confirmed', date: { $gte: today } }),
    Booking.countDocuments({
      user: userId,
      $or: [{ date: { $lt: today } }, { status: { $in: ['completed', 'no-show'] } }],
    }),
    Booking.countDocuments({ user: userId, status: 'cancelled' }),
    Booking.aggregate([
      { $match: { user: userId, paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      upcomingCount,
      pastCount,
      cancelledCount,
      totalSpent: totalSpent[0]?.total || 0,
    })
  );
});

module.exports = { getProfile, updateProfile, changePassword, getDashboardSummary };
