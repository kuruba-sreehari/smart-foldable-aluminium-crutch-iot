const express = require('express');
const { getLiveTelemetry, getTelemetryHistory, ingestTelemetry } = require('../controllers/telemetryController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/live', protect, getLiveTelemetry);
router.get('/history', protect, getTelemetryHistory);
router.post('/reading', protect, ingestTelemetry);

module.exports = router;
