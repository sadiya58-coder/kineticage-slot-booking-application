const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  getServices,
  getServiceByIdOrSlug,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');

const router = express.Router();

router.get('/', getServices);
router.get('/:idOrSlug', getServiceByIdOrSlug);

router.post('/', protect, authorize('admin'), createService);
router.put('/:id', protect, authorize('admin'), updateService);
router.delete('/:id', protect, authorize('admin'), deleteService);

module.exports = router;
