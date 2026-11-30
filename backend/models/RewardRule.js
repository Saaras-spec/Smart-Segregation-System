const mongoose = require('mongoose');

const rewardRuleSchema = new mongoose.Schema(
  {
    plasticRate: {
      type: Number,
      required: true,
      default: 10,
      min: [0, 'Plastic rate cannot be negative'],
    },
    metalRate: {
      type: Number,
      required: true,
      default: 15,
      min: [0, 'Metal rate cannot be negative'],
    },
    generalRate: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'General waste rate cannot be negative'],
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('RewardRule', rewardRuleSchema);
