import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api';

// Simple in-memory cache
const cache = new Map();
const CACHE_TTL = 30000; // 30 seconds

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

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

// Cached GET helper
const cachedGet = async (url) => {
  const now = Date.now();
  const cached = cache.get(url);
  if (cached && now - cached.time < CACHE_TTL) {
    return cached.data;
  }
  const res = await api.get(url);
  cache.set(url, { data: res, time: now });
  return res;
};

const invalidateCache = () => cache.clear();

// Auth
export const login = (data) => api.post('/auth/login', data);

// Accounts
export const getAllAccounts = () => cachedGet('/accounts');
export const getAccount = (id) => cachedGet(`/accounts/${id}`);
export const getAccountRisk = (id) => api.get(`/accounts/${id}/risk`);
export const getConnectedAccounts = (id) => cachedGet(`/accounts/${id}/connected`);
export const getHighRiskAccounts = () => cachedGet('/accounts/high-risk');
export const getMediumRiskAccounts = () => cachedGet('/accounts/medium-risk');

// Transactions
export const postTransaction = (data) => { invalidateCache(); return api.post('/transactions', data); };
export const getRecentTransactions = () => api.get('/transactions/recent');
export const getAccountTransactions = (id) => cachedGet(`/transactions/account/${id}`);
export const getTransactionsByRange = (id, start, end) =>
  api.get(`/transactions/account/${id}/range?startDate=${start}&endDate=${end}`);

// Alerts
export const getAlerts = () => api.get('/alerts');
export const getHighRiskAlerts = () => api.get('/alerts/high-risk');
export const getRecentAlerts = () => api.get('/alerts/recent');
export const getAccountAlerts = (id) => cachedGet(`/alerts/account/${id}`);
export const updateAlertStatus = (id, status, resolvedBy) =>
  api.put(`/alerts/${id}/status?status=${status}&resolvedBy=${resolvedBy}`);

// Escalations
export const createEscalation = (data) => api.post('/escalations', data);
export const getPendingActions = () => api.get('/escalations/pending');
export const getMyActions = () => api.get('/escalations/my-actions');
export const processAdminAction = (data) => api.post('/escalations/admin/action', data);

// Admin
export const getMetrics = () => cachedGet('/admin/metrics');
export const getAllUsers = () => api.get('/admin/users');
export const getBlockedAccounts = () => cachedGet('/admin/accounts/blocked');
export const getFlaggedAccounts = () => cachedGet('/admin/accounts/flagged');
export const activateUser = (username) => api.put(`/admin/users/${username}/activate`);
export const deactivateUser = (username) => api.put(`/admin/users/${username}/deactivate`);
export const deleteUser = (username) => api.delete(`/admin/users/${username}`);
export const emergencyBlockAccount = (id, reason) => api.put(`/admin/accounts/${id}/block?reason=${encodeURIComponent(reason || '')}`);
export const emergencyClearAccount = (id, reason) => api.put(`/admin/accounts/${id}/clear?reason=${encodeURIComponent(reason || '')}`);
export const emergencyUnblockAccount = (id, reason) => api.put(`/admin/accounts/${id}/unblock?reason=${encodeURIComponent(reason || '')}`);

// Graph
export const getGraphData = () => cachedGet('/graph/data');
export const getAccountGraph = (id) => cachedGet(`/graph/account/${id}`);

// Reports
export const downloadReport = (id, startDate, endDate) => {
  let url = `/reports/account/${id}/pdf`;
  if (startDate && endDate) url += `?startDate=${startDate}&endDate=${endDate}`;
  return api.get(url, { responseType: 'blob' });
};

// AI
export const getAiExplanation = (accountId) => api.post(`/accounts/${accountId}/explain`, {});

// Simulator
export const resetDataset = () => { invalidateCache(); return api.post('/simulator/reset'); };
export const triggerNormalTx = () => { invalidateCache(); return api.post('/simulator/normal'); };
export const triggerCyclePattern = () => { invalidateCache(); return api.post('/simulator/cycle'); };
export const triggerMulePattern = () => { invalidateCache(); return api.post('/simulator/mule'); };
export const triggerStructuringPattern = () => { invalidateCache(); return api.post('/simulator/structuring'); };
export const triggerRapidPattern = () => { invalidateCache(); return api.post('/simulator/rapid'); };

export default api;