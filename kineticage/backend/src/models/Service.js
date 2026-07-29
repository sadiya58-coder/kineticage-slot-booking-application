const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      unique: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: 160,
    },
    category: {
      type: String,
      enum: ['Fitness', 'Therapy', 'Consultation', 'Training'],
      default: 'Fitness',
    },
    duration: {
      type: Number, // minutes
      required: true,
      default: 45,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    icon: {
      type: String, // icon key used by the frontend (e.g. "yoga", "physio")
      default: 'wellness',
    },
    image: {
      type: String,
      default: '',
    },
    capacityPerSlot: {
      type: Number,
      default: 1,
      min: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);
