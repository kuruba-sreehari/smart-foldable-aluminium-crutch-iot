import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdCrisisAlert, MdLocationOn, MdPhone, MdWarning, MdClose, MdCheckCircle, MdEdit, MdAdd, MdDelete } from 'react-icons/md'
import { emergencyHistory } from '../data/mockData'
import { useApp } from '../context/AppContext'
import StatusBadge from '../components/StatusBadge'
import { emergencyService, gpsService } from '../services/api'

const initialContacts = [
  { name: 'Dr. Priya Nair', role: 'Primary Physician', phone: '+91 98400 12345', available: true },
  { name: 'Riya Sharma', role: 'Emergency Contact (Daughter)', phone: '+91 98400 67890', available: true },
  { name: 'Apollo Emergency', role: 'Hospital Emergency', phone: '044-2829 0200', available: true },
  { name: 'National Emergency', role: 'Ambulance', phone: '108', available: true },
]

export default function Emergency() {
  const { setEmergencyAlert, searchQuery } = useApp()
  const [sosSent, setSosSent] = useState(false)
  const [sosCooldown, setSosCooldown] = useState(false)
  const [contacts, setContacts] = useState(initialContacts)
  const [history, setHistory] = useState([])
  const [coords, setCoords] = useState({ lat: 13.0827, lng: 80.2707 })
  const [locationName, setLocationName] = useState('Corridor B, Apollo Hospitals')
  const [locationFloor] = useState('2nd Floor, Ward 204')
  const [gpsAccuracy, setGpsAccuracy] = useState('±3.2 meters')
  const [lastUpdate, setLastUpdate] = useState(new Date().toLocaleTimeString())
  
  const [contactModalOpen, setContactModalOpen] = useState(false)
  const [editingIndex, setEditingIndex] = useState(-1)
  const [contactForm, setContactForm] = useState({ name: '', role: '', phone: '' })

  const formatTime = (timestamp) => {
    if (!timestamp) return 'Just now'
    const diffMs = Date.now() - new Date(timestamp).getTime()
    const diffMins = Math.floor(diffMs / 60000)
    if (diffMins < 1) return 'Just now'
    if (diffMins >= 1440) return `${Math.floor(diffMins / 1440)}d ago`
    if (diffMins >= 60) return `${Math.floor(diffMins / 60)}h ago`
    return `${diffMins}m ago`
  }

  useEffect(() => {
    const loadEmergencyData = async () => {
      try {
        const contactsRes = await emergencyService.getContacts()
        if (contactsRes.success && contactsRes.contacts && contactsRes.contacts.length > 0) {
          setContacts(contactsRes.contacts)
        }
        const historyRes = await emergencyService.getEmergencyHistory()
        if (historyRes.success && historyRes.history) {
          setHistory(historyRes.history)
        }
        const gpsRes = await gpsService.getLiveLocation()
        if (gpsRes.success && gpsRes.coords) {
          const { latitude, longitude, accuracy, description } = gpsRes.coords
          setCoords({ lat: latitude, lng: longitude })
          setGpsAccuracy(`±${accuracy} meters`)
          setLocationName(description || 'Corridor B, Apollo Hospitals')
          setLastUpdate(new Date().toLocaleTimeString())
        }
      } catch (err) {
        console.error('Failed to load emergency data:', err)
      }
    }
    loadEmergencyData()
  }, [])

  const openAddContact = () => {
    setEditingIndex(-1)
    setContactForm({ name: '', role: '', phone: '' })
    setContactModalOpen(true)
  }

  const openEditContact = (index) => {
    setEditingIndex(index)
    setContactForm({ ...contacts[index] })
    setContactModalOpen(true)
  }

  const handleContactChange = (field) => (e) => {
    setContactForm(f => ({ ...f, [field]: e.target.value }))
  }

  const saveContact = async () => {
    if (!contactForm.name.trim() || !contactForm.role.trim() || !contactForm.phone.trim()) return

    try {
      if (editingIndex >= 0) {
        const contactId = contacts[editingIndex]._id
        const res = await emergencyService.editContact(contactId, contactForm)
        if (res.success) {
          setContacts(res.contacts)
        }
      } else {
        const res = await emergencyService.addContact(contactForm)
        if (res.success) {
          setContacts(res.contacts)
        }
      }
    } catch (err) {
      console.error('Failed to save contact:', err)
    }

    setContactModalOpen(false)
    setEditingIndex(-1)
  }

  const handleDeleteContact = async (contactId) => {
    try {
      const res = await emergencyService.deleteContact(contactId)
      if (res.success) {
        setContacts(res.contacts)
      }
    } catch (err) {
      console.error('Failed to delete contact:', err)
    }
  }

  const filteredContacts = contacts.filter(c => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return c.name.toLowerCase().includes(query) || c.role.toLowerCase().includes(query) || c.phone.toLowerCase().includes(query)
  })

  const filteredHistory = (history.length > 0 ? history : emergencyHistory).filter(e => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    const loc = typeof e.location === 'object' ? e.location?.description || '' : e.location || ''
    return e.type.toLowerCase().includes(query) || loc.toLowerCase().includes(query) || e.severity.toLowerCase().includes(query)
  })

  const triggerSOS = async () => {
    setSosSent(true)
    setSosCooldown(true)
    setEmergencyAlert(true)
    try {
      await emergencyService.triggerSOS({
        latitude: coords.lat,
        longitude: coords.lng,
        description: `${locationName}, ${locationFloor}`
      })
      const historyRes = await emergencyService.getEmergencyHistory()
      if (historyRes.success && historyRes.history) {
        setHistory(historyRes.history)
      }
    } catch (err) {
      console.error('Failed to dispatch SOS alert:', err)
    } finally {
      setTimeout(() => setSosCooldown(false), 8000)
    }
  }

  const handleCancelSOS = async () => {
    setSosSent(false)
    setSosCooldown(false)
    setEmergencyAlert(false)
    try {
      const latestUnresolved = history.find(h => !h.resolved && h.type === 'SOS Triggered')
      if (latestUnresolved) {
        await emergencyService.resolveAlert(latestUnresolved._id)
        const historyRes = await emergencyService.getEmergencyHistory()
        if (historyRes.success && historyRes.history) {
          setHistory(historyRes.history)
        }
      }
    } catch (err) {
      console.error('Failed to cancel SOS alert:', err)
    }
  }

  const severityStyle = {
    critical: { color: '#ff003c', bg: 'rgba(255,0,60,0.1)', label: 'Critical' },
    high: { color: '#ff6b00', bg: 'rgba(255,107,0,0.1)', label: 'High' },
    medium: { color: '#ffee00', bg: 'rgba(255,238,0,0.1)', label: 'Medium' },
    low: { color: '#00ff88', bg: 'rgba(0,255,136,0.1)', label: 'Low' },
  }

  return (
    <div className="p-6 space-y-6">
      {/* SOS + GPS Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* SOS Button */}
        <div className="glass-card flex flex-col items-center py-8">
          <div className="text-xs font-exo font-700 text-white/40 uppercase tracking-widest mb-6">Emergency SOS</div>
          
          <div className="relative mb-6">
            {sosCooldown && (
              <>
                <motion.div animate={{ scale: [1, 2.5], opacity: [0.5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 rounded-full"
                  style={{ background: 'rgba(255,0,60,0.4)' }} />
                <motion.div animate={{ scale: [1, 2], opacity: [0.3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                  className="absolute inset-0 rounded-full"
                  style={{ background: 'rgba(255,0,60,0.3)' }} />
              </>
            )}
            <motion.button
              whileHover={!sosCooldown ? { scale: 1.05 } : {}}
              whileTap={!sosCooldown ? { scale: 0.95 } : {}}
              onClick={!sosCooldown ? triggerSOS : undefined}
              className="relative w-32 h-32 rounded-full flex flex-col items-center justify-center font-exo font-900 text-xl text-white"
              style={{
                background: sosCooldown
                  ? 'radial-gradient(circle, #8b0020, #4a0010)'
                  : 'radial-gradient(circle, #ff003c, #8b0020)',
                boxShadow: sosCooldown
                  ? '0 0 40px rgba(255,0,60,0.7), 0 0 80px rgba(255,0,60,0.3)'
                  : '0 0 25px rgba(255,0,60,0.4)',
                border: '3px solid rgba(255,0,60,0.6)',
                cursor: sosCooldown ? 'default' : 'pointer',
              }}>
              <MdCrisisAlert className="text-4xl mb-1" />
              <span className="text-base">SOS</span>
            </motion.button>
          </div>

          {sosSent ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="text-center px-4">
              <div className="text-sm font-exo font-700 text-red-400 mb-1">🚨 SOS ACTIVATED</div>
              <div className="text-xs text-white/50 font-sans">Emergency contacts notified · Location shared · Medical team alerted</div>
              <button onClick={handleCancelSOS}
                className="mt-3 text-xs text-white/40 hover:text-white flex items-center gap-1 mx-auto">
                <MdClose className="text-sm" /> Cancel SOS
              </button>
            </motion.div>
          ) : (
            <div className="text-center">
              <div className="text-sm text-white/50 font-sans">Tap to send emergency alert</div>
              <div className="text-xs text-white/30 mt-1">Contacts notified · GPS shared</div>
            </div>
          )}
        </div>

        {/* GPS Location Card */}
        <div className="glass-card">
          <div className="flex items-center gap-2 mb-4">
            <MdLocationOn className="text-cyan-400 text-xl" />
            <h3 className="section-title">Current Location</h3>
            <StatusBadge status="online" pulse />
          </div>
          {/* Map visualizer */}
          <div className="relative h-36 rounded-xl overflow-hidden mb-3"
            style={{ background: 'linear-gradient(135deg, #071630, #0a1d40)' }}>
            <div className="absolute inset-0"
              style={{
                backgroundImage: 'radial-gradient(circle, rgba(0,180,255,0.06) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }} />
            {/* Grid lines */}
            <svg className="absolute inset-0 w-full h-full opacity-10">
              {[20,40,60,80].map(y => <line key={y} x1="0" y1={`${y}%`} x2="100%" y2={`${y}%`} stroke="#00b4ff" strokeWidth="0.5" />)}
              {[20,40,60,80].map(x => <line key={x} x1={`${x}%`} y1="0" x2={`${x}%`} y2="100%" stroke="#00b4ff" strokeWidth="0.5" />)}
            </svg>
            {/* Location dot */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <motion.div animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-4 h-4 rounded-full"
                style={{ background: '#00ffff', boxShadow: '0 0 15px #00ffff' }} />
            </div>
            <div className="absolute bottom-2 left-2 right-2 text-xs font-mono text-white/50">
              {coords.lat.toFixed(4)}° N · {coords.lng.toFixed(4)}° E
            </div>
          </div>
          <div className="space-y-2">
            {[
              ['Location', locationName],
              ['Floor', locationFloor],
              ['GPS Accuracy', gpsAccuracy],
              ['Last Update', lastUpdate],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-xs py-1"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span className="text-white/40 font-sans">{k}</span>
                <span className="text-white/70 font-mono">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Emergency Contacts */}
      <div className="glass-card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h3 className="section-title">Emergency Contacts</h3>
          <button onClick={openAddContact}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-600 text-white bg-white/5 hover:bg-white/10 transition-all"
            style={{ border: '1px solid rgba(255,255,255,0.12)' }}>
            <MdAdd className="text-base" /> Add Contact
          </button>
        </div>

        {contactModalOpen && (
          <div className="mb-4 p-4 rounded-2xl"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(0,180,255,0.1)' }}>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <div className="text-sm font-exo font-700 text-white">{editingIndex >= 0 ? 'Edit Contact' : 'Add Contact'}</div>
                <div className="text-xs text-white/40">Enter the contact details to save emergency alerts.</div>
              </div>
              <button onClick={() => setContactModalOpen(false)}
                className="text-white/50 hover:text-white text-sm">
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <input value={contactForm.name} onChange={handleContactChange('name')}
                placeholder="Full name"
                className="w-full px-3 py-2 rounded-xl bg-transparent border border-white/10 text-white outline-none" />
              <input value={contactForm.role} onChange={handleContactChange('role')}
                placeholder="Role / relationship"
                className="w-full px-3 py-2 rounded-xl bg-transparent border border-white/10 text-white outline-none" />
              <input value={contactForm.phone} onChange={handleContactChange('phone')}
                placeholder="Phone number"
                className="w-full px-3 py-2 rounded-xl bg-transparent border border-white/10 text-white outline-none" />
              <button onClick={saveContact}
                className="w-full px-4 py-2 rounded-xl font-600 text-white bg-cyan-500 hover:bg-cyan-400 transition-all">
                Save Contact
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredContacts.length === 0 ? (
            <div className="col-span-full py-4 text-center text-xs text-white/30 font-sans">
              No matching contacts found
            </div>
          ) : (
            filteredContacts.map((c, i) => (
              <motion.div key={c._id || i} whileHover={{ scale: 1.01 }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0,180,255,0.1)' }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center font-exo font-700 text-sm text-white"
                  style={{ background: 'rgba(0,180,255,0.15)' }}>
                  {c.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-exo font-600 text-white truncate">{c.name}</div>
                  <div className="text-xs text-white/40 font-sans truncate">{c.role}</div>
                  <div className="text-xs font-mono text-cyan-400">{c.phone}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEditContact(i)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <MdEdit className="text-white text-base" />
                  </button>
                  {c._id && (
                    <button onClick={() => handleDeleteContact(c._id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: 'rgba(255,0,60,0.08)', border: '1px solid rgba(255,0,60,0.1)' }}>
                      <MdDelete className="text-red-500 text-base" />
                    </button>
                  )}
                  <a href={`tel:${c.phone}`} className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.2)' }}>
                    <MdPhone className="text-neon-green text-base" />
                  </a>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Alert History */}
      <div className="glass-card">
        <h3 className="section-title mb-4">Alert History</h3>
        <div className="space-y-2">
          {filteredHistory.length === 0 ? (
            <div className="py-4 text-center text-xs text-white/30 font-sans">
              No matching alerts found
            </div>
          ) : (
            filteredHistory.map((e) => {
              const severity = e.severity || 'high'
              const s = severityStyle[severity] || severityStyle.high
              const loc = typeof e.location === 'object' ? e.location?.description || 'Corridor B, Apollo Hospitals' : e.location || 'Corridor B, Apollo Hospitals'
              return (
                <motion.div key={e._id || e.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: s.bg }}>
                    <MdWarning style={{ color: s.color, fontSize: 14 }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-exo font-600 text-white">{e.type}</div>
                    <div className="text-xs text-white/40 font-sans">{loc}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono px-2 py-0.5 rounded-lg" style={{ background: s.bg, color: s.color }}>
                      {s.label}
                    </span>
                    <div className="text-xs text-white/30 font-mono mt-1">{e.timestamp ? formatTime(e.timestamp) : e.time}</div>
                  </div>
                  {e.resolved && <MdCheckCircle className="text-neon-green text-base flex-shrink-0" />}
                </motion.div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
