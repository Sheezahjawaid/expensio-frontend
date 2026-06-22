import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Auth
export const login = (email, password) => api.post('/users/login', { email, password }).then(r => r.data);

// Users
export const getUsers = () => api.get('/users').then(r => r.data);
export const getUserById = (id) => api.get(`/users/${id}`).then(r => r.data);
export const createUser = (data) => api.post('/users', data).then(r => r.data);
export const updateUser = (id, data) => api.put(`/users/${id}`, data).then(r => r.data);
export const deleteUser = (id) => api.delete(`/users/${id}`).then(r => r.data);

// Expenses
export const getExpenses = (userId, params = {}) =>
  api.get(`/users/${userId}/expenses`, { params }).then(r => r.data);
export const createExpense = (userId, data) =>
  api.post(`/users/${userId}/expenses`, data).then(r => r.data);
export const updateExpense = (userId, id, data) =>
  api.put(`/users/${userId}/expenses/${id}`, data).then(r => r.data);
export const deleteExpense = (userId, id) =>
  api.delete(`/users/${userId}/expenses/${id}`).then(r => r.data);
export const getMonthlyReport = (userId, year, month) =>
  api.get(`/users/${userId}/expenses/report/monthly`, { params: { year, month } }).then(r => r.data);

// Budget
export const getBudget = (userId) => api.get(`/users/${userId}/budget`).then(r => r.data);
export const createBudget = (userId, data) =>
  api.post(`/users/${userId}/budget`, data).then(r => r.data);
export const updateBudget = (userId, id, data) =>
  api.put(`/users/${userId}/budget/${id}`, data).then(r => r.data);
export const deleteBudget = (userId, id) =>
  api.delete(`/users/${userId}/budget/${id}`).then(r => r.data);

// Admin
export const getAdminAnalytics = () => api.get('/admin/analytics').then(r => r.data);
export const getAdminUsers = () => api.get('/admin/users').then(r => r.data);
