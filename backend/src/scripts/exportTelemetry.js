require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Telemetry = require('../models/Telemetry');
const logger = require('../config/logger');

const exportTelemetry = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crutchiq';
    logger.info(`Connecting to database for export: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    logger.info('Fetching telemetry data from MongoDB...');
    const readings = await Telemetry.find({}).sort({ timestamp: 1 });

    logger.info(`Found ${readings.length} telemetry records. Generating CSV content...`);

    const columns = [
      'accX',
      'accY',
      'accZ',
      'gyroX',
      'gyroY',
      'gyroZ',
      'pressure',
      'distance',
      'temperature',
      'pulse',
      'battery',
      'fallDetected'
    ];

    const csvLines = [columns.join(',')];

    for (const r of readings) {
      const row = [
        r.accel?.x !== undefined ? r.accel.x : 0,
        r.accel?.y !== undefined ? r.accel.y : 0,
        r.accel?.z !== undefined ? r.accel.z : 9.8,
        r.gyro?.x !== undefined ? r.gyro.x : 0,
        r.gyro?.y !== undefined ? r.gyro.y : 0,
        r.gyro?.z !== undefined ? r.gyro.z : 0,
        r.pressure !== undefined ? r.pressure : 0,
        r.distance !== undefined ? r.distance : 0,
        r.temperature !== undefined ? r.temperature : 36.5,
        r.pulse !== undefined ? r.pulse : 72,
        r.battery !== undefined ? r.battery : 100,
        r.fallDetected !== undefined ? r.fallDetected : false
      ];
      csvLines.push(row.join(','));
    }

    const csvContent = csvLines.join('\n');
    const outputPath = path.join(__dirname, '../../telemetry_dataset.csv');

    fs.writeFileSync(outputPath, csvContent, 'utf8');
    logger.info(`Success! Telemetry dataset successfully exported to: ${outputPath}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error('Error exporting telemetry to CSV: ', error);
    process.exit(1);
  }
};

exportTelemetry();
