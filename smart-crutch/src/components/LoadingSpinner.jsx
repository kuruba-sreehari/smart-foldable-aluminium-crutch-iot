import { motion } from 'framer-motion'

export default function LoadingSpinner({ size = 40, color = '#00b4ff' }) {
  return (
    <div className="flex items-center justify-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.2, ease: 'linear', repeat: Infinity }}
        style={{
          width: size, height: size,
          borderRadius: '50%',
          border: `2px solid ${color}20`,
          borderTopColor: color,
          boxShadow: `0 0 10px ${color}`,
        }} />
    </div>
  )
}
