const express = require('express');
const { getRehabSummary, getTodayGoals, toggleGoal, addGoal } = require('../controllers/rehabController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/summary', getRehabSummary);
router.get('/goals', getTodayGoals);
router.put('/goals/:goalId', toggleGoal);
router.post('/goals', addGoal);

module.exports = router;
