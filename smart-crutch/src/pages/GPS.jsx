import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MdLocationOn, MdDirectionsWalk, MdSpeed, MdTimeline } from 'react-icons/md'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { gpsRouteHistory } from '../data/mockData'
import StatusBadge from '../components/StatusBadge'
import { gpsService } from '../services/api'
import { useApp } from '../context/AppContext'

export default function GPS() {
  const { socket } = useApp()
  const [coords, setCoords] = useState({ lat: 13.0827, lng: 80.2707 })
  const [dotPos, setDotPos] = useState({ x: 50, y: 50 })
  const [speed, setSpeed] = useState(1.2)
  const [locationName, setLocationName] = useState('Apollo Hospitals, Chennai')
  const [gpsAccuracy, setGpsAccuracy] = useState('±3.2')
  const [lastUpdate, setLastUpdate] = useState(new Date().toLocaleTimeString())
  const [history, setHistory] = useState([])
  const [path] = useState(
    Array.from({ length: 40 }, (_, i) => ({
      t: i, x: 50 + Math.sin(i * 0.3) * 20, y: i * 2
    }))
  )

  useEffect(() => {
    const fetchGpsData = async () => {
      try {
        const liveRes = await gpsService.getLiveLocation()
        if (liveRes.success && liveRes.coords) {
          const { latitude, longitude, speed: liveSpeed, accuracy, description } = liveRes.coords
          setCoords({ lat: latitude, lng: longitude })
          setSpeed(liveSpeed)
          setGpsAccuracy(`±${accuracy}`)
          setLocationName(description || 'Apollo Hospitals, Chennai')
          setLastUpdate(new Date().toLocaleTimeString())
          // Map to coordinates dot position on SVG
          setDotPos({
            x: 45 + (longitude - 80.2707) * 10000 + Math.random() * 2,
            y: 45 + (latitude - 13.0827) * 10000 + Math.random() * 2
          })
        }
        const historyRes = await gpsService.getRouteHistory()
        if (historyRes.success && historyRes.history) {
          setHistory(historyRes.history)
        }
      } catch (err) {
        console.error('Error fetching GPS details:', err)
      }
    }
    fetchGpsData()

    // Setup an interval to update live location every 5 seconds to simulate real-time movements
    const iv = setInterval(async () => {
      try {
        const liveRes = await gpsService.getLiveLocation()
        if (liveRes.success && liveRes.coords) {
          const { latitude, longitude, speed: liveSpeed, description } = liveRes.coords
          setCoords({ lat: latitude, lng: longitude })
          setSpeed(liveSpeed)
          setLocationName(description || 'Apollo Hospitals, Chennai')
          setLastUpdate(new Date().toLocaleTimeString())
          setDotPos({
            x: 45 + (longitude - 80.2707) * 10000 + Math.random() * 2,
            y: 45 + (latitude - 13.0827) * 10000 + Math.random() * 2
          })
        }
      } catch (err) {
        console.error('Failed to update live coordinates: ', err)
      }
    }, 5000)

    return () => clearInterval(iv)
  }, [])

  // Hook up live GPS Socket events if emitted by backend
  useEffect(() => {
    if (!socket) return

    const handleGpsUpdate = (data) => {
      console.log('GPS coordinate update received over socket:', data)
      if (data.latitude && data.longitude) {
        setCoords({ lat: data.latitude, lng: data.longitude })
        setSpeed(data.speed || 0)
        setLastUpdate(new Date().toLocaleTimeString())
        setDotPos({
          x: 45 + (data.longitude - 80.2707) * 10000 + Math.random() * 2,
          y: 45 + (data.latitude - 13.0827) * 10000 + Math.random() * 2
        })
      }
    }

    socket.on('gpsUpdate', handleGpsUpdate)

    return () => {
      socket.off('gpsUpdate', handleGpsUpdate)
    }
  }, [socket])

  const totalDistance = (history.length > 0 ? history : gpsRouteHistory).reduce((sum, item) => sum + parseFloat(item.distance || 0), 0)
  const totalSteps = (history.length > 0 ? history : gpsRouteHistory).reduce((sum, item) => sum + (item.steps || 0), 0)

  return (
    <div className="p-6 space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Current Speed', val: `${speed}`, unit: 'm/s', color: '#00b4ff', icon: MdSpeed },
          { label: 'Latitude', val: coords.lat.toFixed(4), unit: '° N', color: '#00ff88', icon: MdLocationOn },
          { label: 'Longitude', val: coords.lng.toFixed(4), unit: '° E', color: '#ff9500', icon: MdLocationOn },
          { label: 'GPS Accuracy', val: gpsAccuracy, unit: 'm', color: '#a855f7', icon: MdTimeline },
        ].map(({ label, val, unit, color, icon: Icon }) => (
          <motion.div key={label} whileHover={{ scale: 1.02 }} className="glass-card">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2"
              style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
              <Icon style={{ color, fontSize: 18 }} />
            </div>
            <div className="font-mono text-xl font-700" style={{ color }}>
              {val}<span className="text-sm text-white/40 ml-1">{unit}</span>
            </div>
            <div className="text-xs text-white/40 font-exo font-600 uppercase tracking-wider mt-0.5">{label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Map */}
        <div className="xl:col-span-2 glass-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title">Live GPS Tracking</h3>
            <StatusBadge status="connected" pulse />
          </div>
          <div className="relative rounded-xl overflow-hidden" style={{ height: 320, background: '#071630' }}>
            {/* Grid */}
            <svg className="absolute inset-0 w-full h-full">
              {[10,20,30,40,50,60,70,80,90].map(v => (
                <g key={v}>
                  <line x1="0" y1={`${v}%`} x2="100%" y2={`${v}%`} stroke="rgba(0,180,255,0.06)" strokeWidth="1" />
                  <line x1={`${v}%`} y1="0" x2={`${v}%`} y2="100%" stroke="rgba(0,180,255,0.06)" strokeWidth="1" />
                </g>
              ))}
              {/* Route path */}
              <polyline
                points={path.map(p => `${p.x}%,${p.y}%`).join(' ')}
                fill="none" stroke="rgba(0,180,255,0.3)" strokeWidth="2" strokeDasharray="4,4" />
              {/* Completed path */}
              <polyline
                points={path.slice(0, 25).map(p => `${p.x}%,${p.y}%`).join(' ')}
                fill="none" stroke="#00b4ff" strokeWidth="2" />
            </svg>

            {/* Animated current position */}
            <motion.div
              animate={{ left: `${dotPos.x}%`, top: `${dotPos.y}%` }}
              transition={{ duration: 2, ease: 'easeInOut' }}
              className="absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2">
              <motion.div animate={{ scale: [1, 2.5, 1], opacity: [0.8, 0, 0.8] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 rounded-full"
                style={{ background: 'rgba(0,255,255,0.4)' }} />
              <div className="relative w-4 h-4 rounded-full"
                style={{ background: '#00ffff', boxShadow: '0 0 12px #00ffff' }} />
            </motion.div>

            {/* Coords overlay */}
            <div className="absolute bottom-3 left-3 right-3 flex justify-between">
              <div className="px-3 py-1.5 rounded-lg text-xs font-mono"
                style={{ background: 'rgba(4,15,36,0.85)', border: '1px solid rgba(0,180,255,0.2)' }}>
                <span className="text-cyan-400">{coords.lat.toFixed(6)}° N · {coords.lng.toFixed(6)}° E</span>
              </div>
              <div className="px-3 py-1.5 rounded-lg text-xs font-mono"
                style={{ background: 'rgba(4,15,36,0.85)', border: '1px solid rgba(0,180,255,0.2)' }}>
                <span className="text-white/50">{locationName}</span>
              </div>
            </div>

            {/* Scale indicator */}
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <div className="h-px w-8 bg-white/30" />
              <span className="text-xs font-mono text-white/30">50m</span>
            </div>
          </div>
        </div>

        {/* Route History */}
        <div className="glass-card">
          <h3 className="section-title mb-4">Route History</h3>
          <div className="space-y-3">
            {(history.length > 0 ? history : gpsRouteHistory).map((r, i) => (
              <motion.div key={i} whileHover={{ scale: 1.01 }}
                className="p-3 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0,180,255,0.08)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-white/50">{r.date}</span>
                  <span className="text-xs font-mono text-cyan-400">{r.distance}</span>
                </div>
                <div className="flex gap-4 text-xs font-sans text-white/40">
                  <span><MdDirectionsWalk className="inline mr-1 text-neon-green" />{r.steps} steps</span>
                  <span>⏱ {r.duration}</span>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-4 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="text-xs text-white/40 font-sans mb-2">Total this week</div>
            <div className="flex justify-between text-sm font-mono">
              <span className="text-white/60">{totalDistance.toFixed(1)} km walked</span>
              <span className="text-cyan-400">{totalSteps.toLocaleString()} steps</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
