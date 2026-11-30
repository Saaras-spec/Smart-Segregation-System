const mongoose = require('mongoose');
const Collection = require('../models/Collection');
const CollectionCentre = require('../models/CollectionCentre');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Wallet = require('../models/Wallet');
const { getActiveRewardRules, calculateReward } = require('./rewardService');

/**
 * Records a waste collection, calculates Green Coins on the backend,
 * updates the citizen's wallet, and logs an earning transaction atomically.
 */
const createCollectionAndCreditWallet = async ({
  citizenId,
  operator,
  plasticWeight,
  metalWeight,
  generalWeight,
  idempotencyKey,
  imageUrl,
}) => {
  if (!operator.centreId) {
    const err = new Error('Operator is not assigned to any collection centre');
    err.statusCode = 403;
    throw err;
  }

  const centre = await CollectionCentre.findById(operator.centreId);
  if (!centre || !centre.isActive) {
    const err = new Error(
      'Assigned collection centre is inactive or does not exist'
    );
    err.statusCode = 400;
    throw err;
  }

  const citizen = await User.findById(citizenId);
  if (!citizen || citizen.role !== 'citizen') {
    const err = new Error('Registered citizen not found');
    err.statusCode = 404;
    throw err;
  }

  // Prevent duplicate coin credits if the same submission is retried
  if (idempotencyKey) {
    const existing = await Collection.findOne({ idempotencyKey });
    if (existing) {
      const wallet = await Wallet.findOne({ userId: citizen._id });
      return {
        collection: existing,
        wallet,
        duplicate: true,
      };
    }
  }

  const rules = await getActiveRewardRules();
  const reward = calculateReward({
    plasticWeight,
    metalWeight,
    generalWeight,
    rules,
  });

  const session = await mongoose.startSession();
  let result = null;

  try {
    await session.withTransaction(async () => {
      const [collection] = await Collection.create(
        [
          {
            userId: citizen._id,
            centreId: centre._id,
            operatorId: operator._id,
            plasticWeight: reward.plasticWeight,
            metalWeight: reward.metalWeight,
            generalWeight: reward.generalWeight,
            totalWeight: reward.totalWeight,
            totalCoins: reward.totalCoins,
            status: 'completed',
            ...(imageUrl ? { imageUrl } : {}),
            ...(idempotencyKey ? { idempotencyKey } : {}),
            measuredAt: new Date(),
          },
        ],
        { session }
      );

      const wallet = await Wallet.findOneAndUpdate(
        { userId: citizen._id },
        {
          $inc: {
            balance: reward.totalCoins,
            totalEarned: reward.totalCoins,
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true, session }
      );

      const [transaction] = await Transaction.create(
        [
          {
            userId: citizen._id,
            collectionId: collection._id,
            type: 'earn',
            amount: reward.totalCoins,
            description: `Earned ${reward.totalCoins} Green Coins for ${reward.totalWeight} kg waste at ${centre.name}`,
          },
        ],
        { session }
      );

      result = {
        collection,
        wallet,
        transaction,
        breakdown: reward.breakdown,
        duplicate: false,
      };
    });
  } finally {
    await session.endSession();
  }

  return result;
};

module.exports = {
  createCollectionAndCreditWallet,
};
