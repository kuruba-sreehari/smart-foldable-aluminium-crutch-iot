import { motion } from 'framer-motion'

export default function SensorCard({ icon: Icon, label, value, unit, color = '#00b4ff', trend, subtext, animate = false }) {
  return (
    <motion.div whileHover={{ scale: 1.02, y: -2 }} transition={{ duration: 0.2 }}
      className="glass-card relative overflow-hidden group cursor-pointer">
      {/* Background glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at 50% 0%, ${color}08 0%, transparent 70%)` }} />
      
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
        style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />

      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
          <Icon style={{ color, fontSize: 20 }} />
        </div>
        {trend !== undefined && (
          <div className={`text-xs font-mono px-2 py-0.5 rounded-lg ${trend >= 0 ? 'text-neon-green' : 'text-red-400'}`}
            style={{ background: trend >= 0 ? 'rgba(0,255,136,0.1)' : 'rgba(255,0,60,0.1)' }}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </div>
        )}
      </div>

      <div className="mt-1">
        <div className="text-xs text-white/40 font-exo font-600 uppercase tracking-wider mb-1">{label}</div>
        <div className="flex items-baseline gap-1.5">
          <motion.span
            key={value}
            initial={animate ? { opacity: 0, y: 4 } : false}
            animate={{ opacity: 1, y: 0 }}
            className="font-mono text-2xl font-700"
            style={{ color, textShadow: `0 0 12px ${color}` }}>
            {value}
          </motion.span>
          {unit && <span className="text-sm text-white/40 font-mono">{unit}</span>}
        </div>
        {subtext && <div className="text-xs text-white/30 mt-1 font-sans">{subtext}</div>}
      </div>
    </motion.div>
  )
}
