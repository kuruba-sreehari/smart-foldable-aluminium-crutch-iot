import { motion } from 'framer-motion'
import { MdClose, MdWarning, MdCheckCircle, MdInfo, MdError } from 'react-icons/md'
import { useApp } from '../context/AppContext'

const icons = {
  warning: { icon: MdWarning, color: '#ffee00', bg: 'rgba(255,238,0,0.1)' },
  success: { icon: MdCheckCircle, color: '#00ff88', bg: 'rgba(0,255,136,0.1)' },
  info: { icon: MdInfo, color: '#00b4ff', bg: 'rgba(0,180,255,0.1)' },
  danger: { icon: MdError, color: '#ff003c', bg: 'rgba(255,0,60,0.1)' },
}

export default function NotificationPanel({ onClose }) {
  const { notifications, markNotifRead, markAllRead, searchQuery } = useApp()

  const filteredNotifications = notifications.filter(n => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return n.msg.toLowerCase().includes(query) || n.type.toLowerCase().includes(query)
  })

  return (
    <motion.div initial={{ opacity: 0, y: -10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      className="absolute right-0 top-12 w-80 rounded-2xl overflow-hidden z-50"
      style={{
        background: 'rgba(4,15,36,0.95)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(0,180,255,0.2)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.7)',
      }}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <span className="font-exo font-700 text-sm text-white">Notifications</span>
        <button onClick={onClose} className="text-white/40 hover:text-white">
          <MdClose />
        </button>
      </div>
      <div className="max-h-72 overflow-y-auto">
        {filteredNotifications.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-white/30 font-sans">
            No matching notifications found
          </div>
        ) : (
          filteredNotifications.map(n => {
            const { icon: Icon, color, bg } = icons[n.type] || icons.info
            return (
              <div key={n.id} onClick={() => markNotifRead(n.id)}
                className={`flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-white/5 transition-all ${!n.read ? 'bg-white/[0.02]' : ''}`}
                style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: bg }}>
                  <Icon style={{ color, fontSize: 14 }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/80 font-sans">{n.msg}</p>
                  <p className="text-xs text-white/30 mt-0.5 font-mono">{n.time}</p>
                </div>
                {!n.read && <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0"
                  style={{ background: color, boxShadow: `0 0 6px ${color}` }} />}
              </div>
            )
          })
        )}
      </div>
      <div className="px-4 py-2 border-t border-white/5">
        <button onClick={markAllRead}
          className="text-xs text-cyan-400 hover:text-cyan-300 font-600"
          disabled={notifications.every(n => n.read)}
          style={{ opacity: notifications.every(n => n.read) ? 0.5 : 1 }}>
          Mark all as read
        </button>
      </div>
    </motion.div>
  )
}
