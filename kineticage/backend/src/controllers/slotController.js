const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Slot = require('../models/Slot');
const Service = require('../models/Service');
const { startOfDay, getNextNDays, formatDateOnly } = require('../utils/dateUtils');

const LOOKAHEAD_DAYS = Number(process.env.SLOT_LOOKAHEAD_DAYS) || 3;

// @desc    Get available slots for a service, limited to the next N days
// @route   GET /api/slots?service=<idOrSlug>&date=YYYY-MM-DD (date optional)
// @access  Public
const getAvailableSlots = asyncHandler(async (req, res) => {
  const { service: serviceIdOrSlug, date } = req.query;

  if (!serviceIdOrSlug) {
    throw new ApiError(400, 'A service id or slug is required.');
  }

  const serviceQuery = serviceIdOrSlug.match(/^[0-9a-fA-F]{24}$/)
    ? { _id: serviceIdOrSlug }
    : { slug: serviceIdOrSlug };
  const service = await Service.findOne({ ...serviceQuery, isActive: true });
  if (!service) throw new ApiError(404, 'Service not found.');

  const validDays = getNextNDays(LOOKAHEAD_DAYS);
  const rangeStart = validDays[0];
  const rangeEnd = new Date(validDays[validDays.length - 1]);
  rangeEnd.setHours(23, 59, 59, 999);

  const dateFilter = { date: { $gte: rangeStart, $lte: rangeEnd } };

  if (date) {
    const requested = startOfDay(new Date(date));
    const isWithinRange = validDays.some((d) => d.getTime() === requested.getTime());
    if (!isWithinRange) {
      throw new ApiError(400, `Bookings are only available for the next ${LOOKAHEAD_DAYS} days.`);
    }
    const dayEnd = new Date(requested);
    dayEnd.setHours(23, 59, 59, 999);
    dateFilter.date = { $gte: requested, $lte: dayEnd };
  }

  const slots = await Slot.find({
    service: service._id,
    isActive: true,
    ...dateFilter,
  }).sort({ date: 1, startTime: 1 });

  // Group by date for a calendar-style UI, and expose availability info.
  const grouped = {};
  validDays.forEach((d) => {
    grouped[formatDateOnly(d)] = [];
  });

  slots.forEach((slot) => {
    const key = formatDateOnly(slot.date);
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push({
      _id: slot._id,
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      capacity: slot.capacity,
      bookedCount: slot.bookedCount,
      spotsLeft: Math.max(slot.capacity - slot.bookedCount, 0),
      isFull: slot.bookedCount >= slot.capacity,
    });
  });

  res.status(200).json(
    new ApiResponse(200, {
      service: { _id: service._id, name: service.name, duration: service.duration, price: service.price },
      lookaheadDays: LOOKAHEAD_DAYS,
      slotsByDate: grouped,
    })
  );
});

// @desc    Get a single slot by id
// @route   GET /api/slots/:id
// @access  Public
const getSlotById = asyncHandler(async (req, res) => {
  const slot = await Slot.findById(req.params.id).populate('service', 'name price duration');
  if (!slot) throw new ApiError(404, 'Slot not found.');
  res.status(200).json(new ApiResponse(200, { slot }));
});

module.exports = { getAvailableSlots, getSlotById };
