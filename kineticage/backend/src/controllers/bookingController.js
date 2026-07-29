const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Booking = require('../models/Booking');
const Slot = require('../models/Slot');
const Service = require('../models/Service');
const Payment = require('../models/Payment');
const { startOfDay, getNextNDays } = require('../utils/dateUtils');

const LOOKAHEAD_DAYS = Number(process.env.SLOT_LOOKAHEAD_DAYS) || 3;

// @desc    Create a new booking (service + slot + payment created atomically)
// @route   POST /api/bookings
// @access  Private
const createBooking = asyncHandler(async (req, res) => {
  const { serviceId, slotId, paymentMethod, notes } = req.body;
  const userId = req.user._id;

  if (!serviceId || !slotId || !paymentMethod) {
    throw new ApiError(400, 'serviceId, slotId and paymentMethod are required.');
  }
  if (!['prepaid', 'cod'].includes(paymentMethod)) {
    throw new ApiError(400, 'paymentMethod must be either "prepaid" or "cod".');
  }

  const service = await Service.findOne({ _id: serviceId, isActive: true });
  if (!service) throw new ApiError(404, 'Service not found or no longer available.');

  // Enforce the "next N days" booking window server-side too.
  const slotForDateCheck = await Slot.findById(slotId);
  if (!slotForDateCheck) throw new ApiError(404, 'Slot not found.');

  const validDays = getNextNDays(LOOKAHEAD_DAYS).map((d) => d.getTime());
  if (!validDays.includes(startOfDay(slotForDateCheck.date).getTime())) {
    throw new ApiError(400, `Bookings can only be made for the next ${LOOKAHEAD_DAYS} days.`);
  }

  // Reject slots in the past (defensive, in case date === today but time already elapsed
  // is not checked here since slots are date-granular; can be extended with time comparison).

  const session = await mongoose.startSession();
  let createdBooking;

  try {
    await session.withTransaction(async () => {
      // Atomically reserve a spot on the slot: only succeeds if it isn't full yet.
      // This single atomic update is what prevents double/duplicate booking under race conditions.
      const slot = await Slot.findOneAndUpdate(
        {
          _id: slotId,
          service: serviceId,
          isActive: true,
          $expr: { $lt: ['$bookedCount', '$capacity'] },
        },
        { $inc: { bookedCount: 1 } },
        { new: true, session }
      );

      if (!slot) {
        throw new ApiError(409, 'This slot is no longer available. Please choose another time.');
      }

      // Guard against the same user booking the same slot twice.
      const duplicate = await Booking.findOne({
        user: userId,
        slot: slotId,
        status: { $in: ['confirmed', 'completed', 'no-show'] },
      }).session(session);

      if (duplicate) {
        throw new ApiError(409, 'You already have a booking for this slot.');
      }

      const bookingDocs = await Booking.create(
        [
          {
            user: userId,
            service: serviceId,
            slot: slotId,
            date: slot.date,
            startTime: slot.startTime,
            endTime: slot.endTime,
            status: 'confirmed',
            paymentMethod,
            paymentStatus: paymentMethod === 'prepaid' ? 'paid' : 'pending',
            amount: service.price,
            notes: notes || '',
          },
        ],
        { session }
      );
      const booking = bookingDocs[0];

      const paymentDocs = await Payment.create(
        [
          {
            booking: booking._id,
            user: userId,
            amount: service.price,
            method: paymentMethod,
            status: paymentMethod === 'prepaid' ? 'paid' : 'pending',
            transactionId: paymentMethod === 'prepaid' ? `TXN-${booking._id}-${Date.now()}` : undefined,
            paidAt: paymentMethod === 'prepaid' ? new Date() : undefined,
          },
        ],
        { session }
      );
      const payment = paymentDocs[0];

      booking.payment = payment._id;
      await booking.save({ session });

      createdBooking = booking;
    });
  } finally {
    await session.endSession();
  }

  const populated = await Booking.findById(createdBooking._id)
    .populate('service', 'name price duration icon')
    .populate('payment');

  res.status(201).json(new ApiResponse(201, { booking: populated }, 'Booking confirmed successfully'));
});

// @desc    Get logged-in user's bookings (optionally filter by upcoming/past)
// @route   GET /api/bookings/my?type=upcoming|past|all
// @access  Private
const getMyBookings = asyncHandler(async (req, res) => {
  const { type = 'all' } = req.query;
  const now = new Date();

  const filter = { user: req.user._id };
  if (type === 'upcoming') {
    filter.date = { $gte: startOfDay(now) };
    filter.status = 'confirmed';
  } else if (type === 'past') {
    filter.$or = [{ date: { $lt: startOfDay(now) } }, { status: { $in: ['cancelled', 'completed', 'no-show'] } }];
  }

  const bookings = await Booking.find(filter)
    .populate('service', 'name price duration icon category')
    .populate('payment')
    .sort({ date: -1, startTime: -1 });

  res.status(200).json(new ApiResponse(200, { bookings, count: bookings.length }));
});

// @desc    Get a single booking by id (must belong to the requester, unless admin)
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('service').populate('payment').populate(
    'user',
    'name email phone'
  );
  if (!booking) throw new ApiError(404, 'Booking not found.');

  if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to view this booking.');
  }

  res.status(200).json(new ApiResponse(200, { booking }));
});

// @desc    Cancel a booking (releases the slot atomically)
// @route   PATCH /api/bookings/:id/cancel
// @access  Private
const cancelBooking = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const session = await mongoose.startSession();

  let updatedBooking;
  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id).session(session);
      if (!booking) throw new ApiError(404, 'Booking not found.');

      if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        throw new ApiError(403, 'You are not authorized to cancel this booking.');
      }
      if (booking.status === 'cancelled') {
        throw new ApiError(400, 'This booking is already cancelled.');
      }
      if (booking.status === 'completed') {
        throw new ApiError(400, 'A completed booking cannot be cancelled.');
      }

      booking.status = 'cancelled';
      booking.cancelledAt = new Date();
      booking.cancellationReason = reason || '';
      if (booking.paymentStatus === 'paid') {
        booking.paymentStatus = 'refunded';
      }
      await booking.save({ session });

      // Release the reserved spot back to the slot.
      await Slot.findByIdAndUpdate(booking.slot, { $inc: { bookedCount: -1 } }, { session });

      if (booking.payment) {
        await Payment.findByIdAndUpdate(
          booking.payment,
          { status: booking.paymentStatus === 'refunded' ? 'refunded' : 'failed' },
          { session }
        );
      }

      updatedBooking = booking;
    });
  } finally {
    await session.endSession();
  }

  const populated = await Booking.findById(updatedBooking._id).populate('service').populate('payment');
  res.status(200).json(new ApiResponse(200, { booking: populated }, 'Booking cancelled successfully'));
});

module.exports = { createBooking, getMyBookings, getBookingById, cancelBooking };
