const fs = require('fs');
const path = require('path');
const logger = require('../config/logger');

// Helper to get random number in range
const randomRange = (min, max) => {
  return +(Math.random() * (max - min) + min).toFixed(3);
};

// Helper to choose random sign
const randomSign = () => (Math.random() > 0.5 ? 1 : -1);

const generateDataset = () => {
  try {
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

    // 1. Generate 1600 Normal records (fallDetected = false)
    // Walking/standing using smart crutches:
    // - Low horizontal accelerations (accX, accY)
    // - Vertical acceleration (accZ) oscillating near gravity (9.81)
    // - Controlled rotational velocities (gyroX, gyroY, gyroZ)
    // - Moderate pressure (crutch support load)
    // - Distance oscillating (moving off and onto ground)
    // - Normal pulse (65 - 95 bpm)
    for (let i = 0; i < 1600; i++) {
      const accX = randomRange(-1.5, 1.5);
      const accY = randomRange(-1.5, 1.5);
      const accZ = randomRange(8.2, 11.2); // centered around 9.8

      const gyroX = randomRange(-2.5, 2.5);
      const gyroY = randomRange(-2.5, 2.5);
      const gyroZ = randomRange(-2.5, 2.5);

      const pressure = randomRange(30.0, 75.0); // 30N to 75N load
      const distance = randomRange(5.0, 25.0); // 5cm to 25cm heights
      const temperature = randomRange(35.8, 37.0); // patient skin/sensor temp
      const pulse = Math.floor(randomRange(68, 92)); // normal walking heart rate
      const battery = Math.floor(randomRange(25, 99));

      const row = [
        accX,
        accY,
        accZ,
        gyroX,
        gyroY,
        gyroZ,
        pressure,
        distance,
        temperature,
        pulse,
        battery,
        'false'
      ];
      csvLines.push(row.join(','));
    }

    // 2. Generate 400 Fall records (fallDetected = true)
    // Fall features:
    // - Violent horizontal spikes (accX, accY)
    // - High impact vertical acceleration (accZ > 16 or < 3 during free-fall)
    // - Rapid violent rotation rates (gyroX, gyroY, gyroZ)
    // - Near-zero pressure (crutch dropped or flat on ground)
    // - Distance near 0 (flat on ground) or very high (dropped/flying)
    // - Elevated pulse due to shock and panic (95 - 135 bpm)
    for (let i = 0; i < 400; i++) {
      // High horizontal impact acceleration
      const accX = randomRange(4.0, 12.0) * randomSign();
      const accY = randomRange(4.0, 12.0) * randomSign();
      
      // Impact spike (e.g. 18N to 28N) or low gravity drop
      const accZ = Math.random() > 0.3 
        ? randomRange(16.0, 26.0) // high vertical impact
        : randomRange(1.0, 4.5);   // near freefall warning

      // Violent rotation rates
      const gyroX = randomRange(5.5, 14.0) * randomSign();
      const gyroY = randomRange(5.5, 14.0) * randomSign();
      const gyroZ = randomRange(5.5, 14.0) * randomSign();

      // Zero or near zero load since crutch is not supporting weight
      const pressure = randomRange(0.0, 8.0);
      
      // Flat on ground or flying
      const distance = Math.random() > 0.2 ? randomRange(0.0, 4.0) : randomRange(80.0, 150.0);
      
      const temperature = randomRange(35.8, 37.0);
      const pulse = Math.floor(randomRange(95, 130)); // elevated heart rate
      const battery = Math.floor(randomRange(25, 99));

      const row = [
        accX,
        accY,
        accZ,
        gyroX,
        gyroY,
        gyroZ,
        pressure,
        distance,
        temperature,
        pulse,
        battery,
        'true'
      ];
      csvLines.push(row.join(','));
    }

    // Shuffle lines to prevent ordering bias during model training (retaining header at index 0)
    const header = csvLines[0];
    const dataLines = csvLines.slice(1);
    
    for (let i = dataLines.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [dataLines[i], dataLines[j]] = [dataLines[j], dataLines[i]];
    }

    const shuffledCsvContent = [header, ...dataLines].join('\n');
    const outputPath = path.join(__dirname, '../../telemetry_dataset_2000.csv');

    fs.writeFileSync(outputPath, shuffledCsvContent, 'utf8');
    logger.info(`Generated 2000 records successfully! Saved to: ${outputPath}`);
    process.exit(0);
  } catch (err) {
    logger.error('Error generating telemetry dataset:', err);
    process.exit(1);
  }
};

generateDataset();
