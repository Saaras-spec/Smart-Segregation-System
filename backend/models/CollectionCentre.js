const mongoose = require('mongoose');

const collectionCentreSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Centre name is required'],
      trim: true,
      maxlength: [120, 'Centre name cannot exceed 120 characters'],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      maxlength: [250, 'Address cannot exceed 250 characters'],
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true,
      maxlength: [30, 'Contact number cannot exceed 30 characters'],
    },
    operatingHours: {
      type: String,
      required: [true, 'Operating hours are required'],
      trim: true,
      maxlength: [100, 'Operating hours cannot exceed 100 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

collectionCentreSchema.index({ isActive: 1 });

module.exports = mongoose.model('CollectionCentre', collectionCentreSchema);
