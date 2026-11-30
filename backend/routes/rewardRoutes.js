const express = require('express');
const { getRewardsCatalogue } = require('../controllers/rewardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getRewardsCatalogue);

module.exports = router;
