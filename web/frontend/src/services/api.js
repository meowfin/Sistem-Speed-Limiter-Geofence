import axios from 'axios';

const rawBaseUrl = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
const apiBaseUrl = rawBaseUrl.endsWith('/api') ? rawBaseUrl : `${rawBaseUrl}/api`;
const TOKEN_KEY = 'slg_auth_token';

export const getAuthToken = () => localStorage.getItem(TOKEN_KEY);

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

const http = axios.create({
  baseURL: apiBaseUrl,
  timeout: 8000,
  headers: { Accept: 'application/json' },
});

http.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      setAuthToken(null);
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    return Promise.reject(error);
  },
);

export default {
  // Auth Sanctum
  login: (credentials) => http.post('/login', credentials), // { email, password }
  logout: () => http.post('/logout'),
  getCurrentUser: () => http.get('/user'),

  // Telemetri & Peta
  getTelemetries: (limit = 60) => http.get('/telemetries', { params: { limit } }),
  getGeofences: () => http.get('/geofences'),
  getActivities: () => http.get('/activities'),

  // Riwayat Sesi & Export CSV Riset
  getTripSessions: () => http.get('/telemetries/sessions'),
  getExportCsvUrl: (session = '') =>
    `${apiBaseUrl}/telemetries/export-csv${session ? `?session=${encodeURIComponent(session)}` : ''}`,

  // Perintah Servo, Reset Sesi, & Kontrol PID
  lock: () => http.post('/command/lock'),
  unlock: () => http.post('/command/unlock'),
  resetTrip: () => http.post('/command/reset'),
  setPidConfig: (payload) => http.post('/command/pid', payload), // { kp, ki, kd, setpoint_rpm }
  setPidMode: (mode) => http.post('/command/pid-mode', { mode }), // 'AUTO' | 'MANUAL'

  // SCM QR Code (Paket Barang)
  getPackages: () => http.get('/packages'),
  createPackage: (payload) => http.post('/packages', payload), // { item_name, destination_name }
  verifyPackageScan: (packageCode) => http.post('/packages/verify-scan', { package_code: packageCode }),
  deletePackage: (id) => http.delete(`/packages/${id}`),
};