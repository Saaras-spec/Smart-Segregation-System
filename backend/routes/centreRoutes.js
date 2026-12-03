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

// Public list of active centres for operator registration dropdown
router.get('/public', getActiveCentres);

// Authenticated citizens/operators/admins can view active centres
router.get('/', protect, getActiveCentres);

// Operator centre management routes
router.get('/admin', protect, authorizeRoles('operator'), getAllCentresAdmin);
router.post('/', protect, authorizeRoles('operator'), createCentre);
router.put('/:id', protect, authorizeRoles('operator'), updateCentre);
router.patch('/:id/status', protect, authorizeRoles('operator'), toggleCentreStatus);
router.patch(
  '/:id/assign-operator',
  protect,
  authorizeRoles('operator'),
  assignOperator
);

module.exports = router;
