const express = require('express');
const {
  getRewardRates,
  searchCitizen,
  submitCollection,
  getOperatorCollections,
  getMyCollections,
  getAllCollectionsAdmin,
} = require('../controllers/collectionController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { uploadWasteImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/rates', protect, getRewardRates);
router.get(
  '/search-citizen',
  protect,
  authorizeRoles('operator', 'admin'),
  searchCitizen
);
router.post(
  '/',
  protect,
  authorizeRoles('operator'),
  uploadWasteImage.single('image'),
  submitCollection
);
router.get(
  '/operator',
  protect,
  authorizeRoles('operator'),
  getOperatorCollections
);
router.get('/my', protect, authorizeRoles('citizen'), getMyCollections);
router.get('/admin', protect, authorizeRoles('admin'), getAllCollectionsAdmin);

module.exports = router;
