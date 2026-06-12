import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MdEmail, MdArrowBack, MdCheckCircle } from 'react-icons/md'
import { authService } from '../services/api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await authService.forgotPassword(email)
      setSent(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request reset. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center"
      style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(0,85,255,0.06) 0%, #020818 70%)' }}>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm px-4">
        <div className="glass rounded-3xl p-8">
          {error && (
            <div className="p-3 text-xs text-red-400 rounded-xl mb-4 font-sans text-center"
              style={{ background: 'rgba(255,0,60,0.1)', border: '1px solid rgba(255,0,60,0.2)' }}>
              {error}
            </div>
          )}
          {!sent ? (
            <>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                style={{ background: 'rgba(0,180,255,0.15)', border: '1px solid rgba(0,180,255,0.3)' }}>
                <MdEmail className="text-cyan-400 text-xl" />
              </div>
              <h2 className="font-exo font-700 text-xl text-white mb-1">Reset Password</h2>
              <p className="text-sm text-white/40 mb-6">Enter your email and we'll send a reset link.</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input value={email} onChange={e => setEmail(e.target.value)} type="email" required
                  placeholder="your@email.com"
                  className="w-full px-4 py-3 rounded-xl text-white text-sm outline-none placeholder-white/20"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,180,255,0.2)' }} />
                <button type="submit"
                  className="w-full py-3 rounded-xl font-exo font-700 text-white text-sm"
                  style={{ background: 'linear-gradient(135deg, #00b4ff, #0055ff)' }}>
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
            </>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
              <MdCheckCircle className="text-neon-green text-5xl mx-auto mb-3" style={{ filter: 'drop-shadow(0 0 10px #00ff88)' }} />
              <h3 className="font-exo font-700 text-white text-lg mb-2">Email Sent!</h3>
              <p className="text-sm text-white/50">Check your inbox for the reset link.</p>
            </motion.div>
          )}
          <Link to="/login" className="flex items-center gap-1 text-sm text-cyan-400 mt-4 justify-center">
            <MdArrowBack className="text-sm" /> Back to Login
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
