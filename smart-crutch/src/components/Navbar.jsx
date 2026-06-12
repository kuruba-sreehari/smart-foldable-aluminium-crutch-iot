import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdSearch, MdNotifications, MdSettings, MdBolt } from 'react-icons/md'
import { useApp } from '../context/AppContext'
import NotificationPanel from './NotificationPanel'

export default function Navbar({ title }) {
  const { notifications, unreadCount, searchQuery, setSearchQuery, theme, setTheme } = useApp()
  const [showNotif, setShowNotif] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  const now = new Date()
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

  const handleSearch = () => {
    setSearchQuery(searchQuery)
  }

  return (
    <header className="h-16 flex items-center justify-between px-6 sticky top-0 z-20"
      style={{
        background: 'rgba(4,15,36,0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(0,180,255,0.1)',
      }}>
      {/* Left */}
      <div>
        <h1 className="font-exo font-700 text-white text-lg leading-tight">{title}</h1>
        <div className="text-xs text-white/40 font-mono">{dateStr} · {timeStr}</div>
      </div>

      {/* Center Search */}
      <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl w-72"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(0,180,255,0.1)' }}>
        <button onClick={handleSearch} className="focus:outline-none flex items-center justify-center text-white/30 hover:text-white/60 transition-colors" title="Search">
          <MdSearch className="text-lg" />
        </button>
        <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          placeholder="Search sensors, alerts, history..."
          className="bg-transparent text-sm text-white placeholder-white/30 outline-none w-full font-sans" />
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Live indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg"
          style={{ background: 'rgba(0,255,136,0.07)', border: '1px solid rgba(0,255,136,0.15)' }}>
          <MdBolt className="text-neon-green text-base" />
          <span className="text-xs font-mono text-neon-green font-600">LIVE</span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button onClick={() => setShowNotif(!showNotif)}
            className="relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 hover:bg-white/5"
            style={{ border: '1px solid rgba(0,180,255,0.15)' }}>
            <MdNotifications className="text-white/60 text-lg" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-xs flex items-center justify-center font-800"
                style={{ background: '#ff003c', boxShadow: '0 0 8px #ff003c', fontSize: '9px' }}>
                {unreadCount}
              </span>
            )}
          </button>
          <AnimatePresence>
            {showNotif && <NotificationPanel onClose={() => setShowNotif(false)} />}
          </AnimatePresence>
        </div>

        {/* Settings */}
        <div className="relative">
          <button onClick={() => setShowSettings(prev => !prev)}
            aria-label="Open settings"
            aria-haspopup="dialog"
            aria-expanded={showSettings}
            data-testid="settings-button"
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/5 transition-all"
            style={{ border: '1px solid rgba(0,180,255,0.15)' }}>
            <MdSettings className="text-white/60 text-lg" />
          </button>
          <AnimatePresence>
            {showSettings && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="absolute right-0 top-12 z-50 w-72 rounded-2xl overflow-hidden"
                style={{ background: 'rgba(4,15,36,0.95)', border: '1px solid rgba(0,180,255,0.2)', boxShadow: '0 20px 60px rgba(0,0,0,0.35)' }}>
                <div className="px-4 py-3 flex items-center justify-between border-b border-white/10">
                  <span className="font-exo font-700 text-sm text-white">Settings</span>
                  <button onClick={() => setShowSettings(false)}
                    aria-label="Close settings"
                    className="text-white/50 hover:text-white transition-colors text-sm">
                    Close
                  </button>
                </div>
                <div className="px-4 py-4 space-y-3">
                  <button onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
                    className="w-full text-left px-3 py-3 rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10 transition-all">
                    Theme: <span className="font-exo font-700">{theme === 'dark' ? 'Dark' : 'Light'}</span>
                  </button>
                  <button onClick={() => { setSearchQuery(''); setShowSettings(false) }}
                    className="w-full text-left px-3 py-3 rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10 transition-all"
                    title="Clear current search"
                    data-testid="clear-search-button">
                    Clear search filter
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
