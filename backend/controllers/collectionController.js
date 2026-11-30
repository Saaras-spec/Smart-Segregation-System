const mongoose = require('mongoose');
const Collection = require('../models/Collection');
const User = require('../models/User');
const { getActiveRewardRules } = require('../services/rewardService');
const {
  createCollectionAndCreditWallet,
} = require('../services/collectionService');

/**
 * GET /api/collections/rates
 * Returns current reward rates for previewing and display.
 */
const getRewardRates = async (req, res, next) => {
  try {
    const rules = await getActiveRewardRules();
    res.status(200).json({
      success: true,
      rates: {
        plasticRate: rules.plasticRate,
        metalRate: rules.metalRate,
        generalRate: rules.generalRate,
        updatedAt: rules.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/collections/search-citizen?q=...
 * Operator searches for a registered citizen by email or user ID.
 */
const searchCitizen = async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) {
      return res.status(200).json({ success: true, citizens: [] });
    }

    const conditions = [{ email: { $regex: q, $options: 'i' } }];
    if (mongoose.Types.ObjectId.isValid(q)) {
      conditions.push({ _id: q });
    }

    const citizens = await User.find({
      role: 'citizen',
      $or: conditions,
    })
      .select('name email createdAt')
      .limit(10);

    res.status(200).json({ success: true, citizens });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/collections
 * Operator submits a new waste collection for a citizen.
 */
const submitCollection = async (req, res, next) => {
  try {
    const {
      citizenId,
      plasticWeight,
      metalWeight,
      generalWeight,
      idempotencyKey,
    } = req.body;

    if (!citizenId) {
      res.status(400);
      return next(new Error('citizenId is required'));
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const result = await createCollectionAndCreditWallet({
      citizenId,
      operator: req.user,
      plasticWeight: plasticWeight ?? 0,
      metalWeight: metalWeight ?? 0,
      generalWeight: generalWeight ?? 0,
      idempotencyKey,
      imageUrl,
    });

    res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: result.duplicate
        ? 'Collection already recorded (duplicate request prevented)'
        : 'Collection recorded and Green Coins credited',
      ...result,
    });
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode);
    }
    next(error);
  }
};

/**
 * GET /api/collections/operator
 * Returns today's stats and recent collections for the operator's assigned centre.
 */
const getOperatorCollections = async (req, res, next) => {
  try {
    if (!req.user.centreId) {
      return res.status(200).json({
        success: true,
        todayCount: 0,
        todayWeight: 0,
        collections: [],
      });
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [todayStats, collections] = await Promise.all([
      Collection.aggregate([
        {
          $match: {
            centreId: req.user.centreId,
            status: 'completed',
            createdAt: { $gte: startOfDay },
          },
        },
        {
          $group: {
            _id: null,
            todayCount: { $sum: 1 },
            todayWeight: { $sum: '$totalWeight' },
          },
        },
      ]),
      Collection.find({ centreId: req.user.centreId })
        .populate('userId', 'name email')
        .populate('centreId', 'name')
        .sort({ createdAt: -1 })
        .limit(20),
    ]);

    const stats = todayStats[0] || { todayCount: 0, todayWeight: 0 };

    res.status(200).json({
      success: true,
      todayCount: stats.todayCount,
      todayWeight: Math.round(stats.todayWeight * 100) / 100,
      collections,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/collections/my
 * Citizen views their own private collection history.
 */
const getMyCollections = async (req, res, next) => {
  try {
    const collections = await Collection.find({ userId: req.user._id })
      .populate('centreId', 'name address')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, collections });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/collections/admin
 * Admin views all collection records across all centres.
 */
const getAllCollectionsAdmin = async (req, res, next) => {
  try {
    const collections = await Collection.find()
      .populate('userId', 'name email')
      .populate('centreId', 'name')
      .populate('operatorId', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({ success: true, collections });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRewardRates,
  searchCitizen,
  submitCollection,
  getOperatorCollections,
  getMyCollections,
  getAllCollectionsAdmin,
};
