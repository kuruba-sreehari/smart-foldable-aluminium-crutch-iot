const mongoose = require('mongoose');

const MLPredictionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  timestamp: { type: Date, default: Date.now, index: true },
  activity: { 
    type: String, 
    enum: ['Walking', 'Standing', 'Sitting', 'Resting', 'Fall'], 
    required: true 
  },
  confidence: { type: Number, required: true, min: 0, max: 100 }, // percentage
  fallRisk: { type: Number, required: true, min: 0, max: 100 } // percentage
});

module.exports = mongoose.model('MLPrediction', MLPredictionSchema);
