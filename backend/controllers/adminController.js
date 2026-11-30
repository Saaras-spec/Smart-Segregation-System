const Collection = require('../models/Collection');
const CollectionCentre = require('../models/CollectionCentre');
const RewardRule = require('../models/RewardRule');
const User = require('../models/User');
const { getActiveRewardRules } = require('../services/rewardService');

/**
 * GET /api/admin/overview
 * Returns system-wide metrics, user directory, and current reward rules.
 */
const getAdminOverview = async (req, res, next) => {
  try {
    const [
      totalCitizens,
      totalOperators,
      totalCentres,
      collectionStats,
      users,
      rewardRules,
    ] = await Promise.all([
      User.countDocuments({ role: 'citizen' }),
      User.countDocuments({ role: 'operator' }),
      CollectionCentre.countDocuments(),
      Collection.aggregate([
        { $match: { status: 'completed' } },
        {
          $group: {
            _id: null,
            totalCompletedCollections: { $sum: 1 },
            totalWasteCollected: { $sum: '$totalWeight' },
            totalCoinsDistributed: { $sum: '$totalCoins' },
          },
        },
      ]),
      User.find()
        .select('name email role centreId createdAt')
        .populate('centreId', 'name')
        .sort({ createdAt: -1 }),
      getActiveRewardRules(),
    ]);

    const stats = collectionStats[0] || {
      totalCompletedCollections: 0,
      totalWasteCollected: 0,
      totalCoinsDistributed: 0,
    };

    res.status(200).json({
      success: true,
      metrics: {
        totalCitizens,
        totalOperators,
        totalCentres,
        totalCompletedCollections: stats.totalCompletedCollections,
        totalWasteCollected:
          Math.round(stats.totalWasteCollected * 100) / 100,
        totalCoinsDistributed:
          Math.round(stats.totalCoinsDistributed * 100) / 100,
      },
      users,
      rewardRules: {
        plasticRate: rewardRules.plasticRate,
        metalRate: rewardRules.metalRate,
        generalRate: rewardRules.generalRate,
        updatedAt: rewardRules.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/admin/reward-rules
 * Admin updates configurable Green Coin reward rates per kg.
 */
const updateRewardRules = async (req, res, next) => {
  try {
    const plasticRate = Number(req.body.plasticRate);
    const metalRate = Number(req.body.metalRate);
    const generalRate = Number(req.body.generalRate);

    if (
      !Number.isFinite(plasticRate) ||
      !Number.isFinite(metalRate) ||
      !Number.isFinite(generalRate) ||
      plasticRate < 0 ||
      metalRate < 0 ||
      generalRate < 0
    ) {
      res.status(400);
      return next(new Error('All reward rates must be non-negative numbers'));
    }

    let rule = await RewardRule.findOne().sort({ updatedAt: -1 });
    if (!rule) {
      rule = new RewardRule();
    }

    rule.plasticRate = plasticRate;
    rule.metalRate = metalRate;
    rule.generalRate = generalRate;
    rule.updatedBy = req.user._id;
    await rule.save();

    res.status(200).json({
      success: true,
      message: 'Reward rates updated successfully',
      rewardRules: {
        plasticRate: rule.plasticRate,
        metalRate: rule.metalRate,
        generalRate: rule.generalRate,
        updatedAt: rule.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminOverview,
  updateRewardRules,
};
