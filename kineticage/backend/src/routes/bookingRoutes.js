const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { createBooking, getMyBookings, getBookingById, cancelBooking } = require('../controllers/bookingController');

const router = express.Router();

router.use(protect); // All booking routes require login

router.post(
  '/',
  [
    body('serviceId').notEmpty().withMessage('serviceId is required'),
    body('slotId').notEmpty().withMessage('slotId is required'),
    body('paymentMethod').isIn(['prepaid', 'cod']).withMessage('paymentMethod must be prepaid or cod'),
  ],
  validate,
  createBooking
);

router.get('/my', getMyBookings);
router.get('/:id', getBookingById);
router.patch('/:id/cancel', cancelBooking);

module.exports = router;
