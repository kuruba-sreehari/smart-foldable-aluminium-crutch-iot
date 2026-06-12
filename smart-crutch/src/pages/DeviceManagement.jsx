import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MdDevices, MdBluetooth, MdWifi, MdBattery4Bar, MdUpdate, MdBuildCircle, MdCheckCircle, MdSensors, MdMemory, MdRouter } from 'react-icons/md'
import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { deviceInfo } from '../data/mockData'
import StatusBadge from '../components/StatusBadge'
import DeviceCard from '../components/DeviceCard'
import ChartCard from '../components/ChartCard'
import { deviceService } from '../services/api'
import { useApp } from '../context/AppContext'

const mockBatteryHistory = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  battery: Math.max(20, 100 - i * 1.1 - Math.random() * 3),
}))

export default function DeviceManagement() {
  const { socket, deviceStatus } = useApp()
  const [device, setDevice] = useState(deviceInfo)
  const [batteryHistoryData, setBatteryHistoryData] = useState(mockBatteryHistory)
  const [calibrating, setCalibrating] = useState(false)
  const [calDone, setCalDone] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [updateDone, setUpdateDone] = useState(false)
  const [updateProgress, setUpdateProgress] = useState(0)

  useEffect(() => {
    const fetchDeviceData = async () => {
      try {
        const res = await deviceService.getDevice()
        if (res.success && res.device) {
          setDevice(res.device)
          if (res.device.calibration?.status === 'calibrating') {
            setCalibrating(true)
            setCalDone(false)
          } else if (res.device.calibration?.status === 'calibrated') {
            setCalDone(true)
            setCalibrating(false)
          }
          if (res.device.firmware === res.device.latestFirmware) {
            setUpdateDone(true)
          }
        }
        const batRes = await deviceService.getBatteryHistory()
        if (batRes.success && batRes.history) {
          setBatteryHistoryData(batRes.history)
        }
      } catch (err) {
        console.error('Error fetching device details:', err)
      }
    }
    fetchDeviceData()

    if (!socket) return

    const handleDeviceUpdate = (payload) => {
      console.log('Received device update socket payload:', payload)
      if (payload.event === 'calibration_started') {
        setCalibrating(true)
        setCalDone(false)
      } else if (payload.event === 'calibration_completed') {
        setCalibrating(false)
        setCalDone(true)
        if (payload.device) {
          setDevice(payload.device)
        }
      } else if (payload.event === 'update_started') {
        setUpdating(true)
        setUpdateDone(false)
        setUpdateProgress(0)
      } else if (payload.event === 'update_progress') {
        setUpdating(true)
        setUpdateProgress(payload.progress || 0)
      } else if (payload.event === 'update_completed') {
        setUpdating(false)
        setUpdateDone(true)
        setUpdateProgress(100)
        if (payload.device) {
          setDevice(payload.device)
        }
      }
    }

    socket.on('deviceUpdate', handleDeviceUpdate)

    return () => {
      socket.off('deviceUpdate', handleDeviceUpdate)
    }
  }, [socket])

  const startCalibration = async () => {
    setCalibrating(true)
    setCalDone(false)
    try {
      await deviceService.calibrateDevice()
    } catch (err) {
      console.error('Calibration start failed:', err)
      setCalibrating(false)
    }
  }

  const startUpdate = async () => {
    setUpdating(true)
    setUpdateDone(false)
    setUpdateProgress(0)
    try {
      await deviceService.updateFirmware()
    } catch (err) {
      console.error('Firmware update start failed:', err)
      setUpdating(false)
    }
  }

  const sensorsList = device.sensors && device.sensors.length > 0 ? device.sensors : deviceInfo.sensors
  const activeStatus = deviceStatus === 'connected' ? 'connected' : 'disconnected'

  return (
    <div className="p-6 space-y-6">
      {/* Device Header */}
      <div className="glass-card">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, rgba(0,180,255,0.2), rgba(0,85,255,0.2))', border: '1px solid rgba(0,180,255,0.3)' }}>
            <MdDevices className="text-cyan-400 text-3xl" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="font-exo font-800 text-xl text-white">{device.model || 'CrutchIQ X1 Pro'}</h2>
              <StatusBadge status={activeStatus} pulse />
            </div>
            <div className="text-xs font-mono text-white/40 mt-1">S/N: {device.serial}</div>
            <div className="flex flex-wrap gap-4 mt-2 text-xs font-sans text-white/40">
              <span>Firmware: <span className="text-cyan-400 font-mono">{device.firmware}</span></span>
              <span>BT: <span className="text-white/60">{device.bluetooth || '5.2'}</span></span>
              <span>WiFi: <span className="text-white/60">{device.wifi || 'IEEE 802.11ac'}</span></span>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={startUpdate} disabled={updating || updateDone}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-exo font-700"
              style={{
                background: updateDone ? 'rgba(0,255,136,0.1)' : 'rgba(0,180,255,0.1)',
                border: updateDone ? '1px solid rgba(0,255,136,0.3)' : '1px solid rgba(0,180,255,0.3)',
                color: updateDone ? '#00ff88' : '#00b4ff',
                cursor: (updating || updateDone) ? 'default' : 'pointer'
              }}>
              {updating ? (
                <><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-4 h-4 rounded-full border-2 border-t-cyan-400 border-white/20" />
                  Updating ({updateProgress}%)...</>
              ) : updateDone ? (
                <><MdCheckCircle /> Updated!</>
              ) : (
                <><MdUpdate /> Update Firmware</>
              )}
            </motion.button>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={startCalibration} disabled={calibrating}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-exo font-700"
              style={{
                background: calDone ? 'rgba(0,255,136,0.1)' : 'rgba(168,85,247,0.1)',
                border: calDone ? '1px solid rgba(0,255,136,0.3)' : '1px solid rgba(168,85,247,0.3)',
                color: calDone ? '#00ff88' : '#a855f7',
                cursor: calibrating ? 'default' : 'pointer'
              }}>
              {calibrating ? (
                <><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-4 h-4 rounded-full border-2 border-t-purple-400 border-white/20" />
                  Calibrating...</>
              ) : calDone ? (
                <><MdCheckCircle /> Calibrated!</>
              ) : (
                <><MdBuildCircle /> Calibrate Sensors</>
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Calibration Progress */}
      {calibrating && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="glass-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-exo font-700 text-purple-400">Sensor Calibration in Progress...</span>
            <span className="text-xs font-mono text-white/40">Please keep device still</span>
          </div>
          <div className="space-y-2">
            {['IMU-6DOF Gyroscope', 'Accelerometer Bias', 'Pressure Array', 'IR Distance Sensor', 'PPG Pulse Sensor'].map((s, i) => (
              <div key={s} className="flex items-center gap-3">
                <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (Date.now() % 4000) / 40 - i * 15)}%` }}
                  transition={{ duration: 0.5 }}
                  className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <div className="h-full bg-purple-400" style={{ width: '100%' }} />
                </motion.div>
                <span className="text-xs font-mono text-white/40 w-40">{s}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Device Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <DeviceCard name="Connection Type" value={device.connection?.ssid || 'Apollo-IoT-Secure'} icon={MdWifi}
          status={activeStatus} color="#00b4ff" extra={`Signal: ${device.connection?.signal || -50} dBm`} />
        <DeviceCard name="Bluetooth" value={`BT ${device.bluetooth || '5.2'}`} icon={MdBluetooth}
          status={activeStatus} color="#a855f7" extra="Low Energy · Active" />
        <DeviceCard name="Battery Health" value={`${device.battery?.health || 98}% Health`} icon={MdBattery4Bar}
          status="online" color="#00ff88" extra={`${device.battery?.cycles || 0} charge cycles · ${device.battery?.voltage || 4.2}V`} />
        <DeviceCard name="Firmware Version" value={device.firmware} icon={MdMemory}
          status={updateDone ? "online" : "warning"} color="#ff9500"
          extra={updateDone ? "Up to date" : `Update available: ${device.latestFirmware}`} />
        <DeviceCard name="Active Sensors" value={`${sensorsList.length} Sensors`} icon={MdSensors}
          status={activeStatus} color="#00ffaa" extra="All nominal" />
        <DeviceCard name="Network Router" value="Apollo-IoT-Secure" icon={MdRouter}
          status={activeStatus} color="#00b4ff" extra="Enterprise WPA3 · 5GHz" />
      </div>

      {/* Battery + Sensors */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard title="Battery Level (24hr)" subtitle="Discharge trend analysis">
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={batteryHistoryData}>
              <defs>
                <linearGradient id="batGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="hour" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} interval={3} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#040f24', border: '1px solid rgba(0,180,255,0.2)', borderRadius: 8, fontSize: 11 }}
                formatter={(v) => [`${parseFloat(v).toFixed(1)}%`, 'Battery']} />
              <Area type="monotone" dataKey="battery" stroke="#00ff88" strokeWidth={2} fill="url(#batGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Sensor Status Table */}
        <div className="glass-card">
          <h3 className="section-title mb-4">Sensor Status Matrix</h3>
          <div className="space-y-2">
            {sensorsList.map((s, i) => {
              const health = [98, 100, 95, 99, 97, 96][i] || 98
              return (
                <div key={s} className="flex items-center gap-3 py-2"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <div className="w-2 h-2 rounded-full bg-neon-green"
                    style={{ boxShadow: '0 0 4px #00ff88', flexShrink: 0 }} />
                  <span className="text-sm font-mono text-white/70 flex-1">{s}</span>
                  <div className="w-20 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <div className="h-full rounded-full" style={{ width: `${health}%`, background: '#00ff88' }} />
                  </div>
                  <span className="text-xs font-mono text-neon-green w-10 text-right">{health}%</span>
                </div>
              )
            })}
          </div>
          <div className="mt-3 p-3 rounded-xl flex items-center gap-2"
            style={{ background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.15)' }}>
            <MdCheckCircle className="text-neon-green flex-shrink-0" />
            <span className="text-xs font-sans text-white/60">All sensors operating within nominal parameters</span>
          </div>
        </div>
      </div>
    </div>
  )
}
