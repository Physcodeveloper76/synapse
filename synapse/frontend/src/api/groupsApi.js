import axiosInstance from './axiosInstance';

export const getGroups = () =>
  axiosInstance.get('/api/groups').then((r) => r.data.data);

export const createGroup = (data) =>
  axiosInstance.post('/api/groups', data).then((r) => r.data.data);

export const getGroupDetail = (id) =>
  axiosInstance.get(`/api/groups/${id}`).then((r) => r.data.data);

export const updateGroup = (id, data) =>
  axiosInstance.put(`/api/groups/${id}`, data).then((r) => r.data.data);

export const deleteGroup = (id) =>
  axiosInstance.delete(`/api/groups/${id}`).then((r) => r.data);

export const inviteMember = (groupId, data) =>
  axiosInstance.post(`/api/groups/${groupId}/invite`, data).then((r) => r.data.data);

export const removeMember = (groupId, userId) =>
  axiosInstance.delete(`/api/groups/${groupId}/members/${userId}`).then((r) => r.data);

export const getGroupNotes = (groupId) =>
  axiosInstance.get(`/api/groups/${groupId}/notes`).then((r) => r.data.data);

export const getGroupReminders = (groupId) =>
  axiosInstance.get(`/api/groups/${groupId}/reminders`).then((r) => r.data.data);
