const Collection = require('../models/Collection');
const CollectionCentre = require('../models/CollectionCentre');
const Transaction = require('../models/Transaction');
const Wallet = require('../models/Wallet');

/**
 * GET /api/wallet/my
 * Returns the authenticated citizen's wallet and transaction history.
 */
const getMyWallet = async (req, res, next) => {
  try {
    let wallet = await Wallet.findOne({ userId: req.user._id });
    if (!wallet) {
      wallet = await Wallet.create({
        userId: req.user._id,
        balance: 0,
        totalEarned: 0,
        totalRedeemed: 0,
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      Transaction.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Transaction.countDocuments({ userId: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      wallet,
      transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/wallet/dashboard
 * Returns citizen dashboard summary: wallet, waste totals, recent collections,
 * and active collection centres.
 */
const getCitizenDashboard = async (req, res, next) => {
  try {
    const [wallet, aggregateStats, recentCollections, activeCentres] =
      await Promise.all([
        Wallet.findOne({ userId: req.user._id }),
        Collection.aggregate([
          {
            $match: {
              userId: req.user._id,
              status: 'completed',
            },
          },
          {
            $group: {
              _id: null,
              totalWasteSubmitted: { $sum: '$totalWeight' },
              completedCollections: { $sum: 1 },
            },
          },
        ]),
        Collection.find({ userId: req.user._id })
          .populate('centreId', 'name address')
          .sort({ createdAt: -1 })
          .limit(5),
        CollectionCentre.find({ isActive: true }).sort({ name: 1 }).limit(6),
      ]);

    const stats = aggregateStats[0] || {
      totalWasteSubmitted: 0,
      completedCollections: 0,
    };

    res.status(200).json({
      success: true,
      wallet: wallet || { balance: 0, totalEarned: 0, totalRedeemed: 0 },
      totalWasteSubmitted: Math.round(stats.totalWasteSubmitted * 100) / 100,
      completedCollections: stats.completedCollections,
      recentCollections,
      activeCentres,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyWallet,
  getCitizenDashboard,
};
