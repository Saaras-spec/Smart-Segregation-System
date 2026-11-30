const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Collection',
      default: null,
    },
    type: {
      type: String,
      enum: ['earn', 'redeem'],
      required: true,
      default: 'earn',
    },
    amount: {
      type: Number,
      required: true,
      min: [0, 'Transaction amount cannot be negative'],
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Guarantee at most one earning transaction per collection (ignores redeem rows where collectionId is null)
transactionSchema.index(
  { collectionId: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: {
      collectionId: { $type: 'objectId' },
      type: 'earn',
    },
  }
);
transactionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
