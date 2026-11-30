const RewardRule = require('../models/RewardRule');

const roundToTwo = (value) => Math.round(value * 100) / 100;

/**
 * Fetches the active reward rates from RewardRule.
 * If no rule exists yet, creates and returns the default rates:
 * Plastic = 10/kg, Metal = 15/kg, General = 0/kg.
 */
const getActiveRewardRules = async () => {
  let rule = await RewardRule.findOne().sort({ updatedAt: -1 });
  if (!rule) {
    rule = await RewardRule.create({
      plasticRate: 10,
      metalRate: 15,
      generalRate: 0,
    });
  }
  return rule;
};

/**
 * Centralized Green Coins reward calculation.
 * Formula:
 *   Total Coins = (Plastic * Plastic Rate) + (Metal * Metal Rate) + (General * General Rate)
 */
const calculateReward = ({
  plasticWeight,
  metalWeight,
  generalWeight,
  rules,
}) => {
  const plastic = Number(plasticWeight);
  const metal = Number(metalWeight);
  const general = Number(generalWeight);

  if (
    !Number.isFinite(plastic) ||
    !Number.isFinite(metal) ||
    !Number.isFinite(general) ||
    plastic < 0 ||
    metal < 0 ||
    general < 0
  ) {
    const err = new Error('Waste weights must be valid non-negative numbers');
    err.statusCode = 400;
    throw err;
  }

  const totalWeight = roundToTwo(plastic + metal + general);
  if (totalWeight <= 0) {
    const err = new Error('At least one waste category must be greater than 0 kg');
    err.statusCode = 400;
    throw err;
  }

  const plasticCoins = roundToTwo(plastic * rules.plasticRate);
  const metalCoins = roundToTwo(metal * rules.metalRate);
  const generalCoins = roundToTwo(general * rules.generalRate);
  const totalCoins = roundToTwo(plasticCoins + metalCoins + generalCoins);

  return {
    plasticWeight: roundToTwo(plastic),
    metalWeight: roundToTwo(metal),
    generalWeight: roundToTwo(general),
    totalWeight,
    totalCoins,
    breakdown: {
      plasticCoins,
      metalCoins,
      generalCoins,
    },
    ratesUsed: {
      plasticRate: rules.plasticRate,
      metalRate: rules.metalRate,
      generalRate: rules.generalRate,
    },
  };
};

module.exports = {
  getActiveRewardRules,
  calculateReward,
};
