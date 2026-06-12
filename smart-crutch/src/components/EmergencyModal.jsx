import { motion, AnimatePresence } from 'framer-motion'
import { MdClose, MdWarning, MdLocationOn, MdPhone, MdCrisisAlert } from 'react-icons/md'
import { useApp } from '../context/AppContext'

export default function EmergencyModal() {
  const { emergencyAlert, setEmergencyAlert } = useApp()

  return (
    <AnimatePresence>
      {emergencyAlert && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}>
          <motion.div initial={{ scale: 0.8, y: 20 }} animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 20 }}
            className="w-full max-w-sm rounded-2xl overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #1a0008, #0a0018)',
              border: '1px solid rgba(255,0,60,0.4)',
              boxShadow: '0 0 40px rgba(255,0,60,0.3), 0 0 80px rgba(255,0,60,0.1)',
            }}>
            {/* Animated top bar */}
            <div className="h-1 w-full animate-pulse"
              style={{ background: 'linear-gradient(90deg, #ff003c, #ff6b00, #ff003c)' }} />
            
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1, repeat: Infinity }}
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(255,0,60,0.2)', border: '2px solid rgba(255,0,60,0.5)' }}>
                  <MdCrisisAlert style={{ color: '#ff003c', fontSize: 24 }} />
                </motion.div>
                <div>
                  <div className="font-exo font-800 text-red-400 text-lg">FALL DETECTED</div>
                  <div className="text-xs text-white/50 font-mono">09:23:14 · Location tracked</div>
                </div>
              </div>

              <div className="space-y-2 mb-5">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.04)' }}>
                  <MdLocationOn className="text-red-400 text-sm" />
                  <span className="text-xs text-white/70 font-sans">Corridor B, Apollo Hospitals</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.04)' }}>
                  <MdWarning className="text-yellow-400 text-sm" />
                  <span className="text-xs text-white/70 font-sans">Impact magnitude: High · Patient unresponsive</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-4">
                <button className="py-2.5 rounded-xl font-exo font-700 text-sm text-white transition-all"
                  style={{ background: 'rgba(0,255,136,0.15)', border: '1px solid rgba(0,255,136,0.3)' }}>
                  <MdPhone className="inline mr-1" /> Call Nurse
                </button>
                <button className="py-2.5 rounded-xl font-exo font-700 text-sm text-white transition-all animate-pulse"
                  style={{ background: 'rgba(255,0,60,0.2)', border: '1px solid rgba(255,0,60,0.5)' }}>
                  SOS Active
                </button>
              </div>

              <button onClick={() => setEmergencyAlert(false)}
                className="w-full py-2.5 rounded-xl text-sm text-white/60 hover:text-white font-exo font-600 transition-all"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <MdClose className="inline mr-1" /> Dismiss Alert
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
