const express = require('express');
const { getAssignedDevice, registerDevice, calibrateDevice, updateFirmware, getBatteryHistory } = require('../controllers/deviceController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getAssignedDevice);
router.post('/register', registerDevice);
router.post('/calibrate', calibrateDevice);
router.post('/update-firmware', updateFirmware);
router.get('/battery-history', getBatteryHistory);

module.exports = router;
