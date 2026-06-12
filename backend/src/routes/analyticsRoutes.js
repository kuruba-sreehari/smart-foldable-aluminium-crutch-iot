const express = require('express');
const { getActivityDistribution, getPredictionsHistory, getFallRiskAssessment } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/activity-distribution', getActivityDistribution);
router.get('/predictions', getPredictionsHistory);
router.get('/fall-risk', getFallRiskAssessment);

module.exports = router;
