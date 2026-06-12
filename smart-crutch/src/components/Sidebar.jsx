import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MdDashboard, MdSensors, MdPsychology, MdFitnessCenter,
  MdWarning, MdLocationOn, MdDevices, MdPerson, MdLogout,
  MdChevronLeft, MdChevronRight, MdCrisisAlert
} from 'react-icons/md'
import { useApp } from '../context/AppContext'

const navItems = [
  { to: '/dashboard', icon: MdDashboard, label: 'Dashboard' },
  { to: '/sensors', icon: MdSensors, label: 'Sensors' },
  { to: '/analytics', icon: MdPsychology, label: 'AI Analytics' },
  { to: '/rehab', icon: MdFitnessCenter, label: 'Rehabilitation' },
  { to: '/emergency', icon: MdCrisisAlert, label: 'Emergency' },
  { to: '/gps', icon: MdLocationOn, label: 'GPS Track' },
  { to: '/device', icon: MdDevices, label: 'Device' },
  { to: '/profile', icon: MdPerson, label: 'Profile' },
]

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout, deviceStatus } = useApp()
  const navigate = useNavigate()

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-screen z-30 flex flex-col overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #040f24 0%, #020818 100%)',
        borderRight: '1px solid rgba(0,180,255,0.12)',
        boxShadow: '4px 0 24px rgba(0,0,0,0.6)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #00b4ff, #0055ff)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
            </svg>
          </div>
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-neon-green border-2 border-dark-900"
            style={{ boxShadow: '0 0 6px #00ff88' }} />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="font-exo font-800 text-white text-base leading-tight">CrutchIQ</div>
              <div className="text-xs text-cyan-400 font-mono">IoT Platform v2.1</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Device Status */}
      {!collapsed && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="mx-3 mt-3 px-3 py-2 rounded-xl"
          style={{ background: 'rgba(0,255,136,0.07)', border: '1px solid rgba(0,255,136,0.15)' }}>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" style={{ boxShadow: '0 0 6px #00ff88' }} />
            <span className="text-xs font-mono text-neon-green">Device Online</span>
          </div>
          <div className="text-xs text-white/50 mt-0.5 font-mono">CrutchIQ X1 Pro · 74%</div>
        </motion.div>
      )}

      {/* Nav Items */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : 'text-white/50'}`
            }
          >
            <Icon className="text-xl flex-shrink-0" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }} className="text-sm">
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="border-t border-white/5 p-3">
        {!collapsed && (
          <div className="flex items-center gap-2 mb-2 px-1">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-800 font-exo text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #00b4ff, #0055ff)' }}>
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-600 text-white truncate">{user.name}</div>
              <div className="text-xs text-white/40 truncate">{user.id}</div>
            </div>
          </div>
        )}
        <button onClick={() => { logout(); navigate('/login') }}
          className="nav-item w-full text-white/40 hover:text-red-400 hover:bg-red-500/10">
          <MdLogout className="text-xl flex-shrink-0" />
          {!collapsed && <span className="text-sm">Logout</span>}
        </button>
      </div>

      {/* Collapse toggle */}
      <button onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-xs"
        style={{ background: '#071630', border: '1px solid rgba(0,180,255,0.3)', color: '#00b4ff' }}>
        {collapsed ? <MdChevronRight /> : <MdChevronLeft />}
      </button>
    </motion.aside>
  )
}
