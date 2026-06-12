import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, RadialBarChart, RadialBar
} from 'recharts'
import {
  MdFavorite, MdSpeed, MdBattery4Bar, MdLocationOn,
  MdWarning, MdDirectionsWalk, MdThermostat, MdSensors,
  MdCrisisAlert, MdArrowUpward, MdCheckCircle
} from 'react-icons/md'
import SensorCard from '../components/SensorCard'
import ChartCard from '../components/ChartCard'
import StatusBadge from '../components/StatusBadge'
import { useApp } from '../context/AppContext'
import { generateSensorReading, generateTimeSeriesData, patientVitals } from '../data/mockData'

const stagger = {
  container: { animate: { transition: { staggerChildren: 0.08 } } },
  item: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } },
}

import { rehabService, analyticsService } from '../services/api'

export default function Dashboard() {
  const { user, setEmergencyAlert, deviceStatus, searchQuery, currentTelemetry, historyTelemetry } = useApp()
  const [rehabSummary, setRehabSummary] = useState(null)
  const [fallRiskData, setFallRiskData] = useState(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const rehabRes = await rehabService.getRehabSummary()
        if (rehabRes.success) {
          setRehabSummary(rehabRes.summary)
        }
        const riskRes = await analyticsService.getFallRisk()
        if (riskRes.success) {
          setFallRiskData(riskRes.riskAssessment)
        }
      } catch (err) {
        console.error("Failed to load dashboard summaries: ", err)
      }
    }
    fetchDashboardData()
  }, [])

  // Use real-time socket telemetry or fallback to defaults
  const sensor = currentTelemetry || {
    pulse: 78,
    pressure: 45,
    temperature: 36.6,
    battery: 74,
    distance: 12,
    accel: { x: 0.05, y: -0.1, z: 9.81 },
    gyro: { x: 0.2, y: 0.5, z: -0.1 },
    fallDetected: false
  }

  const history = historyTelemetry.length > 0 ? historyTelemetry : generateTimeSeriesData(20)

  // Sync fall check banner with live socket sensor state
  useEffect(() => {
    if (sensor.fallDetected) {
      setEmergencyAlert(true)
    }
  }, [sensor.fallDetected])

  const stepsToday = rehabSummary ? (rehabSummary.weeklyData?.[rehabSummary.weeklyData.length - 1]?.steps || 1847) : 1847

  const cards = [
    { icon: MdFavorite, label: 'Heart Rate', value: sensor.pulse, unit: 'bpm', color: '#ff4466', trend: 3 },
    { icon: MdSpeed, label: 'Pressure Load', value: sensor.pressure, unit: 'N', color: '#00b4ff', trend: -2 },
    { icon: MdThermostat, label: 'Temperature', value: sensor.temperature, unit: '°C', color: '#ff9500', trend: 1 },
    { icon: MdDirectionsWalk, label: 'Steps Today', value: stepsToday, unit: 'steps', color: '#00ff88', trend: 12 },
    { icon: MdBattery4Bar, label: 'Battery', value: sensor.battery, unit: '%', color: sensor.battery < 30 ? '#ff003c' : '#00ff88', trend: -5 },
    { icon: MdLocationOn, label: 'Distance', value: sensor.distance, unit: 'cm', color: '#a855f7', trend: null },
  ]

  const filteredCards = cards.filter(card => {
    if (!searchQuery) return true
    return card.label.toLowerCase().includes(searchQuery.toLowerCase())
  })

  const radialData = [
    { name: 'Rehab', value: rehabSummary ? rehabSummary.rehabScore : 72, fill: '#00b4ff' },
    { name: 'Mobility', value: fallRiskData ? fallRiskData.gaitStability : 84, fill: '#00ff88' },
    { name: 'Balance', value: fallRiskData ? fallRiskData.balanceScore : 61, fill: '#ff9500' },
  ]

  const radialFiltered = radialData.filter(d => {
    if (!searchQuery) return true
    return d.name.toLowerCase().includes(searchQuery.toLowerCase())
  })

  return (
    <div className="p-6 space-y-6">
      {/* Emergency Banner */}
      {sensor.fallDetected && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between px-5 py-3 rounded-2xl cursor-pointer"
          onClick={() => setEmergencyAlert(true)}
          style={{ background: 'rgba(255,0,60,0.1)', border: '1px solid rgba(255,0,60,0.4)', boxShadow: '0 0 20px rgba(255,0,60,0.15)' }}>
          <div className="flex items-center gap-3">
            <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1, repeat: Infinity }}>
              <MdCrisisAlert className="text-red-400 text-xl" />
            </motion.div>
            <span className="font-exo font-700 text-red-400 text-sm">FALL DETECTED — Click to view emergency details</span>
          </div>
          <StatusBadge status="warning" pulse />
        </motion.div>
      )}

      {/* Welcome Row */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-exo font-800 text-2xl text-white">
            Good morning, <span className="text-cyan-400">{user.name.split(' ')[0]}</span>
          </h2>
          <p className="text-sm text-white/40 font-sans mt-0.5">{user.condition} · Day {rehabSummary ? rehabSummary.recoveryDay : 31} of Recovery</p>
        </div>
        <div className="hidden md:flex items-center gap-3">
          <div className="glass-card !p-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" style={{ boxShadow: '0 0 6px #00ff88' }} />
            <span className="text-xs font-mono text-neon-green">Device Online</span>
          </div>
          <div className="glass-card !p-3">
            <span className="text-xs font-mono text-white/50">Last sync: <span className="text-cyan-400">2s ago</span></span>
          </div>
        </div>
      </div>

      {/* Sensor Cards */}
      <motion.div variants={stagger.container} initial="initial" animate="animate"
        className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {filteredCards.length === 0 ? (
          <div className="col-span-full py-8 text-center text-sm text-white/30 font-sans glass-card">
            No matching sensors found
          </div>
        ) : (
          filteredCards.map((card, i) => (
            <motion.div key={card.label} variants={stagger.item}>
              <SensorCard {...card} animate />
            </motion.div>
          ))
        )}
      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Pulse + Pressure Chart */}
        <div className="xl:col-span-2">
          <ChartCard title="Live Sensor Feed" subtitle="Real-time accelerometer & pulse data">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="pulseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff4466" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ff4466" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="pressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00b4ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00b4ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} interval={4} />
                <YAxis tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#040f24', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 8, fontSize: 11 }}
                  labelStyle={{ color: 'rgba(255,255,255,0.6)' }} />
                <Area type="monotone" dataKey="pulse" stroke="#ff4466" strokeWidth={2} fill="url(#pulseGrad)" name="Pulse" dot={false} />
                <Area type="monotone" dataKey="pressure" stroke="#00b4ff" strokeWidth={2} fill="url(#pressGrad)" name="Pressure" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Radial Progress */}
        <ChartCard title="Recovery Scores" subtitle="Today's performance metrics">
          <ResponsiveContainer width="100%" height={200}>
            <RadialBarChart innerRadius={40} outerRadius={90} data={radialFiltered} startAngle={90} endAngle={-270}>
              <RadialBar dataKey="value" cornerRadius={6} background={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Tooltip contentStyle={{ background: '#040f24', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 8, fontSize: 11 }} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="flex justify-around mt-2">
            {radialFiltered.map(d => (
              <div key={d.name} className="text-center">
                <div className="font-mono text-base font-700" style={{ color: d.fill }}>{d.value}%</div>
                <div className="text-xs text-white/40 font-sans">{d.name}</div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Patient Summary */}
        <div className="glass-card">
          <h3 className="section-title mb-4">Patient Overview</h3>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl font-exo font-800 text-lg text-white flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #00b4ff, #0055ff)' }}>
              {user.name.split(' ').map(n=>n[0]).join('')}
            </div>
            <div>
              <div className="font-exo font-700 text-white">{user.name}</div>
              <div className="text-xs text-white/40 font-mono">{user.id} · Age {user.age}</div>
            </div>
          </div>
          <div className="space-y-2">
            {[
              ['Condition', user.condition],
              ['Doctor', user.doctor],
              ['Hospital', user.hospital],
              ['Vitals', `BP ${patientVitals.bloodPressure} · SpO₂ ${patientVitals.oxygenSat}%`],
            ].filter(([k, v]) => {
              if (!searchQuery) return true
              return k.toLowerCase().includes(searchQuery.toLowerCase()) || v.toLowerCase().includes(searchQuery.toLowerCase())
            }).map(([k, v]) => (
              <div key={k} className="flex justify-between items-center py-1.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span className="text-xs text-white/40 font-sans">{k}</span>
                <span className="text-xs text-white font-sans font-600">{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Today Stats */}
        <div className="glass-card">
          <h3 className="section-title mb-4">Today's Activity</h3>
          <div className="space-y-3">
            {[
              { label: 'Steps', val: stepsToday.toLocaleString(), max: '3,000', pct: Math.min(100, Math.round((stepsToday / 3000) * 100)), color: '#00b4ff' },
              { label: 'Distance', val: `${(stepsToday * 0.0007).toFixed(1)} km`, max: '2 km', pct: Math.min(100, Math.round(((stepsToday * 0.0007) / 2) * 100)), color: '#00ff88' },
              { label: 'Active Time', val: `${Math.round(stepsToday / 60) + 5} min`, max: '60 min', pct: Math.min(100, Math.round(((Math.round(stepsToday / 60) + 5) / 60) * 100)), color: '#ff9500' },
              { label: 'Cal Burned', val: Math.round(stepsToday * 0.05).toString(), max: '500', pct: Math.min(100, Math.round((Math.round(stepsToday * 0.05) / 500) * 100)), color: '#a855f7' },
            ].filter(activity => {
              if (!searchQuery) return true
              return activity.label.toLowerCase().includes(searchQuery.toLowerCase())
            }).map(({ label, val, pct, color }) => (
              <div key={label}>
                <div className="flex justify-between mb-1">
                  <span className="text-xs text-white/50 font-sans">{label}</span>
                  <span className="text-xs font-mono" style={{ color }}>{val}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                    className="h-full rounded-full"
                    style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div className="glass-card">
          <h3 className="section-title mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              { to: '/sensors', label: 'Sensor Monitor', icon: MdSensors, color: '#00b4ff' },
              { to: '/analytics', label: 'AI Analytics', icon: MdSpeed, color: '#a855f7' },
              { to: '/emergency', label: 'Emergency', icon: MdCrisisAlert, color: '#ff003c' },
              { to: '/rehab', label: 'Rehab Track', icon: MdDirectionsWalk, color: '#00ff88' },
            ].map(({ to, label, icon: Icon, color }) => (
              <Link key={to} to={to}>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  className="p-3 rounded-xl cursor-pointer text-center transition-all"
                  style={{ background: `${color}10`, border: `1px solid ${color}25` }}>
                  <Icon style={{ color, fontSize: 22 }} className="mx-auto mb-1" />
                  <div className="text-xs font-exo font-600 text-white/70">{label}</div>
                </motion.div>
              </Link>
            ))}
          </div>
          <div className="mt-3 p-3 rounded-xl flex items-center gap-2"
            style={{ background: 'rgba(0,255,136,0.07)', border: '1px solid rgba(0,255,136,0.15)' }}>
            <MdCheckCircle className="text-neon-green text-base flex-shrink-0" />
            <span className="text-xs text-white/60 font-sans">All systems nominal · No alerts</span>
          </div>
        </div>
      </div>
    </div>
  )
}
