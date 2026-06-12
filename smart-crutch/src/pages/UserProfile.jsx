import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MdEdit, MdPerson, MdLocalHospital, MdFitnessCenter, MdSave, MdClose, MdDarkMode, MdLightMode, MdShield, MdBarChart } from 'react-icons/md'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts'
import { useApp } from '../context/AppContext'
import StatusBadge from '../components/StatusBadge'
import { authService } from '../services/api'

export default function UserProfile() {
  const { user, setUser, theme, setTheme } = useApp()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ ...user })

  useEffect(() => {
    setForm({ ...user })
  }, [user])

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const toggleSetting = key => setForm(f => ({
    ...f,
    privacySecuritySettings: f.privacySecuritySettings.map(item =>
      item.key === key ? { ...item, enabled: !item.enabled } : item
    ),
  }))
  const save = async () => {
    try {
      // 1. Update personal details
      await authService.updateProfile({
        name: form.name,
        email: form.email,
        phone: form.phone,
        age: Number(form.age),
        condition: form.condition,
        doctor: form.doctor,
        hospital: form.hospital,
        recoveryGoal: form.recoveryGoal
      });
      
      // 2. Update privacy settings
      const enc = form.privacySecuritySettings.find(s => s.key === 'encryption')?.enabled;
      const tfa = form.privacySecuritySettings.find(s => s.key === 'twoFactor')?.enabled;
      const ds = form.privacySecuritySettings.find(s => s.key === 'dataSharing')?.value;
      const lt = form.privacySecuritySettings.find(s => s.key === 'locationTracking')?.value;
      
      await authService.updatePrivacySettings({
        encryption: enc,
        twoFactor: tfa,
        dataSharing: ds,
        locationTracking: lt
      });
      
      // Re-fetch profile to keep sync
      const res = await authService.getMe();
      if (res.success && res.user) {
        // Retain recovery stats color cards
        const stats = user.stats;
        setUser({
          ...res.user,
          stats
        });
      }
      setEditing(false);
    } catch (err) {
      console.error("Failed to save profile changes: ", err);
    }
  }

  const radarData = [
    { axis: 'Strength', val: 68 },
    { axis: 'Balance', val: 61 },
    { axis: 'Endurance', val: 74 },
    { axis: 'Flexibility', val: 55 },
    { axis: 'Coordination', val: 70 },
    { axis: 'Gait', val: 72 },
  ]

  const stats = form.stats || [
    { label: 'Total Steps', val: '47,382', color: '#00b4ff' },
    { label: 'Distance Walked', val: '34.6 km', color: '#00ff88' },
    { label: 'Sessions', val: '28 / 30', color: '#ff9500' },
    { label: 'Rehab Score', val: '76%', color: '#a855f7' },
    { label: 'Fall Events', val: '1', color: '#ff003c' },
    { label: 'Active Days', val: '26', color: '#00ffaa' },
  ]

  const personalInfoFields = [
    { key: 'name', label: 'Full Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'age', label: 'Age', type: 'number' },
    { key: 'id', label: 'Patient ID', readonly: true },
    { key: 'joined', label: 'Joined Date', type: 'date' },
  ]

  const medicalDetailsFields = [
    { key: 'condition', label: 'Medical Condition' },
    { key: 'doctor', label: 'Primary Doctor' },
    { key: 'hospital', label: 'Hospital / Clinic' },
    { key: 'recoveryGoal', label: 'Recovery Goal' },
  ]

  const securitySettings = form.privacySecuritySettings || []

  const inputClass = "w-full px-3 py-2.5 rounded-xl text-white text-sm outline-none font-sans"
  const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,180,255,0.2)' }

  return (
    <div className="p-6 space-y-6">
      {/* Profile Header */}
      <div className="glass-card">
        <div className="flex flex-col md:flex-row gap-5 items-start md:items-center">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-exo font-900 text-white"
              style={{ background: 'linear-gradient(135deg, #00b4ff, #0055ff)', boxShadow: '0 0 20px rgba(0,180,255,0.4)' }}>
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-neon-green border-2 border-dark-900"
              style={{ boxShadow: '0 0 6px #00ff88' }} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="font-exo font-800 text-xl text-white">{user.name}</h2>
              <StatusBadge status="online" />
            </div>
            <div className="text-sm text-white/50 font-mono mt-1">{user.id} · Age {user.age}</div>
            <div className="text-sm text-white/40 font-sans mt-0.5">{user.condition}</div>
            <div className="flex flex-wrap gap-3 mt-2 text-xs text-white/30 font-sans">
              <span>🏥 {user.hospital}</span>
              <span>👨‍⚕️ {user.doctor}</span>
              <span>📅 Joined {user.joined}</span>
            </div>
          </div>

          <div className="flex gap-2">
            {/* Dark Mode Toggle */}
            <button onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,180,255,0.2)' }}>
              {theme === 'dark' ? <MdLightMode className="text-yellow-400" /> : <MdDarkMode className="text-cyan-400" />}
            </button>

            {!editing ? (
              <button onClick={() => setEditing(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-exo font-700 text-cyan-400"
                style={{ background: 'rgba(0,180,255,0.1)', border: '1px solid rgba(0,180,255,0.3)' }}>
                <MdEdit /> Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={save}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-exo font-700 text-neon-green"
                  style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.3)' }}>
                  <MdSave /> Save
                </button>
                <button onClick={() => { setEditing(false); setForm({ ...user }) }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(255,0,60,0.1)', border: '1px solid rgba(255,0,60,0.2)' }}>
                  <MdClose className="text-red-400" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Edit / View Info */}
        <div className="xl:col-span-2 space-y-4">
          {/* Personal Info */}
          <div className="glass-card">
            <div className="flex items-center gap-2 mb-4">
              <MdPerson className="text-cyan-400" />
              <h3 className="section-title">Personal Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {personalInfoFields.map(({ key, label, type = 'text', readonly }) => (
                <div key={key}>
                  <label className="text-xs font-exo font-600 text-white/40 uppercase tracking-wider mb-1 block">{label}</label>
                  {editing && !readonly ? (
                    <input value={form[key] || ''} onChange={set(key)} type={type}
                      className={inputClass} style={inputStyle} />
                  ) : (
                    <div className="px-3 py-2.5 rounded-xl text-white/80 text-sm font-sans"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      {form[key]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Medical Info */}
          <div className="glass-card">
            <div className="flex items-center gap-2 mb-4">
              <MdLocalHospital className="text-red-400" />
              <h3 className="section-title">Medical Details</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {medicalDetailsFields.map(({ key, label }) => (
                <div key={key} className={key === 'hospital' ? 'md:col-span-2' : ''}>
                  <label className="text-xs font-exo font-600 text-white/40 uppercase tracking-wider mb-1 block">{label}</label>
                  {editing ? (
                    <input value={form[key] || ''} onChange={set(key)} type="text"
                      className={inputClass} style={inputStyle} />
                  ) : (
                    <div className="px-3 py-2.5 rounded-xl text-white/80 text-sm font-sans"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      {form[key]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Recovery Stats */}
          <div className="glass-card">
            <div className="flex items-center gap-2 mb-4">
              <MdBarChart className="text-neon-green" />
              <h3 className="section-title">Recovery Statistics</h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {stats.map(({ label, val, color }) => (
                <div key={label} className="text-center p-3 rounded-xl"
                  style={{ background: `${color}08`, border: `1px solid ${color}20` }}>
                  <div className="font-mono text-lg font-700" style={{ color }}>{val}</div>
                  <div className="text-xs text-white/40 font-sans mt-0.5">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Radar + Security */}
        <div className="space-y-4">
          <div className="glass-card">
            <h3 className="section-title mb-3">Physical Performance</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="axis" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }} />
                <Radar dataKey="val" stroke="#00b4ff" fill="#00b4ff" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
            <div className="text-center text-xs text-white/30 font-sans">Based on 30-day assessment</div>
          </div>

          <div className="glass-card">
            <div className="flex items-center gap-2 mb-4">
              <MdShield className="text-purple-400" />
              <h3 className="section-title">Privacy & Security</h3>
            </div>
            <div className="space-y-3">
              {securitySettings.map(({ key, label, value, enabled }) => (
                <div key={key} className="flex items-center justify-between py-2"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <div>
                    <div className="text-sm text-white/70 font-sans">{label}</div>
                    <div className="text-xs text-white/30 font-mono">{value}</div>
                  </div>
                  <button onClick={() => toggleSetting(key)}
                    className="w-10 h-5 rounded-full flex items-center transition-all"
                    style={{ background: enabled ? 'rgba(0,255,136,0.3)' : 'rgba(255,255,255,0.1)', padding: '2px' }}>
                    <motion.div animate={{ x: enabled ? 20 : 0 }} transition={{ duration: 0.2 }}
                      className="w-4 h-4 rounded-full"
                      style={{ background: enabled ? '#00ff88' : 'rgba(255,255,255,0.4)' }} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
