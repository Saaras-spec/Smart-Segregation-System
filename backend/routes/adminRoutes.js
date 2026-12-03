const express = require('express');
const {
  getAdminOverview,
  updateRewardRules,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('operator'));

router.get('/overview', getAdminOverview);
router.put('/reward-rules', updateRewardRules);

module.exports = router;
