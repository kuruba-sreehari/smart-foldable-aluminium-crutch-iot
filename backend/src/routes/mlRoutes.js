const express = require('express');
const { predictFall, predictActivity } = require('../controllers/mlController');

const router = express.Router();

router.post('/predict-fall', predictFall);
router.post('/predict-activity', predictActivity);

module.exports = router;
