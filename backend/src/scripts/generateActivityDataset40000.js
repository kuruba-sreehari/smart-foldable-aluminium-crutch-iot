const fs = require('fs');
const path = require('path');
const logger = require('../config/logger');

// Box-Muller transform for Gaussian (Normal) distribution noise
const randn = (mean = 0, std = 1) => {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  const num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return num * std + mean;
};

// Helper for choosing dynamic signs
const randomSign = () => (Math.random() > 0.5 ? 1 : -1);

// Helper for bounding/clipping ranges
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

// Helper to get random number in range
const randomRange = (min, max) => {
  return +(Math.random() * (max - min) + min).toFixed(3);
};

const generateLargeDataset = () => {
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

    // Maintain running sensor drift variables (accumulated random walk)
    let driftAccX = 0;
    let driftAccY = 0;
    let driftAccZ = 0;
    let driftGyroX = 0;
    let driftGyroY = 0;
    let driftGyroZ = 0;

    const updateDrifts = () => {
      driftAccX += (Math.random() - 0.5) * 0.0001;
      driftAccY += (Math.random() - 0.5) * 0.0001;
      driftAccZ += (Math.random() - 0.5) * 0.0001;
      driftGyroX += (Math.random() - 0.5) * 0.0002;
      driftGyroY += (Math.random() - 0.5) * 0.0002;
      driftGyroZ += (Math.random() - 0.5) * 0.0002;

      // Keep drifts bounded to realistic maximums
      driftAccX = clamp(driftAccX, -0.3, 0.3);
      driftAccY = clamp(driftAccY, -0.3, 0.3);
      driftAccZ = clamp(driftAccZ, -0.3, 0.3);
      driftGyroX = clamp(driftGyroX, -0.5, 0.5);
      driftGyroY = clamp(driftGyroY, -0.5, 0.5);
      driftGyroZ = clamp(driftGyroZ, -0.5, 0.5);
    };

    // --- 1. WALKING (10,000 Records) ---
    // Simulating rehabilitation speeds:
    // - Slow (50%): feeble strides, lower dynamic peaks
    // - Medium (35%): standard rhythmic gate
    // - Fast (15%): hasty movement, higher forces
    for (let i = 0; i < 10000; i++) {
      updateDrifts();
      const speedRoll = Math.random();
      
      let baseAccX = 0, baseAccY = 0, baseAccZ = 9.81;
      let stdAcc = 0.5, stdGyro = 1.0;
      let minPressure = 20, maxPressure = 50;
      let minPulse = 68, maxPulse = 85;
      let minDistance = 5, maxDistance = 20;

      if (speedRoll < 0.5) {
        // Slow walk
        stdAcc = 0.45;
        stdGyro = 0.8;
        minPressure = 18;
        maxPressure = 45;
        minPulse = 70;
        maxPulse = 85;
      } else if (speedRoll < 0.85) {
        // Medium walk
        stdAcc = 0.95;
        stdGyro = 1.8;
        minPressure = 25;
        maxPressure = 65;
        minPulse = 80;
        maxPulse = 100;
        minDistance = 6;
        maxDistance = 28;
      } else {
        // Fast walk
        stdAcc = 1.8;
        stdGyro = 3.5;
        minPressure = 40;
        maxPressure = 90;
        minPulse = 95;
        maxPulse = 118;
        minDistance = 8;
        maxDistance = 35;
      }

      const accX = +(randn(baseAccX, stdAcc) + driftAccX).toFixed(3);
      const accY = +(randn(baseAccY, stdAcc) + driftAccY).toFixed(3);
      const accZ = +(randn(baseAccZ, stdAcc * 1.2) + driftAccZ).toFixed(3);

      const gyroX = +(randn(0, stdGyro) + driftGyroX).toFixed(3);
      const gyroY = +(randn(0, stdGyro) + driftGyroY).toFixed(3);
      const gyroZ = +(randn(0, stdGyro) + driftGyroZ).toFixed(3);

      const pressure = +clamp(randn((minPressure + maxPressure) / 2, (maxPressure - minPressure) / 4), 0, 150).toFixed(1);
      const distance = +clamp(randn((minDistance + maxDistance) / 2, (maxDistance - minDistance) / 4), 1, 60).toFixed(1);
      const temperature = +randn(36.4, 0.3).toFixed(2);
      const pulse = Math.round(randn((minPulse + maxPulse) / 2, (maxPulse - minPulse) / 4));
      const battery = Math.floor(Math.random() * (100 - 15) + 15);

      const row = [accX, accY, accZ, gyroX, gyroY, gyroZ, pressure, distance, temperature, pulse, battery, 'Walking'];
      csvLines.push(row.join(','));
    }

    // --- 2. STANDING (10,000 Records) ---
    // Simulating elderly standing balance:
    // - Stable stance (80%): very minor drift, small micro-adjustments
    // - Swaying/Tremor standing (20%): dynamic sway, higher noise
    for (let i = 0; i < 10000; i++) {
      updateDrifts();
      const swayRoll = Math.random();

      let stdAcc = 0.08, stdGyro = 0.12;
      let minPressure = 15, maxPressure = 35;
      let minPulse = 65, maxPulse = 78;

      if (swayRoll > 0.8) {
        // Swaying stance
        stdAcc = 0.4;
        stdGyro = 0.6;
        minPressure = 10;
        maxPressure = 45;
        minPulse = 70;
        maxPulse = 86;
      }

      const accX = +(randn(0, stdAcc) + driftAccX).toFixed(3);
      const accY = +(randn(0, stdAcc) + driftAccY).toFixed(3);
      const accZ = +(randn(9.81, stdAcc) + driftAccZ).toFixed(3);

      const gyroX = +(randn(0, stdGyro) + driftGyroX).toFixed(3);
      const gyroY = +(randn(0, stdGyro) + driftGyroY).toFixed(3);
      const gyroZ = +(randn(0, stdGyro) + driftGyroZ).toFixed(3);

      const pressure = +clamp(randn((minPressure + maxPressure) / 2, (maxPressure - minPressure) / 4), 0, 100).toFixed(1);
      const distance = +clamp(randn(0.8, 0.4), 0, 5).toFixed(1);
      const temperature = +randn(36.4, 0.2).toFixed(2);
      const pulse = Math.round(randn((minPulse + maxPulse) / 2, (maxPulse - minPulse) / 4));
      const battery = Math.floor(Math.random() * (100 - 15) + 15);

      const row = [accX, accY, accZ, gyroX, gyroY, gyroZ, pressure, distance, temperature, pulse, battery, 'Standing'];
      csvLines.push(row.join(','));
    }

    // --- 3. SITTING (10,000 Records) ---
    // Crutch placed aside or resting:
    // - Tilted stable rest (70%): steady tilt values on gravity vector
    // - Lying flat on floor (25%): horizontal rest
    // - Dynamic adjustments (5%): fidgeting/relocating crutch
    for (let i = 0; i < 10000; i++) {
      updateDrifts();
      const sitRoll = Math.random();

      let baseAccX = 0, baseAccY = 0, baseAccZ = 9.81;
      let stdAcc = 0.02, stdGyro = 0.02;
      let minPressure = 0, maxPressure = 1;
      let minPulse = 58, maxPulse = 72; // lower resting heart rate
      let distance = 0.5;

      if (sitRoll < 0.70) {
        // Tilted rest
        baseAccX = randomRange(-4.5, 4.5);
        baseAccY = randomRange(-4.5, 4.5);
        baseAccZ = Math.sqrt(Math.max(0, 96.2 - baseAccX**2 - baseAccY**2)) * randomSign();
        stdAcc = 0.05;
        distance = randomRange(5, 40);
      } else if (sitRoll < 0.95) {
        // Lying flat (e.g. Z axis near 0, X or Y near 9.8)
        baseAccX = 9.81 * randomSign();
        baseAccY = randomRange(-1, 1);
        baseAccZ = randomRange(-1, 1);
        stdAcc = 0.03;
        distance = randomRange(0, 2);
      } else {
        // Fidgeting sitting
        stdAcc = 0.6;
        stdGyro = 1.0;
        minPressure = 0;
        maxPressure = 6;
        minPulse = 62;
        maxPulse = 78;
        distance = randomRange(1, 15);
      }

      const accX = +(randn(baseAccX, stdAcc) + driftAccX).toFixed(3);
      const accY = +(randn(baseAccY, stdAcc) + driftAccY).toFixed(3);
      const accZ = +(randn(baseAccZ, stdAcc) + driftAccZ).toFixed(3);

      const gyroX = +(randn(0, stdGyro) + driftGyroX).toFixed(3);
      const gyroY = +(randn(0, stdGyro) + driftGyroY).toFixed(3);
      const gyroZ = +(randn(0, stdGyro) + driftGyroZ).toFixed(3);

      const pressure = +clamp(randn((minPressure + maxPressure) / 2, 0.5), 0, 15).toFixed(1);
      const temperature = +randn(36.1, 0.4).toFixed(2);
      const pulse = Math.round(randn((minPulse + maxPulse) / 2, (maxPulse - minPulse) / 4));
      const battery = Math.floor(Math.random() * (100 - 15) + 15);

      const row = [accX, accY, accZ, gyroX, gyroY, gyroZ, pressure, distance, temperature, pulse, battery, 'Sitting'];
      csvLines.push(row.join(','));
    }

    // --- 4. FALL (10,000 Records) ---
    // Simulating falls:
    // - Hard impact falls (70%): high dynamic accelerations & high impact z-spikes
    // - Slow slide/collapse (30%): lower accelerations (overlapping with walk/stumble)
    for (let i = 0; i < 10000; i++) {
      updateDrifts();
      const fallRoll = Math.random();

      let stdAcc = 4.0, stdGyro = 5.0;
      let baseAccX = 0, baseAccY = 0, baseAccZ = 9.81;
      let minPressure = 0, maxPressure = 4;
      let minPulse = 95, maxPulse = 135; // high heart rate from panic/shock
      let distance = 0.5;

      if (fallRoll < 0.7) {
        // Hard fall
        baseAccX = randomRange(6, 12) * randomSign();
        baseAccY = randomRange(6, 12) * randomSign();
        baseAccZ = randomRange(17, 28);
        stdAcc = 3.5;
        stdGyro = 6.0;
        distance = Math.random() > 0.2 ? randomRange(0, 3) : randomRange(80, 150);
      } else {
        // Soft slide/collapse (High class overlap)
        baseAccX = randomRange(2.5, 6.0) * randomSign();
        baseAccY = randomRange(2.5, 6.0) * randomSign();
        baseAccZ = randomRange(11.5, 16.5);
        stdAcc = 1.5;
        stdGyro = 2.5;
        minPulse = 85;
        maxPulse = 115;
        distance = randomRange(2, 45);
      }

      const accX = +(randn(baseAccX, stdAcc) + driftAccX).toFixed(3);
      const accY = +(randn(baseAccY, stdAcc) + driftAccY).toFixed(3);
      const accZ = +(randn(baseAccZ, stdAcc) + driftAccZ).toFixed(3);

      // Violent rotation
      const gyroX = +(randn(0, stdGyro) + driftGyroX + randomRange(4, 12) * randomSign()).toFixed(3);
      const gyroY = +(randn(0, stdGyro) + driftGyroY + randomRange(4, 12) * randomSign()).toFixed(3);
      const gyroZ = +(randn(0, stdGyro) + driftGyroZ + randomRange(4, 12) * randomSign()).toFixed(3);

      const pressure = +clamp(randn((minPressure + maxPressure) / 2, 0.8), 0, 12).toFixed(1);
      const temperature = +randn(36.4, 0.4).toFixed(2);
      const pulse = Math.round(randn((minPulse + maxPulse) / 2, (maxPulse - minPulse) / 4));
      const battery = Math.floor(Math.random() * (100 - 15) + 15);

      const row = [accX, accY, accZ, gyroX, gyroY, gyroZ, pressure, distance, temperature, pulse, battery, 'Fall'];
      csvLines.push(row.join(','));
    }

    // Shuffle data rows using Fisher-Yates shuffle
    const header = csvLines[0];
    const dataLines = csvLines.slice(1);
    
    logger.info('Shuffling 40,000 generated records...');
    for (let i = dataLines.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [dataLines[i], dataLines[j]] = [dataLines[j], dataLines[i]];
    }

    const outputCsv = [header, ...dataLines].join('\n');
    const outputPath = path.join(__dirname, '../../activity_dataset_40000.csv');

    logger.info('Writing dataset CSV to filesystem...');
    fs.writeFileSync(outputPath, outputCsv, 'utf8');
    logger.info(`Generated 40,000 records successfully! Saved to: ${outputPath}`);
    process.exit(0);
  } catch (err) {
    logger.error('Error generating large activity dataset:', err);
    process.exit(1);
  }
};

generateLargeDataset();
