require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Device = require('../models/Device');
const GPS = require('../models/GPS');
const { getLiveLocation, updateDeviceLocation, getRouteHistory } = require('../controllers/gpsController');

const runTests = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crutchiq';
    console.log(`Connecting to MongoDB at: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    console.log('\n--- 1. Clearing Existing GPS Records ---');
    await GPS.deleteMany({});
    console.log('GPS collection cleared.');

    console.log('\n--- 2. Finding Seeded Patient User & Device ---');
    const user = await User.findOne({ email: 'arjun@apollo.in' });
    if (!user) {
      throw new Error('Patient user arjun@apollo.in not found. Run seed script first.');
    }
    console.log(`Found patient: ${user.name} (${user._id})`);

    const device = await Device.findOne({ serial: 'CIQ-2024-A-00187' });
    if (!device) {
      throw new Error('Device CIQ-2024-A-00187 not found. Run seed script first.');
    }
    console.log(`Found device: ${device.serial} (Assigned to: ${device.assignedTo})`);

    // Helper to create mock res object
    const createMockRes = () => {
      const res = {};
      res.status = (code) => {
        res.statusCode = code;
        return res;
      };
      res.json = (data) => {
        res.jsonData = data;
        return res;
      };
      return res;
    };

    console.log('\n--- 3. Testing POST /api/gps/location (Point 1) ---');
    const req1 = {
      body: {
        deviceSerial: 'CIQ-2024-A-00187',
        latitude: 13.083058,
        longitude: 80.270393,
        speed: 0.7
      }
    };
    const res1 = createMockRes();
    await updateDeviceLocation(req1, res1, (err) => { if (err) console.error(err); });
    console.log('Response Status:', res1.statusCode || 200);
    console.log('Response Body:', res1.jsonData);

    console.log('\n--- 4. Testing POST /api/gps/location (Point 2) ---');
    // Simulate a second update 1 minute later
    const req2 = {
      body: {
        deviceSerial: 'CIQ-2024-A-00187',
        latitude: 13.084100,
        longitude: 80.271400,
        speed: 1.2
      }
    };
    const res2 = createMockRes();
    await updateDeviceLocation(req2, res2, (err) => { if (err) console.error(err); });
    console.log('Response Status:', res2.statusCode || 200);
    console.log('Response Body:', res2.jsonData);

    // Let's modify the second point's timestamp to be slightly later to ensure chronological sorting works
    const gpsPoints = await GPS.find({ userId: user._id }).sort({ timestamp: 1 });
    if (gpsPoints.length >= 2) {
      gpsPoints[1].timestamp = new Date(gpsPoints[0].timestamp.getTime() + 5 * 60 * 1000); // 5 min later
      await gpsPoints[1].save();
    }

    console.log('\n--- 5. Testing GET /api/gps/live ---');
    const reqLive = {
      user: { id: user._id }
    };
    const resLive = createMockRes();
    await getLiveLocation(reqLive, resLive, (err) => { if (err) console.error(err); });
    console.log('Response Body:', resLive.jsonData);
    if (resLive.jsonData.success && resLive.jsonData.coords.latitude === 13.0841) {
      console.log('✅ GET /api/gps/live successfully returned the latest stored coordinates!');
    } else {
      console.log('❌ GET /api/gps/live failed to return the latest coordinates.');
    }

    console.log('\n--- 6. Testing GET /api/gps/history (Default) ---');
    const reqHist = {
      user: { id: user._id },
      query: {}
    };
    const resHist = createMockRes();
    await getRouteHistory(reqHist, resHist, (err) => { if (err) console.error(err); });
    console.log('Response Body:', JSON.stringify(resHist.jsonData, null, 2));
    if (resHist.jsonData.success && resHist.jsonData.history && resHist.jsonData.history.length > 0) {
      console.log('✅ GET /api/gps/history returned structured history successfully!');
    } else {
      console.log('❌ GET /api/gps/history failed.');
    }

    console.log('\n--- 7. Testing GET /api/gps/history?latest=true ---');
    const reqHistLatest = {
      user: { id: user._id },
      query: { latest: 'true' }
    };
    const resHistLatest = createMockRes();
    await getRouteHistory(reqHistLatest, resHistLatest, (err) => { if (err) console.error(err); });
    console.log('Response Body:', JSON.stringify(resHistLatest.jsonData, null, 2));
    if (resHistLatest.jsonData.success && resHistLatest.jsonData.route && resHistLatest.jsonData.route.coordinates) {
      console.log('✅ GET /api/gps/history?latest=true returned detailed route coordinates successfully!');
    } else {
      console.log('❌ GET /api/gps/history?latest=true failed.');
    }

  } catch (error) {
    console.error('Test Execution Failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB.');
  }
};

runTests();
