const Rehabilitation = require('../models/Rehabilitation');
const logger = require('../config/logger');

const getTodayString = () => {
  return new Date().toISOString().split('T')[0];
};

/**
 * @desc    Get weekly & monthly rehab performance summaries
 * @route   GET /api/rehab/summary
 * @access  Private
 */
const getRehabSummary = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // 1. Fetch last 30 days of logs for monthly chart
    const monthlyLogs = await Rehabilitation.find({ userId })
      .sort({ date: 1 })
      .limit(30);

    // Map to monthly format
    const monthlyData = monthlyLogs.map((log, idx) => ({
      day: `Day ${idx + 1}`,
      score: log.score,
      steps: log.steps
    }));

    // 2. Fetch last 7 days of logs for weekly chart
    const weeklyLogs = await Rehabilitation.find({ userId })
      .sort({ date: -1 })
      .limit(7);

    // Sort to ascending order (Mon-Sun)
    weeklyLogs.reverse();

    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyData = weeklyLogs.map(log => {
      const dayName = daysOfWeek[new Date(log.date).getDay()];
      return {
        day: dayName,
        steps: log.steps,
        score: log.score,
        distance: log.distance
      };
    });

    // 3. Compute overall stats
    const averageScore = monthlyLogs.length > 0 
      ? Math.round(monthlyLogs.reduce((acc, log) => acc + log.score, 0) / monthlyLogs.length)
      : 76; // Arjun's default mock score

    const totalSteps = monthlyLogs.reduce((acc, log) => acc + log.steps, 0);
    const recoveryDay = monthlyLogs.length > 0 ? monthlyLogs.length : 31;

    res.json({
      success: true,
      summary: {
        rehabScore: averageScore,
        weeklySteps: weeklyData.reduce((acc, log) => acc + log.steps, 0),
        recoveryDay,
        sessionsDone: monthlyLogs.filter(log => log.steps > 500).length,
        totalSteps,
        weeklyData,
        monthlyData
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get today's rehabilitation goals checklist
 * @route   GET /api/rehab/goals
 * @access  Private
 */
const getTodayGoals = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const today = getTodayString();

    let record = await Rehabilitation.findOne({ userId, date: today });

    // If no record exists for today, let's create a default checklist
    if (!record) {
      record = await Rehabilitation.create({
        userId,
        date: today,
        steps: 0,
        distance: 0,
        activeTime: 0,
        caloriesBurned: 0,
        score: 65,
        dailyGoals: [
          { task: 'Morning stretching routine', done: true, time: '07:30' },
          { task: 'Walk 500 steps in corridor', done: true, time: '09:15' },
          { task: 'Physiotherapy session', done: true, time: '11:00' },
          { task: 'Balance exercises (10 min)', done: false, time: '14:00' },
          { task: 'Evening walk 800 steps', done: false, time: '17:30' },
          { task: 'Strength training (light)', done: false, time: '19:00' }
        ]
      });
    }

    res.json({
      success: true,
      goals: record.dailyGoals
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle completion of a rehab goal
 * @route   PUT /api/rehab/goals/:goalId
 * @access  Private
 */
const toggleGoal = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const goalId = req.params.goalId;
    const today = getTodayString();

    const record = await Rehabilitation.findOne({ userId, date: today });
    if (!record) {
      return res.status(404).json({ success: false, message: "No goals registered for today" });
    }

    const goal = record.dailyGoals.id(goalId);
    if (!goal) {
      return res.status(404).json({ success: false, message: 'Goal item not found' });
    }

    goal.done = !goal.done;

    // Dynamic adjustment of score based on completed items percentage
    const completedCount = record.dailyGoals.filter(g => g.done).length;
    record.score = Math.min(100, Math.round((completedCount / record.dailyGoals.length) * 100));

    await record.save();

    res.json({
      success: true,
      message: 'Goal toggled successfully',
      goals: record.dailyGoals,
      updatedRehabScore: record.score
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a new goal to today's checklist
 * @route   POST /api/rehab/goals
 * @access  Private
 */
const addGoal = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { task, time } = req.body;
    const today = getTodayString();

    let record = await Rehabilitation.findOne({ userId, date: today });
    if (!record) {
      record = await Rehabilitation.create({
        userId,
        date: today,
        steps: 0,
        distance: 0,
        activeTime: 0,
        caloriesBurned: 0,
        score: 0,
        dailyGoals: []
      });
    }

    record.dailyGoals.push({ task, time, done: false });
    await record.save();

    res.status(201).json({
      success: true,
      goals: record.dailyGoals
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRehabSummary,
  getTodayGoals,
  toggleGoal,
  addGoal
};
