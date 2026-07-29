const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
      index: true,
    },
    date: {
      type: Date, // stored as start-of-day (00:00:00) for easy range queries
      required: true,
      index: true,
    },
    startTime: {
      type: String, // "HH:mm" 24-hour format
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    bookedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate slot creation for the same service/date/time.
slotSchema.index({ service: 1, date: 1, startTime: 1 }, { unique: true });

// Virtual: is this slot still available for booking?
slotSchema.virtual('isFull').get(function isFull() {
  return this.bookedCount >= this.capacity;
});

slotSchema.set('toJSON', { virtuals: true });
slotSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Slot', slotSchema);
