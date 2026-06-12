import { motion } from 'framer-motion'

export default function ChartCard({ title, subtitle, children, action }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="glass-card">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-exo font-700 text-sm text-white">{title}</h3>
          {subtitle && <p className="text-xs text-white/40 mt-0.5 font-sans">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
      {children}
    </motion.div>
  )
}
