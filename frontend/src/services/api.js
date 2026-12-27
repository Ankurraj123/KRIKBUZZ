import axios from 'axios';

/**
 * Axios API client aligned with the official Krikbuzz Live Round 2 API contract.
 * - Local dev: defaults to `/api` (proxied to http://localhost:5000 via vite.config.js)
 * - Production (Vercel): set VITE_API_URL to your persistent backend host (e.g. https://api.example.com/api)
 */
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
export const TOKEN_STORAGE_KEY = 'krikbuzz_token';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'Network error';
    const wrapped = new Error(message);
    wrapped.status = error.response?.status;
    return Promise.reject(wrapped);
  }
);

export const cricketApi = {
  // Health
  health: () => apiClient.get('/health'),

  // Auth
  signup: (payload) => apiClient.post('/auth/signup', payload),
  login: (payload) => apiClient.post('/auth/login', payload),
  getProfile: () => apiClient.get('/auth/me'),

  // Matches & Balls Replay
  getMatches: () => apiClient.get('/matches'),
  getMatchById: (matchId) => apiClient.get(`/matches/${encodeURIComponent(matchId)}`),
  getBalls: (matchId, since = 0) =>
    apiClient.get(`/matches/${encodeURIComponent(matchId)}/balls`, { params: { since } }),

  // Predictions & Leaderboard
  submitPrediction: (matchId, payload) =>
    apiClient.post(`/matches/${encodeURIComponent(matchId)}/predictions`, payload),
  getMyPredictions: (matchId) =>
    apiClient.get(`/matches/${encodeURIComponent(matchId)}/predictions`),
  getLeaderboard: (matchId) =>
    apiClient.get(`/matches/${encodeURIComponent(matchId)}/leaderboard`),

  // Fan Zone Chat / Social Posts
  getChatHistory: (matchId) =>
    apiClient.get(`/matches/${encodeURIComponent(matchId)}/chat`),
  postChat: (matchId, text, extra = {}) =>
    apiClient.post(`/matches/${encodeURIComponent(matchId)}/chat`, { text, ...extra }),

  // Ask the Match — Grounded Gemini AI Endpoint
  askMatch: (matchId, question) =>
    apiClient.post(`/matches/${encodeURIComponent(matchId)}/ask`, { question }),

  // Admin-only Simulator Endpoint
  simulateBall: (matchId, outcome = {}) =>
    apiClient.post(`/matches/${encodeURIComponent(matchId)}/simulate`, outcome),
  getSimulatorStatus: () => apiClient.get('/admin/simulator'),
  controlSimulator: (payload) => apiClient.post('/admin/simulator', payload),
};

export default cricketApi;
