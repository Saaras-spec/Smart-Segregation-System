const express = require('express');
const {
  getMyWallet,
  getCitizenDashboard,
} = require('../controllers/walletController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/my', protect, authorizeRoles('citizen'), getMyWallet);
router.get('/dashboard', protect, authorizeRoles('citizen'), getCitizenDashboard);

module.exports = router;
