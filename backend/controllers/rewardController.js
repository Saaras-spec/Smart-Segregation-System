const Reward = require('../models/Reward');

const SAMPLE_REWARDS = [
  {
    name: 'Reusable Shopping Bag',
    description:
      'Durable woven cotton tote bag to replace single-use plastic bags.',
    requiredCoins: 50,
    isActive: true,
  },
  {
    name: 'Eco-Friendly Stationery Kit',
    description:
      'Recycled paper notebook and biodegradable bamboo pens.',
    requiredCoins: 80,
    isActive: true,
  },
  {
    name: 'Local Store Discount Coupon',
    description:
      '10% discount voucher redeemable at participating neighbourhood eco-stores.',
    requiredCoins: 120,
    isActive: true,
  },
];

/**
 * GET /api/rewards
 * Returns active catalogue rewards. Seeds sample rewards on first request.
 */
const getRewardsCatalogue = async (req, res, next) => {
  try {
    let rewards = await Reward.find({ isActive: true }).sort({
      requiredCoins: 1,
    });

    if (rewards.length === 0) {
      await Reward.insertMany(SAMPLE_REWARDS);
      rewards = await Reward.find({ isActive: true }).sort({
        requiredCoins: 1,
      });
    }

    res.status(200).json({ success: true, rewards });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRewardsCatalogue };
