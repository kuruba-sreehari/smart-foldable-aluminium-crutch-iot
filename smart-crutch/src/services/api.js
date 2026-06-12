import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Inject Bearer Token from localStorage on every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authService = {
  register: async (data) => {
    const res = await api.post('/auth/register', data);
    return res.data;
  },
  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },
  forgotPassword: async (email) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },
  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },
  updateProfile: async (data) => {
    const res = await api.put('/auth/profile', data);
    return res.data;
  },
  updatePrivacySettings: async (data) => {
    const res = await api.put('/auth/privacy-settings', data);
    return res.data;
  }
};

export const deviceService = {
  getDevice: async () => {
    const res = await api.get('/devices');
    return res.data;
  },
  registerDevice: async (serial) => {
    const res = await api.post('/devices/register', { serial });
    return res.data;
  },
  calibrateDevice: async () => {
    const res = await api.post('/devices/calibrate');
    return res.data;
  },
  updateFirmware: async () => {
    const res = await api.post('/devices/update-firmware');
    return res.data;
  },
  getBatteryHistory: async () => {
    const res = await api.get('/devices/battery-history');
    return res.data;
  }
};

export const telemetryService = {
  getLiveTelemetry: async () => {
    const res = await api.get('/telemetry/live');
    return res.data;
  },
  getTelemetryHistory: async (limit = 25) => {
    const res = await api.get(`/telemetry/history?limit=${limit}`);
    return res.data;
  }
};

export const emergencyService = {
  triggerSOS: async (coords = {}) => {
    const res = await api.post('/emergencies/sos', coords);
    return res.data;
  },
  getEmergencyHistory: async () => {
    const res = await api.get('/emergencies/history');
    return res.data;
  },
  resolveAlert: async (id) => {
    const res = await api.put(`/emergencies/resolve/${id}`);
    return res.data;
  },
  getContacts: async () => {
    const res = await api.get('/emergencies/contacts');
    return res.data;
  },
  addContact: async (contact) => {
    const res = await api.post('/emergencies/contacts', contact);
    return res.data;
  },
  editContact: async (id, contact) => {
    const res = await api.put(`/emergencies/contacts/${id}`, contact);
    return res.data;
  },
  deleteContact: async (id) => {
    const res = await api.delete(`/emergencies/contacts/${id}`);
    return res.data;
  }
};

export const gpsService = {
  getLiveLocation: async () => {
    const res = await api.get('/gps/live');
    return res.data;
  },
  getRouteHistory: async () => {
    const res = await api.get('/gps/history');
    return res.data;
  }
};

export const rehabService = {
  getRehabSummary: async () => {
    const res = await api.get('/rehab/summary');
    return res.data;
  },
  getGoals: async () => {
    const res = await api.get('/rehab/goals');
    return res.data;
  },
  toggleGoal: async (goalId) => {
    const res = await api.put(`/rehab/goals/${goalId}`);
    return res.data;
  },
  addGoal: async (goal) => {
    const res = await api.post('/rehab/goals', goal);
    return res.data;
  }
};

export const analyticsService = {
  getActivityDistribution: async () => {
    const res = await api.get('/analytics/activity-distribution');
    return res.data;
  },
  getPredictions: async () => {
    const res = await api.get('/analytics/predictions');
    return res.data;
  },
  getFallRisk: async () => {
    const res = await api.get('/analytics/fall-risk');
    return res.data;
  }
};

export const notificationService = {
  getNotifications: async () => {
    const res = await api.get('/notifications');
    return res.data;
  },
  markRead: async (id) => {
    const res = await api.put(`/notifications/read/${id}`);
    return res.data;
  },
  markAllRead: async () => {
    const res = await api.put('/notifications/read-all');
    return res.data;
  }
};

export default api;
