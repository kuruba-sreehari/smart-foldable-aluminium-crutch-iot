import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff, MdBolt } from 'react-icons/md'
import { useApp } from '../context/AppContext'

export default function Login() {
  const [email, setEmail] = useState('arjun@apollo.in')
  const [password, setPassword] = useState('demo1234')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login } = useApp()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const success = await login(email, password)
      if (success) {
        navigate('/dashboard')
      } else {
        setError('Invalid email or password')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Server error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 30% 40%, rgba(0,85,255,0.08) 0%, #020818 60%)' }}>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #0055ff 0%, transparent 70%)' }} />
      <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full opacity-15 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #00ffff 0%, transparent 70%)' }} />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }} className="w-full max-w-md px-4">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }} className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'linear-gradient(135deg, #00b4ff, #0055ff)', boxShadow: '0 0 30px rgba(0,180,255,0.5)' }}>
            <MdBolt className="text-white text-3xl" />
          </div>
          <h1 className="font-exo font-900 text-3xl text-white" style={{ textShadow: '0 0 20px rgba(0,255,255,0.5)' }}>CrutchIQ</h1>
          <p className="text-white/40 text-sm font-sans mt-1">Smart IoT Mobility Platform</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }} className="glass rounded-3xl p-8">
          <h2 className="font-exo font-700 text-xl text-white mb-1">Welcome back</h2>
          <p className="text-sm text-white/40 font-sans mb-6">Sign in to your patient dashboard</p>
          
          {error && (
            <div className="p-3 text-xs text-red-400 rounded-xl mb-4 font-sans text-center"
              style={{ background: 'rgba(255,0,60,0.1)', border: '1px solid rgba(255,0,60,0.2)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-exo font-600 text-white/50 uppercase tracking-wider mb-2 block">Email</label>
              <div className="relative">
                <MdEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-lg" />
                <input value={email} onChange={e => setEmail(e.target.value)} type="email" required
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-white text-sm outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,180,255,0.2)' }} />
              </div>
            </div>
            <div>
              <label className="text-xs font-exo font-600 text-white/50 uppercase tracking-wider mb-2 block">Password</label>
              <div className="relative">
                <MdLock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-lg" />
                <input value={password} onChange={e => setPassword(e.target.value)}
                  type={showPass ? 'text' : 'password'} required
                  className="w-full pl-10 pr-10 py-3 rounded-xl text-white text-sm outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,180,255,0.2)' }} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30">
                  {showPass ? <MdVisibilityOff /> : <MdVisibility />}
                </button>
              </div>
            </div>
            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs text-cyan-400 font-600">Forgot password?</Link>
            </div>
            <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 rounded-xl font-exo font-700 text-white text-sm"
              style={{ background: 'linear-gradient(135deg, #00b4ff, #0055ff)', boxShadow: '0 0 20px rgba(0,180,255,0.4)' }}>
              {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
            </motion.button>
          </form>
          <p className="text-center mt-4 text-sm text-white/40">
            New patient? <Link to="/signup" className="text-cyan-400 font-600">Create account</Link>
          </p>
          <p className="text-center mt-2 text-xs text-white/20 font-mono">Demo: arjun@apollo.in / demo1234</p>
        </motion.div>
      </motion.div>
    </div>
  )
}
