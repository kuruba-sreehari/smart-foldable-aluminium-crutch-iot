const mongoose = require('mongoose');

const DailyGoalSchema = new mongoose.Schema({
  task: { type: String, required: true },
  done: { type: Boolean, default: false },
  time: { type: String, required: true } // e.g. "07:30"
});

const ActivityDistributionSchema = new mongoose.Schema({
  walking: { type: Number, default: 0 }, // percentage
  standing: { type: Number, default: 0 },
  sitting: { type: Number, default: 0 },
  resting: { type: Number, default: 0 }
}, { _id: false });

const RehabilitationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: String, required: true, index: true }, // Format: YYYY-MM-DD
  steps: { type: Number, default: 0 },
  distance: { type: Number, default: 0 }, // in km
  activeTime: { type: Number, default: 0 }, // in minutes
  caloriesBurned: { type: Number, default: 0 },
  score: { type: Number, default: 0 }, // out of 100
  dailyGoals: [DailyGoalSchema],
  activitiesDistribution: { 
    type: ActivityDistributionSchema, 
    default: () => ({ walking: 40, standing: 30, sitting: 20, resting: 10 }) 
  }
});

module.exports = mongoose.model('Rehabilitation', RehabilitationSchema);
