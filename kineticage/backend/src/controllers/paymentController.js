const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');

// @desc    Get logged-in user's payment history
// @route   GET /api/payments/my
// @access  Private
const getMyPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ user: req.user._id })
    .populate({
      path: 'booking',
      populate: { path: 'service', select: 'name' },
    })
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, { payments, count: payments.length }));
});

// @desc    Get a single payment by id
// @route   GET /api/payments/:id
// @access  Private
const getPaymentById = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id).populate('booking');
  if (!payment) throw new ApiError(404, 'Payment not found.');

  if (payment.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to view this payment.');
  }

  res.status(200).json(new ApiResponse(200, { payment }));
});

// @desc    Mark a COD payment as collected/paid (e.g. staff confirms cash collected)
// @route   PATCH /api/payments/:id/mark-paid
// @access  Private/Admin
const markPaymentPaid = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) throw new ApiError(404, 'Payment not found.');
  if (payment.status === 'paid') throw new ApiError(400, 'Payment is already marked as paid.');

  payment.status = 'paid';
  payment.paidAt = new Date();
  await payment.save();

  await Booking.findByIdAndUpdate(payment.booking, { paymentStatus: 'paid' });

  res.status(200).json(new ApiResponse(200, { payment }, 'Payment marked as paid'));
});

module.exports = { getMyPayments, getPaymentById, markPaymentPaid };
