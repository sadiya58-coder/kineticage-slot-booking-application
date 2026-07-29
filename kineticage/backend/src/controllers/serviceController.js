const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Service = require('../models/Service');

// @desc    Get all active services
// @route   GET /api/services
// @access  Public
const getServices = asyncHandler(async (req, res) => {
  const services = await Service.find({ isActive: true }).sort({ name: 1 });
  res.status(200).json(new ApiResponse(200, { services, count: services.length }));
});

// @desc    Get single service by slug or id
// @route   GET /api/services/:idOrSlug
// @access  Public
const getServiceByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? { _id: idOrSlug } : { slug: idOrSlug };

  const service = await Service.findOne({ ...query, isActive: true });
  if (!service) {
    throw new ApiError(404, 'Service not found.');
  }
  res.status(200).json(new ApiResponse(200, { service }));
});

// @desc    Create a service
// @route   POST /api/services
// @access  Private/Admin
const createService = asyncHandler(async (req, res) => {
  const service = await Service.create(req.body);
  res.status(201).json(new ApiResponse(201, { service }, 'Service created'));
});

// @desc    Update a service
// @route   PUT /api/services/:id
// @access  Private/Admin
const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!service) throw new ApiError(404, 'Service not found.');
  res.status(200).json(new ApiResponse(200, { service }, 'Service updated'));
});

// @desc    Deactivate (soft delete) a service
// @route   DELETE /api/services/:id
// @access  Private/Admin
const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!service) throw new ApiError(404, 'Service not found.');
  res.status(200).json(new ApiResponse(200, null, 'Service deactivated'));
});

module.exports = { getServices, getServiceByIdOrSlug, createService, updateService, deleteService };
