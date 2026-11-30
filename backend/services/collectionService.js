const mongoose = require('mongoose');
const Collection = require('../models/Collection');
const CollectionCentre = require('../models/CollectionCentre');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Wallet = require('../models/Wallet');
const { getActiveRewardRules, calculateReward } = require('./rewardService');

const persistCollectionRecords = async ({
  citizen,
  centre,
  operator,
  reward,
  imageUrl,
  idempotencyKey,
  session,
}) => {
  const sessionOpts = session ? { session } : {};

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
    sessionOpts
  );

  const wallet = await Wallet.findOneAndUpdate(
    { userId: citizen._id },
    {
      $inc: {
        balance: reward.totalCoins,
        totalEarned: reward.totalCoins,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true, ...sessionOpts }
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
    sessionOpts
  );

  return {
    collection,
    wallet,
    transaction,
    breakdown: reward.breakdown,
    duplicate: false,
  };
};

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

  const payload = {
    citizen,
    centre,
    operator,
    reward,
    imageUrl,
    idempotencyKey,
  };

  const session = await mongoose.startSession();
  let result = null;

  try {
    await session.withTransaction(async () => {
      result = await persistCollectionRecords({ ...payload, session });
    });
  } catch (error) {
    // Fallback for standalone MongoDB instances that do not support multi-doc transactions
    const isStandaloneError =
      error?.code === 20 ||
      (typeof error?.message === 'string' &&
        error.message.includes('Transaction numbers are only allowed on a replica set'));

    if (isStandaloneError) {
      result = await persistCollectionRecords({ ...payload, session: null });
    } else if (error?.code === 11000 && idempotencyKey) {
      const existing = await Collection.findOne({ idempotencyKey });
      if (existing) {
        const wallet = await Wallet.findOne({ userId: citizen._id });
        return {
          collection: existing,
          wallet,
          duplicate: true,
        };
      }
      throw error;
    } else {
      throw error;
    }
  } finally {
    await session.endSession();
  }

  return result;
};

module.exports = {
  createCollectionAndCreditWallet,
};
