import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MdEmail, MdLock, MdPerson, MdLocalHospital, MdBolt } from 'react-icons/md'
import { useApp } from '../context/AppContext'

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', condition: '', hospital: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { signup } = useApp()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const success = await signup(form)
      if (success) {
        navigate('/dashboard')
      } else {
        setError('Failed to create account. Please check inputs.')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Server error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { key: 'name', label: 'Full Name', type: 'text', icon: MdPerson, placeholder: 'Arjun Sharma' },
    { key: 'email', label: 'Email Address', type: 'email', icon: MdEmail, placeholder: 'patient@hospital.in' },
    { key: 'password', label: 'Password', type: 'password', icon: MdLock, placeholder: '••••••••' },
    { key: 'condition', label: 'Medical Condition', type: 'text', icon: MdLocalHospital, placeholder: 'Post-Hip Replacement' },
    { key: 'hospital', label: 'Hospital / Clinic', type: 'text', icon: MdLocalHospital, placeholder: 'Apollo Hospitals, Chennai' },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden py-8"
      style={{ background: 'radial-gradient(ellipse at 70% 30%, rgba(0,85,255,0.08) 0%, #020818 60%)' }}>
      <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full opacity-15 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #0055ff 0%, transparent 70%)' }} />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md px-4">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-3"
            style={{ background: 'linear-gradient(135deg, #00b4ff, #0055ff)', boxShadow: '0 0 25px rgba(0,180,255,0.5)' }}>
            <MdBolt className="text-white text-2xl" />
          </div>
          <h1 className="font-exo font-900 text-2xl text-white">Join CrutchIQ</h1>
          <p className="text-white/40 text-sm font-sans mt-1">Register your patient profile</p>
        </div>

        <div className="glass rounded-3xl p-8">
          {error && (
            <div className="p-3 text-xs text-red-400 rounded-xl mb-4 font-sans text-center"
              style={{ background: 'rgba(255,0,60,0.1)', border: '1px solid rgba(255,0,60,0.2)' }}>
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map(({ key, label, type, icon: Icon, placeholder }) => (
              <div key={key}>
                <label className="text-xs font-exo font-600 text-white/50 uppercase tracking-wider mb-2 block">{label}</label>
                <div className="relative">
                  <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-lg" />
                  <input value={form[key]} onChange={set(key)} type={type} required={key !== 'hospital'}
                    placeholder={placeholder}
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-white text-sm outline-none placeholder-white/20"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,180,255,0.2)' }} />
                </div>
              </div>
            ))}
            <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 rounded-xl font-exo font-700 text-white text-sm mt-2"
              style={{ background: 'linear-gradient(135deg, #00b4ff, #0055ff)', boxShadow: '0 0 20px rgba(0,180,255,0.4)' }}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </motion.button>
          </form>
          <p className="text-center mt-4 text-sm text-white/40">
            Already registered? <Link to="/login" className="text-cyan-400 font-600">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
