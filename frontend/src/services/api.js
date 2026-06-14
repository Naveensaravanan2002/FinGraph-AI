import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Auto attach JWT token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto logout on 401
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);

// Accounts
export const getAllAccounts = () => api.get('/accounts');
export const getAccount = (id) => api.get(`/accounts/${id}`);
export const getAccountRisk = (id) => api.get(`/accounts/${id}/risk`);
export const getConnectedAccounts = (id) => api.get(`/accounts/${id}/connected`);
export const getHighRiskAccounts = () => api.get('/accounts/high-risk');
export const getMediumRiskAccounts = () => api.get('/accounts/medium-risk');

// Transactions
export const postTransaction = (data) => api.post('/transactions', data);
export const getRecentTransactions = () => api.get('/transactions/recent');
export const getAccountTransactions = (id) => api.get(`/transactions/account/${id}`);
export const getTransactionsByRange = (id, start, end) =>
  api.get(`/transactions/account/${id}/range?startDate=${start}&endDate=${end}`);

// Alerts
export const getAlerts = () => api.get('/alerts');
export const getHighRiskAlerts = () => api.get('/alerts/high-risk');
export const getRecentAlerts = () => api.get('/alerts/recent');
export const getAccountAlerts = (id) => api.get(`/alerts/account/${id}`);
export const updateAlertStatus = (id, status, resolvedBy) =>
  api.put(`/alerts/${id}/status?status=${status}&resolvedBy=${resolvedBy}`);

// Escalations
export const createEscalation = (data) => api.post('/escalations', data);
export const getPendingActions = () => api.get('/escalations/pending');
export const getMyActions = () => api.get('/escalations/my-actions');
export const processAdminAction = (data) => api.post('/escalations/admin/action', data);

// Admin
export const getMetrics = () => api.get('/admin/metrics');
export const getAllUsers = () => api.get('/admin/users');
export const getBlockedAccounts = () => api.get('/admin/accounts/blocked');
export const getFlaggedAccounts = () => api.get('/admin/accounts/flagged');

// Reports
export const downloadReport = (id, startDate, endDate) => {
  let url = `/reports/account/${id}/pdf`;
  if (startDate && endDate) url += `?startDate=${startDate}&endDate=${endDate}`;
  return api.get(url, { responseType: 'blob' });
};

export default api;