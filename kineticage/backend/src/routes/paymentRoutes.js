const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getMyPayments, getPaymentById, markPaymentPaid } = require('../controllers/paymentController');

const router = express.Router();

router.use(protect);

router.get('/my', getMyPayments);
router.get('/:id', getPaymentById);
router.patch('/:id/mark-paid', authorize('admin'), markPaymentPaid);

module.exports = router;
