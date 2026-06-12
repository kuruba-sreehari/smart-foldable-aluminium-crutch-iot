const testIngest = async () => {
  const url = 'http://localhost:5000/api/telemetry/reading';
  
  const payload = {
    deviceSerial: "CIQ-2024-A-00187",
    accel: { x: 0.05, y: -0.1, z: 9.81 },
    gyro: { x: 0.2, y: 0.5, z: -0.1 },
    pressure: 45.5,
    distance: 10.5,
    temperature: 36.6,
    pulse: 78,
    battery: 85,
    fallDetected: false
  };

  console.log("Sending test telemetry reading to Node.js backend...");
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': 'esp32_secret_device_handshake_key_9988'
      },
      body: JSON.stringify(payload)
    });

    console.log(`Node.js Response Status: ${res.status}`);
    const data = await res.json();
    console.log("Response Body:", JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error during ingestion test:", err);
  }
};

testIngest();
