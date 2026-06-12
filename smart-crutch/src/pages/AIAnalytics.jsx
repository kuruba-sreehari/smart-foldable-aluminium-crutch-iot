import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { MdPsychology, MdDirectionsWalk, MdAccessibility, MdEventSeat, MdWarning } from 'react-icons/md'
import ChartCard from '../components/ChartCard'
import { activityPieData, mlPredictions } from '../data/mockData'
import { useApp } from '../context/AppContext'
import { analyticsService } from '../services/api'

const activities = {
  Walking: { color: '#00b4ff', icon: MdDirectionsWalk },
  Standing: { color: '#00ff88', icon: MdAccessibility },
  Sitting: { color: '#ff9500', icon: MdEventSeat },
  Resting: { color: '#a855f7', icon: MdPsychology },
  Fall: { color: '#ff003c', icon: MdWarning },
}

export default function AIAnalytics() {
  const { currentTelemetry } = useApp()
  const [currentActivity, setCurrentActivity] = useState('Walking')
  const [confidence, setConfidence] = useState(94)
  const [fallRisk, setFallRisk] = useState(18)
  const [predictions, setPredictions] = useState(mlPredictions)
  const [pieData, setPieData] = useState(activityPieData)
  const [fallRiskMetrics, setFallRiskMetrics] = useState({
    gaitStability: 82,
    balanceScore: 88,
    stepSymmetry: 74
  })
  const [confidenceHistory, setConfidenceHistory] = useState(
    Array.from({ length: 20 }, (_, i) => ({ t: i, conf: 85 + Math.random() * 12 }))
  )

  const fetchAnalytics = async () => {
    try {
      const riskRes = await analyticsService.getFallRisk()
      if (riskRes.success) {
        setFallRisk(riskRes.riskAssessment.fallRisk)
        setFallRiskMetrics({
          gaitStability: riskRes.riskAssessment.gaitStability,
          balanceScore: riskRes.riskAssessment.balanceScore,
          stepSymmetry: riskRes.riskAssessment.stepSymmetry
        })
      }

      const predRes = await analyticsService.getPredictions()
      if (predRes.success && predRes.predictions.length > 0) {
        setPredictions(predRes.predictions)
        setCurrentActivity(predRes.predictions[0].activity)
        setConfidence(predRes.predictions[0].confidence)
      }

      const distRes = await analyticsService.getActivityDistribution()
      if (distRes.success && distRes.distribution) {
        setPieData(distRes.distribution)
      }
    } catch (err) {
      console.error("Failed to load analytics data: ", err)
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [])

  // Live Socket telemetry update trigger
  useEffect(() => {
    if (currentTelemetry && currentTelemetry.prediction) {
      const { activity, confidence: conf, fallRisk: risk } = currentTelemetry.prediction
      setCurrentActivity(activity)
      setConfidence(conf)
      setFallRisk(risk)
      setConfidenceHistory(h => [...h.slice(1), { t: h.length > 0 ? h[h.length-1].t + 1 : 0, conf }])
      // Soft refresh lists on new reading
      fetchAnalytics()
    }
  }, [currentTelemetry])

  const ActIcon = activities[currentActivity]?.icon || MdPsychology
  const actColor = activities[currentActivity]?.color || '#00b4ff'

  return (
    <div className="p-6 space-y-6">
      {/* Current Prediction Hero */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Main prediction */}
        <motion.div className="md:col-span-1 glass-card text-center py-6" layout>
          <div className="text-xs font-exo font-700 text-white/40 uppercase tracking-widest mb-3">Current Activity</div>
          <motion.div key={currentActivity}
            initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-3"
            style={{ background: `${actColor}15`, border: `2px solid ${actColor}40`, boxShadow: `0 0 20px ${actColor}30` }}>
            <ActIcon style={{ color: actColor, fontSize: 36 }} />
          </motion.div>
          <motion.div key={`${currentActivity}-text`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="font-exo font-800 text-2xl" style={{ color: actColor }}>
            {currentActivity}
          </motion.div>
          <div className="mt-3 flex items-center justify-center gap-2">
            <div className="font-mono text-3xl font-700 text-white">{confidence}<span className="text-base text-white/40">%</span></div>
          </div>
          <div className="text-xs text-white/30 mt-1 font-sans">AI Confidence Score</div>
          <div className="mt-4 flex items-center justify-center gap-2">
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#00ff88', boxShadow: '0 0 6px #00ff88' }} />
            <span className="text-xs font-mono text-neon-green">ML Model Active</span>
          </div>
        </motion.div>

        {/* Fall Risk */}
        <motion.div className="glass-card" layout>
          <div className="text-xs font-exo font-700 text-white/40 uppercase tracking-widest mb-3">Fall Risk Assessment</div>
          <div className="relative flex items-center justify-center my-4">
            <svg width="140" height="80" viewBox="0 0 140 80">
              <path d="M10,70 A60,60 0 0,1 130,70" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" strokeLinecap="round" />
              <path d="M10,70 A60,60 0 0,1 130,70" fill="none"
                stroke={fallRisk < 25 ? '#00ff88' : fallRisk < 55 ? '#ffee00' : '#ff003c'}
                strokeWidth="12" strokeLinecap="round"
                strokeDasharray="188.5"
                strokeDashoffset={188.5 - (188.5 * fallRisk / 100)}
                style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.4s' }} />
              <text x="70" y="68" textAnchor="middle" className="font-mono" fontSize="22" fontWeight="700"
                fill={fallRisk < 25 ? '#00ff88' : fallRisk < 55 ? '#ffee00' : '#ff003c'}>
                {fallRisk}%
              </text>
            </svg>
          </div>
          <div className={`text-center font-exo font-700 text-sm ${fallRisk < 25 ? 'text-neon-green' : fallRisk < 55 ? 'text-yellow-400' : 'text-red-400'}`}>
            {fallRisk < 25 ? 'Low Risk' : fallRisk < 55 ? 'Moderate Risk' : 'High Risk'}
          </div>
          <p className="text-xs text-white/40 text-center mt-1 font-sans">Based on gait pattern analysis</p>
          <div className="mt-4 space-y-2">
            {[
              ['Gait Stability', fallRiskMetrics.gaitStability], 
              ['Balance Score', fallRiskMetrics.balanceScore], 
              ['Step Symmetry', fallRiskMetrics.stepSymmetry]
            ].map(([l, v]) => (
              <div key={l}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white/40 font-sans">{l}</span>
                  <span className="font-mono text-cyan-400">{v}%</span>
                </div>
                <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <div className="h-full rounded-full" style={{ width: `${v}%`, background: '#00b4ff', boxShadow: '0 0 4px #00b4ff' }} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* AI Confidence Trend */}
        <ChartCard title="Confidence Trend" subtitle="Last 20 predictions">
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={confidenceHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="t" hide />
              <YAxis domain={[70, 100]} tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#040f24', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 8, fontSize: 11 }} />
              <Line type="monotone" dataKey="conf" stroke="#00b4ff" strokeWidth={2} dot={false} name="Confidence %" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Activity Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ChartCard title="Activity Distribution" subtitle="Today's breakdown">
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                  dataKey="value" paddingAngle={3}>
                  {pieData.map((e, i) => (
                    <Cell key={i} fill={e.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#040f24', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 8, fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {pieData.map(d => (
                <div key={d.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                    <span className="text-xs text-white/60 font-sans">{d.name}</span>
                  </div>
                  <span className="text-xs font-mono font-600" style={{ color: d.color }}>{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Prediction History" subtitle="Last 8 ML classifications">
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {predictions.map((p, i) => {
              const c = activities[p.activity]?.color || '#00b4ff'
              return (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between px-3 py-2 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-white/40 w-12">{p.time}</span>
                    <span className="text-xs font-exo font-600" style={{ color: c }}>{p.activity}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <div className="w-12 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                        <div className="h-full" style={{ width: `${p.confidence}%`, background: c }} />
                      </div>
                      <span className="text-xs font-mono text-white/50">{p.confidence}%</span>
                    </div>
                    <div className={`text-xs font-mono px-1.5 py-0.5 rounded ${p.fallRisk > 30 ? 'text-red-400' : 'text-white/30'}`}
                      style={{ background: p.fallRisk > 30 ? 'rgba(255,0,60,0.1)' : 'transparent' }}>
                      {p.fallRisk}%↑
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </ChartCard>
      </div>
    </div>
  )
}
