const logger = require('../config/logger');

/**
 * Generate a mock fall prediction based on raw accelerometer and force data.
 */
const predictFall = (telemetry) => {
  const accel = telemetry.accel || { x: 0, y: 0, z: 9.8 };
  const pressure = telemetry.pressure !== undefined ? telemetry.pressure : 45.0;

  // Calculate accelerometer magnitude
  const mag = Math.sqrt(accel.x ** 2 + accel.y ** 2 + accel.z ** 2);

  // If acceleration is extremely high (impact) or very low (free fall), trigger fall prediction
  const isHighImpact = mag > 15.0 || mag < 3.0;
  const isPressureDrop = pressure < 10.0;

  const fallDetected = telemetry.fallDetected || (isHighImpact && isPressureDrop) || Math.random() < 0.02;
  const confidence = fallDetected ? +(85 + Math.random() * 14).toFixed(1) : +(90 + Math.random() * 9).toFixed(1);
  const severity = fallDetected ? (mag > 18.0 ? 'critical' : 'high') : 'low';

  logger.debug(`[Mock Predictor] Fall Check: detected=%s, confidence=%d%, severity=%s`, fallDetected, confidence, severity);

  return {
    fallDetected,
    confidence,
    severity
  };
};

/**
 * Classify user activity and predict risk based on telemetry inputs.
 */
const predictActivity = (telemetry) => {
  const accel = telemetry.accel || { x: 0, y: 0, z: 9.8 };
  const pressure = telemetry.pressure !== undefined ? telemetry.pressure : 45.0;
  const pulse = telemetry.pulse || 75;

  let activity = 'Standing';
  let confidence = 90.0;
  let fallRisk = 10;

  const accelMag = Math.sqrt(accel.x ** 2 + accel.y ** 2 + accel.z ** 2);
  const isMoving = accelMag > 10.5 || accelMag < 9.1;

  if (telemetry.fallDetected) {
    activity = 'Fall';
    confidence = 99.0;
    fallRisk = 100;
  } else if (isMoving && pressure > 20) {
    activity = 'Walking';
    confidence = +(88 + Math.random() * 10).toFixed(1);
    fallRisk = Math.floor(Math.random() * 20 + 10); // 10% - 30% risk during walking
  } else if (pressure <= 5 && pulse < 70) {
    activity = 'Resting';
    confidence = +(95 + Math.random() * 4).toFixed(1);
    fallRisk = Math.floor(Math.random() * 5); // 0% - 5% risk resting
  } else if (pressure <= 5) {
    activity = 'Sitting';
    confidence = +(92 + Math.random() * 7).toFixed(1);
    fallRisk = Math.floor(Math.random() * 8); // 0% - 8% risk sitting
  } else {
    activity = 'Standing';
    confidence = +(90 + Math.random() * 8).toFixed(1);
    fallRisk = Math.floor(Math.random() * 10 + 5); // 5% - 15% risk standing
  }

  return {
    activity,
    confidence,
    fallRisk
  };
};

module.exports = {
  predictFall,
  predictActivity
};
