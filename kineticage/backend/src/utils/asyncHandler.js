/**
 * Wraps an async Express route handler and forwards any thrown error to next(),
 * so we don't need try/catch in every controller (DRY).
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
