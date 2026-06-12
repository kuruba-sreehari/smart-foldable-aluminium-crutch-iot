import { motion } from 'framer-motion'

export default function AnalyticsCard({ title, value, unit, description, color = '#00b4ff', icon: Icon, progress }) {
  return (
    <motion.div whileHover={{ scale: 1.01 }} className="glass-card">
      <div className="flex items-center gap-3 mb-3">
        {Icon && (
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
            <Icon style={{ color, fontSize: 20 }} />
          </div>
        )}
        <div>
          <div className="text-xs text-white/40 font-exo font-600 uppercase tracking-wider">{title}</div>
          <div className="flex items-baseline gap-1">
            <span className="font-mono text-xl font-700" style={{ color }}>{value}</span>
            {unit && <span className="text-xs text-white/40 font-mono">{unit}</span>}
          </div>
        </div>
      </div>
      {progress !== undefined && (
        <div className="mt-2">
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${color}, ${color}aa)`, boxShadow: `0 0 6px ${color}` }} />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-xs text-white/30 font-mono">{progress}%</span>
            {description && <span className="text-xs text-white/30 font-sans">{description}</span>}
          </div>
        </div>
      )}
      {!progress && description && <p className="text-xs text-white/40 mt-1 font-sans">{description}</p>}
    </motion.div>
  )
}
