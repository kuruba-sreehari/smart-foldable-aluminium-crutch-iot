import { motion } from 'framer-motion'
import StatusBadge from './StatusBadge'

export default function DeviceCard({ name, value, status, icon: Icon, color = '#00b4ff', extra }) {
  return (
    <motion.div whileHover={{ scale: 1.01 }} className="glass-card flex items-center gap-4">
      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}12`, border: `1px solid ${color}25` }}>
        <Icon style={{ color, fontSize: 22 }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-white/40 font-exo font-600 uppercase tracking-wider">{name}</div>
        <div className="font-mono text-base font-600 text-white mt-0.5 truncate">{value}</div>
        {extra && <div className="text-xs text-white/30 font-sans">{extra}</div>}
      </div>
      {status && <StatusBadge status={status} />}
    </motion.div>
  )
}
