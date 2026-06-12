import { createContext, useContext, useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import { authService, notificationService, telemetryService } from '../services/api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [notifications, setNotifications] = useState([])
  const [deviceStatus, setDeviceStatus] = useState('disconnected')
  const [emergencyAlert, setEmergencyAlert] = useState(false)
  const [theme, setTheme] = useState('dark')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentTelemetry, setCurrentTelemetry] = useState(null)
  const [historyTelemetry, setHistoryTelemetry] = useState([])
  const [socket, setSocket] = useState(null)

  // 1. Initial Authentication Check & State Restore
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token')
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const res = await authService.getMe()
        if (res.success && res.user) {
          // Inject fallback Arjun mock stats if missing on user document
          const mergedUser = injectUserStats(res.user)
          setUser(mergedUser)
          setIsAuthenticated(true)
          
          // Fetch initial notifications feed
          fetchNotifications()

          // Fetch initial telemetry history to populate charts immediately
          fetchTelemetryHistory()
        } else {
          logout()
        }
      } catch (error) {
        console.error('Failed to initialize session from token: ', error)
        logout()
      } finally {
        setLoading(false)
      }
    }

    initializeAuth()
  }, [])

  // 2. Manage Socket.IO connection upon authentication
  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socket) {
        socket.disconnect()
        setSocket(null)
      }
      return
    }

    const token = localStorage.getItem('token')
    const newSocket = io('http://localhost:5000', {
      auth: { token }
    })

    newSocket.on('connect', () => {
      console.log('Socket.IO connection established successfully.')
      setDeviceStatus('connected')
    })

    newSocket.on('disconnect', () => {
      console.log('Socket.IO disconnected.')
      setDeviceStatus('disconnected')
    })

    // Real-Time Telemetry Stream
    newSocket.on('telemetry', (data) => {
      setCurrentTelemetry(data)
      setHistoryTelemetry((prev) => {
        const updated = [...prev, data]
        if (updated.length > 25) {
          updated.shift() // Cap time-series length
        }
        return updated
      })
    })

    // Real-Time Emergency Trigger
    newSocket.on('emergencyAlert', (data) => {
      console.warn('Real-Time Emergency received over Websockets: ', data)
      setEmergencyAlert(true)
    })

    // Real-Time Notifications Feed Update
    newSocket.on('notificationUpdate', () => {
      fetchNotifications()
    })

    // Real-Time Device Sequence Status Toggles (calibration / firmware)
    newSocket.on('deviceUpdate', (payload) => {
      if (payload.event === 'calibration_started') {
        console.log('Calibration sequence sync started.')
      } else if (payload.event === 'calibration_completed') {
        console.log('Calibration sequence sync completed.')
      }
    })

    setSocket(newSocket)

    return () => {
      newSocket.disconnect()
    }
  }, [isAuthenticated, user])

  // Adjust theme on root HTML node
  useEffect(() => {
    document.documentElement.classList.toggle('theme-light', theme === 'light')
    document.documentElement.classList.toggle('theme-dark', theme === 'dark')
  }, [theme])

  // Helper: inject fallback stats to match frontend's expected properties
  const injectUserStats = (userData) => {
    if (!userData) return userData
    if (!userData.stats) {
      userData.stats = [
        { label: 'Total Steps', val: '47,382', color: '#00b4ff' },
        { label: 'Distance Walked', val: '34.6 km', color: '#00ff88' },
        { label: 'Sessions', val: '28 / 30', color: '#ff9500' },
        { label: 'Rehab Score', val: '76%', color: '#a855f7' },
        { label: 'Fall Events', val: '1', color: '#ff003c' },
        { label: 'Active Days', val: '26', color: '#00ffaa' },
      ]
    }
    const settings = userData.privacySecuritySettings || {}
    userData.privacySecuritySettings = [
      { key: 'encryption', label: 'Data Encryption', value: 'AES-256', enabled: settings.encryption !== false },
      { key: 'twoFactor', label: 'Two-Factor Auth', value: 'Enabled', enabled: settings.twoFactor !== false },
      { key: 'dataSharing', label: 'Data Sharing', value: settings.dataSharing || 'Hospital Only', enabled: true },
      { key: 'locationTracking', label: 'Location Tracking', value: settings.locationTracking || 'Active', enabled: true }
    ]
    return userData
  }

  // Fetch telemetry history from database
  const fetchTelemetryHistory = async () => {
    try {
      const res = await telemetryService.getTelemetryHistory(25)
      if (res.success && res.history) {
        setHistoryTelemetry(res.history)
        if (res.history.length > 0) {
          setCurrentTelemetry(res.history[res.history.length - 1])
        }
      }
    } catch (err) {
      console.error('Failed to load telemetry history: ', err)
    }
  }

  // Fetch notifications feed
  const fetchNotifications = async () => {
    try {
      const res = await notificationService.getNotifications()
      if (res.success && res.notifications) {
        // Map backend Date objects into time-ago labels
        const mapped = res.notifications.map(n => {
          const diffMs = Date.now() - new Date(n.time).getTime()
          const diffMins = Math.floor(diffMs / 60000)
          let timeLabel = 'Just now'
          if (diffMins >= 1440) {
            timeLabel = `${Math.floor(diffMins / 1440)}d ago`
          } else if (diffMins >= 60) {
            timeLabel = `${Math.floor(diffMins / 60)}h ago`
          } else if (diffMins > 0) {
            timeLabel = `${diffMins}m ago`
          }
          return {
            id: n._id,
            type: n.type,
            msg: n.msg,
            time: timeLabel,
            read: n.read
          }
        })
        setNotifications(mapped)
      }
    } catch (err) {
      console.error('Failed to fetch notifications: ', err)
    }
  }

  const login = async (email, password) => {
    try {
      const res = await authService.login(email, password)
      if (res.success && res.token) {
        localStorage.setItem('token', res.token)
        const mergedUser = injectUserStats(res.user)
        setUser(mergedUser)
        setIsAuthenticated(true)
        fetchNotifications()
        fetchTelemetryHistory()
        return true
      }
      return false
    } catch (err) {
      console.error('Login action error: ', err)
      throw err
    }
  }

  const signup = async (data) => {
    try {
      const res = await authService.register(data)
      if (res.success && res.token) {
        localStorage.setItem('token', res.token)
        const mergedUser = injectUserStats(res.user)
        setUser(mergedUser)
        setIsAuthenticated(true)
        fetchNotifications()
        fetchTelemetryHistory()
        return true
      }
      return false
    } catch (err) {
      console.error('Signup action error: ', err)
      throw err
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    if (socket) {
      socket.disconnect()
      setSocket(null)
    }
    setUser(null)
    setIsAuthenticated(false)
    setNotifications([])
    setCurrentTelemetry(null)
    setHistoryTelemetry([])
  }

  const markNotifRead = async (id) => {
    try {
      const res = await notificationService.markRead(id)
      if (res.success) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        )
      }
    } catch (err) {
      console.error('Failed to mark notification as read: ', err)
    }
  }

  const markAllRead = async () => {
    try {
      const res = await notificationService.markAllRead()
      if (res.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      }
    } catch (err) {
      console.error('Failed to mark all notifications as read: ', err)
    }
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        isAuthenticated,
        loading,
        login,
        signup,
        logout,
        notifications,
        markNotifRead,
        markAllRead,
        unreadCount,
        deviceStatus,
        setDeviceStatus,
        emergencyAlert,
        setEmergencyAlert,
        theme,
        setTheme,
        searchQuery,
        setSearchQuery,
        currentTelemetry,
        historyTelemetry,
        socket
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
