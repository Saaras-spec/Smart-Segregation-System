const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    centreId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CollectionCentre',
      required: true,
      index: true,
    },
    operatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    plasticWeight: {
      type: Number,
      required: true,
      min: [0, 'Plastic weight cannot be negative'],
    },
    metalWeight: {
      type: Number,
      required: true,
      min: [0, 'Metal weight cannot be negative'],
    },
    generalWeight: {
      type: Number,
      required: true,
      min: [0, 'General waste weight cannot be negative'],
    },
    totalWeight: {
      type: Number,
      required: true,
      min: [0, 'Total weight cannot be negative'],
    },
    totalCoins: {
      type: Number,
      required: true,
      min: [0, 'Total coins cannot be negative'],
    },
    status: {
      type: String,
      enum: ['completed', 'cancelled'],
      default: 'completed',
    },
    imageUrl: {
      type: String,
      default: null,
    },
    idempotencyKey: {
      type: String,
      trim: true,
    },
    measuredAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate submissions with the same idempotencyKey
collectionSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });
collectionSchema.index({ userId: 1, createdAt: -1 });
collectionSchema.index({ centreId: 1, createdAt: -1 });

module.exports = mongoose.model('Collection', collectionSchema);
