const express = require('express');
const { getLiveLocation, updateDeviceLocation, getRouteHistory } = require('../controllers/gpsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/live', protect, getLiveLocation);
router.post('/location', updateDeviceLocation);
router.get('/history', protect, getRouteHistory);

module.exports = router;
