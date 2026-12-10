import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  withCredentials: true,
  timeout: 30000,
});

export function downloadInstitutionDataExport(institutionId) {
  return api.post(`/institutions/${institutionId}/data-export`, {}, { responseType: 'blob' });
}

export function getInstitutionDataExportHistory(institutionId, config = {}) {
  return api.get(`/institutions/${institutionId}/data-export/history`, {
    params: { limit: 6, ...(config.params || {}) },
    ...config,
  });
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers['X-Portal-Client'] = 'pharmacy_admin';
  const correlationId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
  config.headers['X-Correlation-ID'] = correlationId;
  config.headers['X-Request-ID'] = correlationId;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      if (!['/login', '/'].includes(window.location.pathname)) {
        window.location.href = '/login';
      }
    }
    if (error.response?.status === 403) {
      const payload = error.response?.data;
      const code = payload?.code ?? payload?.error?.code;
      if (code === 'BACKOFFICE_PORTAL_ACCESS_DENIED') {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login?error=unauthorized_portal';
        }
      }
    }
    return Promise.reject(error);
  },
);

export { api };