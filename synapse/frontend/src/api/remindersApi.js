import axiosInstance from './axiosInstance';

export const getReminders = () =>
  axiosInstance.get('/api/reminders').then((r) => r.data.data);

export const createReminder = (data) =>
  axiosInstance.post('/api/reminders', data).then((r) => r.data.data);

export const updateReminder = (id, data) =>
  axiosInstance.put(`/api/reminders/${id}`, data).then((r) => r.data.data);

export const deleteReminder = (id) =>
  axiosInstance.delete(`/api/reminders/${id}`).then((r) => r.data);

export const completeReminder = (id) =>
  axiosInstance.post(`/api/reminders/${id}/complete`).then((r) => r.data.data);
