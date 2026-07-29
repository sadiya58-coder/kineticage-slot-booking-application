const express = require('express');
const { getAvailableSlots, getSlotById } = require('../controllers/slotController');

const router = express.Router();

router.get('/', getAvailableSlots);
router.get('/:id', getSlotById);

module.exports = router;
