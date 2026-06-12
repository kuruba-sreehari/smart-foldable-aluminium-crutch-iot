import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts'
import { MdSensors, MdSpeed, MdWaves, MdCompress, MdLocationOn, MdThermostat, MdFavorite, MdWarning } from 'react-icons/md'
import SensorCard from '../components/SensorCard'
import ChartCard from '../components/ChartCard'
import StatusBadge from '../components/StatusBadge'
import { generateSensorReading, generateTimeSeriesData } from '../data/mockData'
import { useApp } from '../context/AppContext'

export default function SensorMonitoring() {
  const { searchQuery, currentTelemetry, historyTelemetry } = useApp()

  // Live telemetry packet from WebSockets or fallback values
  const rawSensor = currentTelemetry || {
    pulse: 78,
    pressure: 45,
    temperature: 36.6,
    battery: 74,
    distance: 12,
    accel: { x: 0.02, y: -0.05, z: 9.81 },
    gyro: { x: 0.1, y: -0.2, z: 0.5 },
    fallDetected: false
  }

  // Safely normalize sensor object to support both nested and flattened telemetry formats
  const sensor = {
    ...rawSensor,
    accel: {
      x: rawSensor.accel?.x !== undefined ? rawSensor.accel.x : (rawSensor.accelX !== undefined ? rawSensor.accelX : 0.02),
      y: rawSensor.accel?.y !== undefined ? rawSensor.accel.y : (rawSensor.accelY !== undefined ? rawSensor.accelY : -0.05),
      z: rawSensor.accel?.z !== undefined ? rawSensor.accel.z : (rawSensor.accelZ !== undefined ? rawSensor.accelZ : 9.81)
    },
    gyro: {
      x: rawSensor.gyro?.x !== undefined ? rawSensor.gyro.x : (rawSensor.gyroX !== undefined ? rawSensor.gyroX : 0.1),
      y: rawSensor.gyro?.y !== undefined ? rawSensor.gyro.y : (rawSensor.gyroY !== undefined ? rawSensor.gyroY : -0.2),
      z: rawSensor.gyro?.z !== undefined ? rawSensor.gyro.z : (rawSensor.gyroZ !== undefined ? rawSensor.gyroZ : 0.5)
    },
    pressure: rawSensor.pressure !== undefined ? rawSensor.pressure : 45,
    distance: rawSensor.distance !== undefined ? rawSensor.distance : 12,
    temperature: rawSensor.temperature !== undefined ? rawSensor.temperature : 36.6,
    pulse: rawSensor.pulse !== undefined ? rawSensor.pulse : 78,
    battery: rawSensor.battery !== undefined ? rawSensor.battery : 74,
    fallDetected: rawSensor.fallDetected || false
  }

  const history = historyTelemetry.length > 0 ? historyTelemetry : generateTimeSeriesData(25)

  const radarData = [
    { axis: 'AccelX', val: Math.abs(sensor.accel.x) * 50 },
    { axis: 'AccelY', val: Math.abs(sensor.accel.y) * 50 },
    { axis: 'AccelZ', val: Math.abs(sensor.accel.z) * 10 },
    { axis: 'GyroX', val: Math.abs(sensor.gyro.x) * 10 },
    { axis: 'GyroY', val: Math.abs(sensor.gyro.y) * 10 },
    { axis: 'GyroZ', val: Math.abs(sensor.gyro.z) * 10 },
  ]

  const sensorCards = [
    { icon: MdWaves, label: 'Accel X', value: sensor.accel.x, unit: 'g', color: '#00b4ff' },
    { icon: MdWaves, label: 'Accel Y', value: sensor.accel.y, unit: 'g', color: '#00ffaa' },
    { icon: MdWaves, label: 'Accel Z', value: sensor.accel.z, unit: 'g', color: '#7c3aed' },
    { icon: MdSpeed, label: 'Gyro X', value: sensor.gyro.x, unit: '°/s', color: '#f59e0b' },
    { icon: MdSpeed, label: 'Gyro Y', value: sensor.gyro.y, unit: '°/s', color: '#ef4444' },
    { icon: MdSpeed, label: 'Gyro Z', value: sensor.gyro.z, unit: '°/s', color: '#ec4899' },
    { icon: MdCompress, label: 'Pressure', value: sensor.pressure, unit: 'N', color: '#00b4ff' },
    { icon: MdLocationOn, label: 'Distance', value: sensor.distance, unit: 'cm', color: '#a855f7' },
    { icon: MdThermostat, label: 'Temperature', value: sensor.temperature, unit: '°C', color: '#ff9500' },
    { icon: MdFavorite, label: 'Pulse Rate', value: sensor.pulse, unit: 'bpm', color: '#ff4466' },
  ]

  const filteredSensorCards = sensorCards.filter(card => {
    if (!searchQuery) return true
    return card.label.toLowerCase().includes(searchQuery.toLowerCase())
  })

  return (
    <div className="p-6 space-y-6">
      {/* Fall Alert */}
      {sensor.fallDetected && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="flex items-center gap-3 px-5 py-3 rounded-2xl"
          style={{ background: 'rgba(255,0,60,0.12)', border: '1px solid rgba(255,0,60,0.4)' }}>
          <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 0.5, repeat: Infinity }}>
            <MdWarning className="text-red-400 text-xl" />
          </motion.div>
          <span className="font-exo font-700 text-red-400">⚠ FALL EVENT DETECTED — High impact force registered</span>
        </motion.div>
      )}

      {/* Status Row */}
      <div className="flex items-center gap-3 flex-wrap">
        <StatusBadge status="connected" pulse />
        <div className="text-xs font-mono text-white/30">Polling at 2Hz · 25 samples</div>
        <div className="text-xs font-mono text-white/30">IMU-6DOF + Pressure + IR + PPG</div>
      </div>

      {/* Sensor Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {filteredSensorCards.length === 0 ? (
          <div className="col-span-full py-8 text-center text-sm text-white/30 font-sans glass-card">
            No matching sensors found
          </div>
        ) : (
          filteredSensorCards.map((card, i) => (
            <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}>
              <SensorCard {...card} animate />
            </motion.div>
          ))
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard title="Accelerometer Timeline" subtitle="X, Y, Z axis · real-time">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} interval={5} />
              <YAxis tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#040f24', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 8, fontSize: 11 }} />
              <Line type="monotone" dataKey="accelX" stroke="#00b4ff" strokeWidth={1.5} dot={false} name="Accel X" />
              <Line type="monotone" dataKey="accelY" stroke="#00ffaa" strokeWidth={1.5} dot={false} name="Accel Y" />
              <Line type="monotone" dataKey="accelZ" stroke="#a855f7" strokeWidth={1.5} dot={false} name="Accel Z" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Gyroscope Timeline" subtitle="Angular velocity · real-time">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} interval={5} />
              <YAxis tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#040f24', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 8, fontSize: 11 }} />
              <Line type="monotone" dataKey="gyroX" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="Gyro X" />
              <Line type="monotone" dataKey="gyroY" stroke="#ef4444" strokeWidth={1.5} dot={false} name="Gyro Y" />
              <Line type="monotone" dataKey="gyroZ" stroke="#ec4899" strokeWidth={1.5} dot={false} name="Gyro Z" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Pressure & Pulse" subtitle="Load bearing & heart rate">
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={history}>
              <defs>
                <linearGradient id="presG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00b4ff" stopOpacity={0.3} /><stop offset="95%" stopColor="#00b4ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="pulG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff4466" stopOpacity={0.3} /><stop offset="95%" stopColor="#ff4466" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} interval={5} />
              <YAxis tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#040f24', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 8, fontSize: 11 }} />
              <Area type="monotone" dataKey="pressure" stroke="#00b4ff" strokeWidth={2} fill="url(#presG)" name="Pressure (N)" dot={false} />
              <Area type="monotone" dataKey="pulse" stroke="#ff4466" strokeWidth={2} fill="url(#pulG)" name="Pulse (bpm)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="IMU Radar" subtitle="Current 6-axis magnitude">
          <ResponsiveContainer width="100%" height={180}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="axis" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }} />
              <Radar dataKey="val" stroke="#00b4ff" fill="#00b4ff" fillOpacity={0.15} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  )
}
