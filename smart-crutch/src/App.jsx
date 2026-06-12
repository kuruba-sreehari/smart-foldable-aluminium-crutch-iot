import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AppProvider, useApp } from './context/AppContext'

// Layout
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import EmergencyModal from './components/EmergencyModal'

// Pages
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import Dashboard from './pages/Dashboard'
import SensorMonitoring from './pages/SensorMonitoring'
import AIAnalytics from './pages/AIAnalytics'
import Rehabilitation from './pages/Rehabilitation'
import Emergency from './pages/Emergency'
import GPS from './pages/GPS'
import DeviceManagement from './pages/DeviceManagement'
import UserProfile from './pages/UserProfile'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/sensors': 'Sensor Monitoring',
  '/analytics': 'AI / ML Analytics',
  '/rehab': 'Rehabilitation Tracker',
  '/emergency': 'Emergency System',
  '/gps': 'GPS Tracking',
  '/device': 'Device Management',
  '/profile': 'Patient Profile',
}

import LoadingSpinner from './components/LoadingSpinner'

function ProtectedLayout() {
  const { isAuthenticated, loading } = useApp()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#020818' }}>
        <LoadingSpinner />
      </div>
    )
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />

  const title = pageTitles[location.pathname] || 'CrutchIQ'
  const sidebarW = collapsed ? 72 : 240

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--body-bg)' }}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 flex flex-col min-h-screen transition-all duration-300"
        style={{ marginLeft: sidebarW }}>
        <Navbar title={title} />
        <main className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}>
              <Routes location={location}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/sensors" element={<SensorMonitoring />} />
                <Route path="/analytics" element={<AIAnalytics />} />
                <Route path="/rehab" element={<Rehabilitation />} />
                <Route path="/emergency" element={<Emergency />} />
                <Route path="/gps" element={<GPS />} />
                <Route path="/device" element={<DeviceManagement />} />
                <Route path="/profile" element={<UserProfile />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <EmergencyModal />
    </div>
  )
}

function AppRoutes() {
  const { isAuthenticated, loading } = useApp()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#020818' }}>
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <AnimatePresence mode="wait">
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" replace />} />
        <Route path="/signup" element={!isAuthenticated ? <Signup /> : <Navigate to="/dashboard" replace />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/*" element={<ProtectedLayout />} />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  )
}
