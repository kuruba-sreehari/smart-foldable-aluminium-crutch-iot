const mockPredictor = require('./mockPredictor');
const logger = require('../config/logger');

const getMLServiceUrl = () => {
  return process.env.PYTHON_ML_SERVICE_URL || 'http://localhost:8000';
};

/**
 * Predict fall using the Python service, with graceful local fallback.
 */
const getFallPrediction = async (telemetryData) => {
  const serviceUrl = getMLServiceUrl();
  const url = `${serviceUrl}/predict`;

  try {
    logger.debug(`Forwarding telemetry to Python ML Service for fall check at: ${url}`);
    
    // We set a 2-second timeout using AbortController
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 2000);

    const payload = {
      accX: telemetryData.accel?.x !== undefined ? telemetryData.accel.x : 0,
      accY: telemetryData.accel?.y !== undefined ? telemetryData.accel.y : 0,
      accZ: telemetryData.accel?.z !== undefined ? telemetryData.accel.z : 9.8,
      gyroX: telemetryData.gyro?.x !== undefined ? telemetryData.gyro.x : 0,
      gyroY: telemetryData.gyro?.y !== undefined ? telemetryData.gyro.y : 0,
      gyroZ: telemetryData.gyro?.z !== undefined ? telemetryData.gyro.z : 0,
      pressure: telemetryData.pressure !== undefined ? telemetryData.pressure : 0,
      distance: telemetryData.distance !== undefined ? telemetryData.distance : 0,
      temperature: telemetryData.temperature !== undefined ? telemetryData.temperature : 36.5,
      pulse: telemetryData.pulse !== undefined ? telemetryData.pulse : 72,
      battery: telemetryData.battery !== undefined ? telemetryData.battery : 100
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(id);

    if (!response.ok) {
      throw new Error(`ML service returned error HTTP ${response.status}`);
    }

    const data = await response.json();
    logger.info(`Received fall prediction from Python Service: ${JSON.stringify(data)}`);
    return {
      fallDetected: data.activity === 'Fall' || data.fallRisk > 50
    };
  } catch (error) {
    logger.warn(`Python ML Service at ${url} unreachable or returned error. Falling back to local mock predictor. Error: ${error.message}`);
    return mockPredictor.predictFall(telemetryData);
  }
};

/**
 * Predict activity using the Python service, with graceful local fallback.
 */
const getActivityPrediction = async (telemetryData) => {
  const serviceUrl = getMLServiceUrl();
  const url = `${serviceUrl}/predict`;

  try {
    logger.debug(`Forwarding telemetry to Python ML Service for activity classification at: ${url}`);

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 2000);

    const payload = {
      accX: telemetryData.accel?.x !== undefined ? telemetryData.accel.x : 0,
      accY: telemetryData.accel?.y !== undefined ? telemetryData.accel.y : 0,
      accZ: telemetryData.accel?.z !== undefined ? telemetryData.accel.z : 9.8,
      gyroX: telemetryData.gyro?.x !== undefined ? telemetryData.gyro.x : 0,
      gyroY: telemetryData.gyro?.y !== undefined ? telemetryData.gyro.y : 0,
      gyroZ: telemetryData.gyro?.z !== undefined ? telemetryData.gyro.z : 0,
      pressure: telemetryData.pressure !== undefined ? telemetryData.pressure : 0,
      distance: telemetryData.distance !== undefined ? telemetryData.distance : 0,
      temperature: telemetryData.temperature !== undefined ? telemetryData.temperature : 36.5,
      pulse: telemetryData.pulse !== undefined ? telemetryData.pulse : 72,
      battery: telemetryData.battery !== undefined ? telemetryData.battery : 100
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(id);

    if (!response.ok) {
      throw new Error(`ML service returned error HTTP ${response.status}`);
    }

    const data = await response.json();
    logger.info(`Received activity prediction from Python Service: ${JSON.stringify(data)}`);
    return {
      activity: data.activity,
      confidence: data.confidence,
      fallRisk: data.fallRisk
    };
  } catch (error) {
    logger.warn(`Python ML Service at ${url} unreachable or returned error. Falling back to local mock predictor. Error: ${error.message}`);
    return mockPredictor.predictActivity(telemetryData);
  }
};

module.exports = {
  getFallPrediction,
  getActivityPrediction
};
