export default function StatusBadge({ status, pulse = false }) {
  const map = {
    connected: { label: 'Connected', color: '#00ff88', bg: 'rgba(0,255,136,0.1)' },
    disconnected: { label: 'Disconnected', color: '#ff003c', bg: 'rgba(255,0,60,0.1)' },
    warning: { label: 'Warning', color: '#ffee00', bg: 'rgba(255,238,0,0.1)' },
    standby: { label: 'Standby', color: '#00b4ff', bg: 'rgba(0,180,255,0.1)' },
    calibrating: { label: 'Calibrating', color: '#a855f7', bg: 'rgba(168,85,247,0.1)' },
    online: { label: 'Online', color: '#00ff88', bg: 'rgba(0,255,136,0.1)' },
    offline: { label: 'Offline', color: '#ff003c', bg: 'rgba(255,0,60,0.1)' },
  }
  const s = map[status] || map.standby
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-600 font-exo"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.color}30` }}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${pulse ? 'animate-pulse' : ''}`}
        style={{ background: s.color, boxShadow: `0 0 4px ${s.color}` }} />
      {s.label}
    </span>
  )
}
