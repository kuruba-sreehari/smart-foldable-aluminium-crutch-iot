const express = require('express');
const { 
  triggerManualSOS, 
  getEmergencyHistory, 
  resolveAlert, 
  getEmergencyContacts, 
  addEmergencyContact, 
  editEmergencyContact, 
  deleteEmergencyContact 
} = require('../controllers/emergencyController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/sos', triggerManualSOS);
router.get('/history', getEmergencyHistory);
router.put('/resolve/:id', restrictTo('caregiver', 'doctor', 'admin'), resolveAlert);

router.route('/contacts')
  .get(getEmergencyContacts)
  .post(addEmergencyContact);

router.route('/contacts/:id')
  .put(editEmergencyContact)
  .delete(deleteEmergencyContact);

module.exports = router;
