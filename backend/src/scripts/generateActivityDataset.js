const fs = require('fs');
const path = require('path');
const logger = require('../config/logger');

const randomRange = (min, max) => {
  return +(Math.random() * (max - min) + min).toFixed(3);
};

const randomSign = () => (Math.random() > 0.5 ? 1 : -1);

const generateActivityDataset = () => {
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
      'activity'
    ];

    const csvLines = [columns.join(',')];

    // 1. Generate 1000 Walking records
    for (let i = 0; i < 1000; i++) {
      const accX = randomRange(-2.0, 2.0);
      const accY = randomRange(-2.0, 2.0);
      const accZ = randomRange(7.5, 11.5);
      const gyroX = randomRange(-3.5, 3.5);
      const gyroY = randomRange(-3.5, 3.5);
      const gyroZ = randomRange(-3.5, 3.5);
      const pressure = randomRange(25.0, 75.0);
      const distance = randomRange(5.0, 30.0);
      const temperature = randomRange(35.8, 37.0);
      const pulse = Math.floor(randomRange(75, 100));
      const battery = Math.floor(randomRange(20, 100));

      const row = [accX, accY, accZ, gyroX, gyroY, gyroZ, pressure, distance, temperature, pulse, battery, 'Walking'];
      csvLines.push(row.join(','));
    }

    // 2. Generate 1000 Standing records
    for (let i = 0; i < 1000; i++) {
      const accX = randomRange(-0.3, 0.3);
      const accY = randomRange(-0.3, 0.3);
      const accZ = randomRange(9.6, 10.0);
      const gyroX = randomRange(-0.4, 0.4);
      const gyroY = randomRange(-0.4, 0.4);
      const gyroZ = randomRange(-0.4, 0.4);
      const pressure = randomRange(15.0, 35.0);
      const distance = randomRange(0.0, 2.0);
      const temperature = randomRange(35.8, 37.0);
      const pulse = Math.floor(randomRange(70, 85));
      const battery = Math.floor(randomRange(20, 100));

      const row = [accX, accY, accZ, gyroX, gyroY, gyroZ, pressure, distance, temperature, pulse, battery, 'Standing'];
      csvLines.push(row.join(','));
    }

    // 3. Generate 1000 Sitting records
    // Sitting with crutch resting (no movement, steady tilt, zero pressure)
    for (let i = 0; i < 1000; i++) {
      const accX = randomRange(-4.0, 4.0);
      const accY = randomRange(-4.0, 4.0);
      const accZ = randomRange(5.0, 9.0); // tilted stable vector
      const gyroX = randomRange(-0.1, 0.1);
      const gyroY = randomRange(-0.1, 0.1);
      const gyroZ = randomRange(-0.1, 0.1);
      const pressure = randomRange(0.0, 2.0); // no load on crutch
      const distance = randomRange(0.0, 3.0); // flat or resting close to floor
      const temperature = randomRange(35.5, 36.8);
      const pulse = Math.floor(randomRange(60, 75)); // low resting pulse
      const battery = Math.floor(randomRange(20, 100));

      const row = [accX, accY, accZ, gyroX, gyroY, gyroZ, pressure, distance, temperature, pulse, battery, 'Sitting'];
      csvLines.push(row.join(','));
    }

    // 4. Generate 1000 Fall records
    for (let i = 0; i < 1000; i++) {
      const accX = randomRange(4.0, 12.0) * randomSign();
      const accY = randomRange(4.0, 12.0) * randomSign();
      const accZ = Math.random() > 0.3 ? randomRange(16.0, 28.0) : randomRange(1.0, 4.5);
      const gyroX = randomRange(5.5, 15.0) * randomSign();
      const gyroY = randomRange(5.5, 15.0) * randomSign();
      const gyroZ = randomRange(5.5, 15.0) * randomSign();
      const pressure = randomRange(0.0, 8.0);
      const distance = Math.random() > 0.2 ? randomRange(0.0, 4.0) : randomRange(80.0, 150.0);
      const temperature = randomRange(35.8, 37.0);
      const pulse = Math.floor(randomRange(95, 135)); // high panic heart rate
      const battery = Math.floor(randomRange(20, 100));

      const row = [accX, accY, accZ, gyroX, gyroY, gyroZ, pressure, distance, temperature, pulse, battery, 'Fall'];
      csvLines.push(row.join(','));
    }

    // Shuffle data rows
    const header = csvLines[0];
    const dataLines = csvLines.slice(1);
    for (let i = dataLines.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [dataLines[i], dataLines[j]] = [dataLines[j], dataLines[i]];
    }

    const outputCsv = [header, ...dataLines].join('\n');
    const outputPath = path.join(__dirname, '../../activity_dataset.csv');

    fs.writeFileSync(outputPath, outputCsv, 'utf8');
    logger.info(`Generated 4000 records successfully! Saved to: ${outputPath}`);
    process.exit(0);
  } catch (err) {
    logger.error('Error generating activity dataset:', err);
    process.exit(1);
  }
};

generateActivityDataset();
