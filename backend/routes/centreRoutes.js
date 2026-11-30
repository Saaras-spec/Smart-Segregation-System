const express = require('express');
const {
  getActiveCentres,
  getAllCentresAdmin,
  createCentre,
  updateCentre,
  toggleCentreStatus,
  assignOperator,
} = require('../controllers/centreController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// Authenticated citizens/operators/admins can view active centres
router.get('/', protect, getActiveCentres);

// Admin-only centre management routes
router.get('/admin', protect, authorizeRoles('admin'), getAllCentresAdmin);
router.post('/', protect, authorizeRoles('admin'), createCentre);
router.put('/:id', protect, authorizeRoles('admin'), updateCentre);
router.patch('/:id/status', protect, authorizeRoles('admin'), toggleCentreStatus);
router.patch(
  '/:id/assign-operator',
  protect,
  authorizeRoles('admin'),
  assignOperator
);

module.exports = router;
