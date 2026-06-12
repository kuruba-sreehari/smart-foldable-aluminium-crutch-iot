const mlClient = require('../ml/mlClient');

/**
 * @desc    Predict fall from telemetry body
 * @route   POST /api/ml/predict-fall
 * @access  Public
 */
const predictFall = async (req, res, next) => {
  try {
    const { telemetry } = req.body;
    if (!telemetry) {
      return res.status(400).json({ success: false, message: 'Missing telemetry parameter' });
    }

    const prediction = await mlClient.getFallPrediction(telemetry);
    res.json({
      success: true,
      prediction
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Predict activity classification from telemetry body
 * @route   POST /api/ml/predict-activity
 * @access  Public
 */
const predictActivity = async (req, res, next) => {
  try {
    const { telemetry } = req.body;
    if (!telemetry) {
      return res.status(400).json({ success: false, message: 'Missing telemetry parameter' });
    }

    const prediction = await mlClient.getActivityPrediction(telemetry);
    res.json({
      success: true,
      prediction
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  predictFall,
  predictActivity
};
