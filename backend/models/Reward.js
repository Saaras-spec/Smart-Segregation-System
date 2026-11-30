const mongoose = require('mongoose');

const rewardSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Reward name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Reward description is required'],
      trim: true,
    },
    requiredCoins: {
      type: Number,
      required: [true, 'Required coins amount is required'],
      min: [1, 'Required coins must be at least 1'],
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

module.exports = mongoose.model('Reward', rewardSchema);
