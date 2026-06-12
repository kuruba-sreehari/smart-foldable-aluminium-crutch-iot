import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { MdFitnessCenter, MdDirectionsWalk, MdTimeline, MdStar, MdCheckCircle } from 'react-icons/md'
import ChartCard from '../components/ChartCard'
import { rehabWeeklyData, rehabMonthlyData } from '../data/mockData'
import { rehabService } from '../services/api'

export default function Rehabilitation() {
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState({
    rehabScore: 76,
    weeklySteps: 0,
    recoveryDay: 31,
    sessionsDone: 28,
    weeklyData: [],
    monthlyData: []
  })
  const [goals, setGoals] = useState([])

  useEffect(() => {
    const loadRehabData = async () => {
      try {
        const summaryRes = await rehabService.getRehabSummary()
        if (summaryRes.success && summaryRes.summary) {
          setSummary(summaryRes.summary)
        }
        const goalsRes = await rehabService.getGoals()
        if (goalsRes.success && goalsRes.goals) {
          setGoals(goalsRes.goals)
        }
      } catch (err) {
        console.error('Error fetching rehab data:', err)
      } finally {
        setLoading(false)
      }
    }
    loadRehabData()
  }, [])

  const handleToggleGoal = async (goalId) => {
    try {
      const res = await rehabService.toggleGoal(goalId)
      if (res.success) {
        setGoals(res.goals)
        if (res.updatedRehabScore !== undefined) {
          setSummary(prev => ({
            ...prev,
            rehabScore: res.updatedRehabScore
          }))
        }
      }
    } catch (err) {
      console.error('Error toggling goal:', err)
    }
  }

  const score = summary.rehabScore
  const weeklySteps = summary.weeklySteps || rehabWeeklyData.reduce((s, d) => s + d.steps, 0)
  const recoveryDay = summary.recoveryDay || 31
  const sessionsDone = summary.sessionsDone || 28

  return (
    <div className="p-6 space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Rehab Score', val: `${score}%`, sub: '+4% this week', color: '#00b4ff', icon: MdStar },
          { label: 'Weekly Steps', val: weeklySteps.toLocaleString(), sub: 'Goal: 15,000', color: '#00ff88', icon: MdDirectionsWalk },
          { label: 'Recovery Day', val: String(recoveryDay), sub: 'of 90-day program', color: '#ff9500', icon: MdTimeline },
          { label: 'Sessions Done', val: String(sessionsDone), sub: '93% adherence', color: '#a855f7', icon: MdFitnessCenter },
        ].map(({ label, val, sub, color, icon: Icon }) => (
          <motion.div key={label} whileHover={{ scale: 1.02 }} className="glass-card">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
                <Icon style={{ color, fontSize: 20 }} />
              </div>
            </div>
            <div className="font-mono text-2xl font-700" style={{ color }}>{val}</div>
            <div className="text-xs text-white/40 font-exo font-600 uppercase tracking-wider mt-1">{label}</div>
            <div className="text-xs text-white/30 font-sans">{sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Overall Progress */}
      <div className="glass-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">Overall Rehabilitation Progress</h3>
          <span className="text-xs font-mono text-white/40">Day {recoveryDay} of 90</span>
        </div>
        <div className="relative h-5 rounded-full overflow-hidden mb-2" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${score}%` }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="h-full rounded-full relative"
            style={{ background: 'linear-gradient(90deg, #00b4ff, #00ffaa)', boxShadow: '0 0 10px rgba(0,180,255,0.5)' }}>
            <div className="absolute inset-0 animate-pulse"
              style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)' }} />
          </motion.div>
        </div>
        <div className="flex justify-between text-xs font-mono text-white/40">
          <span>0%</span><span className="text-cyan-400">{score}% Complete</span><span>100%</span>
        </div>

        {/* Milestones */}
        <div className="mt-4 flex items-center gap-3 overflow-x-auto pb-2">
          {[
            { day: 7, label: 'Basic Mobility', done: recoveryDay >= 7 },
            { day: 14, label: 'Stair Climbing', done: recoveryDay >= 14 },
            { day: 21, label: 'Outdoor Walking', done: recoveryDay >= 21 },
            { day: 30, label: 'Speed Recovery', done: recoveryDay >= 30 },
            { day: 45, label: 'Balance Training', done: recoveryDay >= 45 },
            { day: 60, label: 'Full Weight Bear', done: recoveryDay >= 60 },
            { day: 90, label: 'Complete Recovery', done: recoveryDay >= 90 },
          ].map(({ day, label, done }) => (
            <div key={day} className="flex-shrink-0 flex flex-col items-center gap-1">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono"
                style={{
                  background: done ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.05)',
                  border: done ? '2px solid #00ff88' : '2px solid rgba(255,255,255,0.1)',
                  color: done ? '#00ff88' : 'rgba(255,255,255,0.3)',
                }}>
                {done ? <MdCheckCircle /> : day}
              </div>
              <span className="text-xs text-white/30 font-sans w-14 text-center leading-tight">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard title="Weekly Steps" subtitle="This week's walking progress">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={summary.weeklyData && summary.weeklyData.length > 0 ? summary.weeklyData : rehabWeeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.4)' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#040f24', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 8, fontSize: 11 }} />
              <Bar dataKey="steps" fill="#00b4ff" radius={[4, 4, 0, 0]} name="Steps" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Rehab Score Trend" subtitle="Weekly performance scores">
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={summary.weeklyData && summary.weeklyData.length > 0 ? summary.weeklyData : rehabWeeklyData}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.4)' }} tickLine={false} axisLine={false} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#040f24', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 8, fontSize: 11 }} />
              <Area type="monotone" dataKey="score" stroke="#00ff88" strokeWidth={2} fill="url(#scoreGrad)" name="Score %" dot={{ fill: '#00ff88', strokeWidth: 0, r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="30-Day Recovery Trend" subtitle="Monthly rehabilitation score progression">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={summary.monthlyData && summary.monthlyData.length > 0 ? summary.monthlyData : rehabMonthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 8, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis yAxisId="left" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#040f24', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 8, fontSize: 11 }} />
              <Line type="monotone" yAxisId="left" dataKey="score" stroke="#00b4ff" strokeWidth={2} dot={false} name="Rehab Score" />
              <Line type="monotone" yAxisId="right" dataKey="steps" stroke="#ff9500" strokeWidth={1.5} dot={false} name="Steps" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Daily Goals */}
        <div className="glass-card">
          <h3 className="section-title mb-4">Today's Rehabilitation Goals</h3>
          <div className="space-y-3">
            {(goals.length > 0 ? goals : [
              { task: 'Morning stretching routine', done: true, time: '07:30' },
              { task: 'Walk 500 steps in corridor', done: true, time: '09:15' },
              { task: 'Physiotherapy session', done: true, time: '11:00' },
              { task: 'Balance exercises (10 min)', done: false, time: '14:00' },
              { task: 'Evening walk 800 steps', done: false, time: '17:30' },
              { task: 'Strength training (light)', done: false, time: '19:00' },
            ]).map((g, idx) => (
              <div key={g._id || g.task || idx} className="flex items-center gap-3 py-2"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <button
                  onClick={() => g._id && handleToggleGoal(g._id)}
                  className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${g.done ? '' : ''}`}
                  style={{
                    border: g.done ? 'none' : '1.5px solid rgba(255,255,255,0.2)',
                    background: g.done ? 'rgba(0,255,136,0.15)' : 'transparent',
                    cursor: g._id ? 'pointer' : 'default'
                  }}>
                  {g.done && <MdCheckCircle className="text-neon-green text-sm" />}
                </button>
                <span className={`text-sm font-sans flex-1 ${g.done ? 'line-through text-white/30' : 'text-white/70'}`}>{g.task}</span>
                <span className="text-xs font-mono text-white/30">{g.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
